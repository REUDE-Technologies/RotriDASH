# Task 3: Auto Test-Type Detection

**Objective:** Automatically detect if an uploaded file is a "Step Test", "Ramp Test", or "Hover Test" based on its throttle data.

**Files to modify:**
- `python/api_analysis.py`
- `frontend/src/context/AnalysisContext.jsx`
- `frontend/src/components/FileUpload.jsx`

**Requirements:**
1. **Backend Detection (`api_analysis.py`):**
   - In `/analysis/upload` (for CSVs) and `/analysis/select-topic` (for ULogs), after loading the dataframe and detecting columns, inspect the `throttle` column (if it exists).
   - Detection logic:
     - If throttle values are mostly constant (std dev < 2%), classify as `"Hover Test"`.
     - If throttle values move in discrete blocks/steps (e.g., 10%, 20%, 30% dwelling for >1s each), classify as `"Step Test"`.
     - If throttle values increase/decrease continuously and linearly, classify as `"Ramp Test"`.
     - If no throttle column, `"Unknown"`.
   - Add this detected string as `testType` in the JSON response payload.

2. **Frontend UI:**
   - In `AnalysisContext.jsx`, store `testType` in state and expose it.
   - In `FileUpload.jsx`, display a small badge next to the "X rows loaded" text showing the detected test type (e.g., `<span className="badge">Detected: Step Test</span>`).
