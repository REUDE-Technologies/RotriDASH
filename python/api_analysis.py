# type: ignore
"""
Analysis API — file parsing, summary stats, sorted performance table, chart data.
"""
import io
import os
import uuid
import threading
from typing import Optional

import numpy as np
import pandas as pd
from fastapi import APIRouter, File, HTTPException, UploadFile, Form

from data_loader import (
    load_csv,
    find_column_by_pattern,
    ensure_seconds_column,
    fix_duplicate_columns,
    load_ulog,
    _load_excel_with_header_detection,
)
from data_processing import process_throttle_aggregation

router = APIRouter(prefix="/analysis", tags=["Analysis"])

_sessions: dict[str, dict] = {}
_sessions_lock = threading.Lock()
MAX_SESSIONS = 20


def _evict_oldest():
    if len(_sessions) >= MAX_SESSIONS:
        oldest = next(iter(_sessions))
        del _sessions[oldest]


def _detect_columns(df: pd.DataFrame) -> dict:
    return {
        "throttle": find_column_by_pattern(df, ["Throttle - %", "Throttle Input (%)", "Throttle (%)", "Throttle", "throttle"]),
        "rpm": find_column_by_pattern(df, ["RPM", "RPM1 - RPM", "RPM1", "Motor Electrical Speed (RPM)", "Electrical Speed (RPM)", "Rotational Speed (RPM)"]),
        "thrust": find_column_by_pattern(df, ["Thrust - gf", "Thrust (gf)", "Thrust (kgf)", "Thrust [g]", "Thrust", "thrust"]),
        "torque": find_column_by_pattern(df, ["Torque - N*m", "Torque (N*m)", "Torque (N.m)", "Torque (Nm)", "Torque", "torque"]),
        "current": find_column_by_pattern(df, ["Cur - A", "Current (A)", "Current [A]", "Current", "current", "Cur"]),
        "voltage": find_column_by_pattern(df, ["Vol - V", "Voltage (V)", "Voltage [V]", "Voltage", "voltage", "Vol"]),
        "vibration": find_column_by_pattern(df, ["Vibration RMS (g)", "Vibration (g)", "Vibration - g", "Vibration"]),
        "time": find_column_by_pattern(df, ["Time (s)", "timestamp_seconds", "Time (secs)", "Time"]),
    }


def _detect_test_type(df: pd.DataFrame, throttle_col: Optional[str]) -> str:
    if not throttle_col or throttle_col not in df.columns:
        return "Unknown"
    
    t_vals = pd.to_numeric(df[throttle_col], errors="coerce").dropna()
    if t_vals.empty:
        return "Unknown"
        
    std_dev = t_vals.std()
    if std_dev < 2.0:
        return "Hover Test"
        
    hist, _ = np.histogram(t_vals, bins=50, range=(0, 100))
    hist_pct = hist / len(t_vals)
    populated_bins = np.sum(hist_pct > 0.01)
    
    if populated_bins < 20:
        return "Step Test"
    else:
        return "Ramp Test"


def _load_uploaded_file(upload: UploadFile):
    ext = os.path.splitext(upload.filename or "")[-1].lower()
    content = upload.file.read()
    file_obj = io.BytesIO(content)
    
    if ext == ".csv":
        return load_csv(file_obj), ext
    elif ext in (".xlsx", ".xls"):
        return _load_excel_with_header_detection(file_obj), ext
    elif ext == ".ulg":
        return load_ulog(file_obj), ext
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {ext}")


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    user_id: str = Form("anonymous"),
    org_id: str = Form("anonymous")
):
    try:
        data, ext = _load_uploaded_file(file)
        import api_usage
        api_usage.log_event(user_id, org_id, "FILE_UPLOAD", {"filename": file.filename})
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Could not parse file: {exc}")

    file_id = str(uuid.uuid4())
    
    with _sessions_lock:
        _evict_oldest()
        if ext == ".ulg":
            dfs, topics = data
            _sessions[file_id] = {
                "dfs": dfs,
                "topics": topics,
                "filename": file.filename or "upload.ulg",
                "df": None
            }
            return {
                "fileId": file_id,
                "filename": file.filename,
                "availableTopics": topics,
                "columns": [],
                "numericColumns": [],
                "detectedColumns": {},
                "rowCount": 0,
                "testType": "Unknown"
            }
        else:
            df = data
            df = fix_duplicate_columns(df)
            df = ensure_seconds_column(df)
            if "Index" not in df.columns:
                df.insert(0, "Index", range(1, len(df) + 1))
            
            _sessions[file_id] = {"df": df, "filename": file.filename or "upload"}
            
            detected = _detect_columns(df)
            test_type = _detect_test_type(df, detected.get("throttle"))
            numeric_cols = [c for c in df.columns if pd.api.types.is_numeric_dtype(df[c])]
            return {
                "fileId": file_id,
                "filename": file.filename,
                "rowCount": len(df),
                "columns": list(df.columns),
                "numericColumns": numeric_cols,
                "detectedColumns": detected,
                "availableTopics": [],
                "testType": test_type
            }


@router.post("/select-topic")
async def select_topic(fileId: str = Form(...), topic: str = Form(...)):
    with _sessions_lock:
        session = _sessions.get(fileId)
    if not session:
        raise HTTPException(status_code=404, detail="fileId not found — re-upload the file")

    if "dfs" not in session or topic not in session["dfs"]:
        raise HTTPException(status_code=400, detail=f"Topic '{topic}' not available for this file")

    df = session["dfs"][topic].copy()
    
    df = fix_duplicate_columns(df)
    df = ensure_seconds_column(df)
    if "Index" not in df.columns:
        df.insert(0, "Index", range(1, len(df) + 1))
        
    with _sessions_lock:
        _sessions[fileId]["df"] = df
        
    detected = _detect_columns(df)
    test_type = _detect_test_type(df, detected.get("throttle"))
    numeric_cols = [c for c in df.columns if pd.api.types.is_numeric_dtype(df[c])]
    return {
        "rowCount": len(df),
        "columns": list(df.columns),
        "numericColumns": numeric_cols,
        "detectedColumns": detected,
        "testType": test_type,
    }


@router.post("/summary")
async def get_summary(
    fileId: str = Form(...),
    startThrottle: float = Form(0.0),
    endThrottle: float = Form(100.0),
    throttleInterval: float = Form(10.0),
    rampMode: str = Form("ramp_up"),
):
    with _sessions_lock:
        session = _sessions.get(fileId)
    if not session:
        raise HTTPException(status_code=404, detail="fileId not found — re-upload the file")

    df = session["df"].copy()
    detected = _detect_columns(df)
    throttle_col = detected["throttle"]
    thrust_col = detected["thrust"]
    time_col = detected["time"]

    if not throttle_col:
        raise HTTPException(status_code=422, detail="No throttle column found in file")

    bins = list(range(0, 101, 10))
    labels = [f"{i}-{i+10}%" for i in range(0, 100, 10)]
    t_vals = pd.to_numeric(df[throttle_col], errors="coerce").clip(0, 100)
    df["_band"] = pd.cut(t_vals, bins=bins, labels=labels, include_lowest=True)

    dwell_data = []
    if time_col:
        t_series = pd.to_numeric(df[time_col], errors="coerce")
        dt = t_series.diff().fillna(0).abs()
        for band in labels:
            mask = df["_band"] == band
            dwell_data.append({"throttleRange": band, "seconds": round(float(dt[mask].sum()), 3)})
    else:
        counts = df["_band"].value_counts().sort_index()
        dwell_data = [{"throttleRange": str(k), "seconds": int(v)} for k, v in counts.items()]

    thrust_series = []
    if thrust_col:
        thr_numeric = pd.to_numeric(df[thrust_col], errors="coerce")
        for band in labels:
            mask = df["_band"] == band
            avg = thr_numeric[mask].mean()
            if not pd.isna(avg):
                thrust_series.append({"throttleRange": band, "avgThrust": round(float(avg), 3)})

    return {"dwellData": dwell_data, "thrustSeries": thrust_series, "detectedColumns": detected}


@router.post("/sorted-table")
async def get_sorted_table(
    fileId: str = Form(...),
    startThrottle: float = Form(0.0),
    endThrottle: float = Form(100.0),
    throttleInterval: float = Form(5.0),
    rampMode: str = Form("ramp_up"),
):
    with _sessions_lock:
        session = _sessions.get(fileId)
    if not session:
        raise HTTPException(status_code=404, detail="fileId not found — re-upload the file")

    df = session["df"].copy()
    detected = _detect_columns(df)
    required = ["throttle", "current", "voltage", "thrust", "torque"]
    missing = [k for k in required if not detected.get(k)]
    if missing:
        raise HTTPException(status_code=422, detail=f"Missing required columns: {missing}. Detected: {detected}")

    try:
        sorted_df = process_throttle_aggregation(
            df=df,
            throttle_col=detected["throttle"],
            current_col=detected["current"],
            voltage_col=detected["voltage"],
            rpm1_col=detected["rpm"],
            rpm2_col=None,
            thrust_col=detected["thrust"],
            torque_col=detected["torque"],
            motorpower_col=None,
            mode=rampMode,
            throttle_min=startThrottle,
            throttle_max=endThrottle,
            throttle_interval=throttleInterval,
        )
    except Exception as exc:
        raise HTTPException(status_code=422, detail=f"Aggregation failed: {exc}")

    if sorted_df is None or sorted_df.empty:
        return {"columns": [], "rows": [], "rowCount": 0}

    sorted_df = sorted_df.replace([np.inf, -np.inf], None).where(pd.notnull(sorted_df), None)
    return {"columns": list(sorted_df.columns), "rows": sorted_df.values.tolist(), "rowCount": len(sorted_df)}


@router.post("/raw-data")
async def get_raw_data(
    fileId: str = Form(...),
    page: int = Form(0),
    pageSize: int = Form(200),
):
    with _sessions_lock:
        session = _sessions.get(fileId)
    if not session:
        raise HTTPException(status_code=404, detail="fileId not found — re-upload the file")

    df = session["df"]
    total = len(df)
    start = page * pageSize
    end = min(start + pageSize, total)
    sliced = df.iloc[start:end].replace([np.inf, -np.inf], None).where(pd.notnull(df.iloc[start:end]), None)
    return {"columns": list(df.columns), "rows": sliced.values.tolist(), "totalRows": total, "page": page, "pageSize": pageSize}


@router.post("/chart-data")
async def get_chart_data(
    fileId: str = Form(...),
    columns: str = Form(...),
    dataSource: str = Form("raw"),
    startThrottle: float = Form(0.0),
    endThrottle: float = Form(100.0),
    throttleInterval: float = Form(5.0),
    rampMode: str = Form("ramp_up"),
    smoothing: str = Form("none"),
    smoothingWindow: int = Form(5),
):
    with _sessions_lock:
        session = _sessions.get(fileId)
    if not session:
        raise HTTPException(status_code=404, detail="fileId not found — re-upload the file")

    requested_cols = [c.strip() for c in columns.split(",") if c.strip()]

    if dataSource == "sorted":
        detected = _detect_columns(session["df"])
        required = ["throttle", "current", "voltage", "thrust", "torque"]
        missing = [k for k in required if not detected.get(k)]
        if missing:
            raise HTTPException(status_code=422, detail=f"Missing for sorted: {missing}")
        try:
            df = process_throttle_aggregation(
                df=session["df"].copy(),
                throttle_col=detected["throttle"],
                current_col=detected["current"],
                voltage_col=detected["voltage"],
                rpm1_col=detected["rpm"],
                rpm2_col=None,
                thrust_col=detected["thrust"],
                torque_col=detected["torque"],
                motorpower_col=None,
                mode=rampMode,
                throttle_min=startThrottle,
                throttle_max=endThrottle,
                throttle_interval=throttleInterval,
            )
        except Exception as exc:
            raise HTTPException(status_code=422, detail=str(exc))
    else:
        df = session["df"].copy()

    if df is None or df.empty:
        return {"rows": [], "columns": []}

    valid_cols = [c for c in requested_cols if c in df.columns]
    if not valid_cols:
        raise HTTPException(status_code=400, detail=f"None of {requested_cols} exist in dataframe")

    out = df[valid_cols].copy()

    if smoothing == "savgol" and len(out) > smoothingWindow:
        try:
            from scipy.signal import savgol_filter
            for col in out.select_dtypes(include="number").columns:
                window = smoothingWindow if smoothingWindow % 2 == 1 else smoothingWindow + 1
                out[col] = savgol_filter(out[col].fillna(method="ffill").fillna(0), window_length=window, polyorder=2)
        except ImportError:
            pass
    elif smoothing == "moving_avg":
        for col in out.select_dtypes(include="number").columns:
            out[col] = out[col].rolling(window=smoothingWindow, min_periods=1).mean()

    out = out.replace([np.inf, -np.inf], None).where(pd.notnull(out), None)
    return {"rows": out.to_dict(orient="records"), "columns": valid_cols}
