from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import calculator_engine as ce

router = APIRouter(prefix="/calculators", tags=["Calculators"])

class StaticThrustRequest(BaseModel):
    rho_kg_m3: float
    rpm: float
    diameter_m: float
    thrust_coefficient: float = 0.08

@router.post("/static-thrust")
def calculate_static_thrust(req: StaticThrustRequest):
    result = ce.estimate_static_thrust_momentum(
        rho_kg_m3=req.rho_kg_m3,
        rpm=req.rpm,
        diameter_m=req.diameter_m,
        thrust_coefficient=req.thrust_coefficient
    )
    if not result.get("ok"):
        raise HTTPException(status_code=400, detail=result.get("error"))
    return result

class TipSpeedRequest(BaseModel):
    diameter_m: float
    rpm: float

@router.post("/tip-speed")
def calculate_tip_speed(req: TipSpeedRequest):
    result = ce.propeller_tip_speed_m_s(diameter_m=req.diameter_m, rpm=req.rpm)
    if not result.get("ok"):
        raise HTTPException(status_code=400, detail=result.get("error"))
    return result

class MotorKvRequest(BaseModel):
    kv_rpm_per_v: float
    voltage_v: float

@router.post("/motor-kv-rpm")
def calculate_motor_kv(req: MotorKvRequest):
    result = ce.motor_kv_rpm(kv_rpm_per_v=req.kv_rpm_per_v, voltage_v=req.voltage_v)
    if not result.get("ok"):
        raise HTTPException(status_code=400, detail=result.get("error"))
    return result

class FlightTimeRequest(BaseModel):
    capacity_mah: float
    avg_current_a: float
    usable_fraction: float = 0.8

@router.post("/flight-time")
def calculate_flight_time(req: FlightTimeRequest):
    result = ce.battery_flight_time_minutes(
        capacity_mah=req.capacity_mah,
        avg_current_a=req.avg_current_a,
        usable_fraction=req.usable_fraction
    )
    if not result.get("ok"):
        raise HTTPException(status_code=400, detail=result.get("error"))
    return result

class CRateRequest(BaseModel):
    capacity_mah: float
    current_a: float

@router.post("/c-rate")
def calculate_c_rate(req: CRateRequest):
    result = ce.battery_c_rate(capacity_mah=req.capacity_mah, current_a=req.current_a)
    if not result.get("ok"):
        raise HTTPException(status_code=400, detail=result.get("error"))
    return result

class BemtRequest(BaseModel):
    rho_lab_kg_m3: float
    rho_alt_kg_m3: float
    rpm: float
    prop_diameter_m: float
    hub_diameter_m: float
    temp_lab_k: float
    temp_alt_k: float
    beta_tip_deg: float
    beta_hub_deg: float
    chord_hub_m: float
    chord_tip_m: float
    n_blades: int
    flight_speed_m_s: float
    n_segments: int = 10
    alpha_induced_rad: float = 0.0
    alpha_zero_lift_deg: Optional[List[float]] = None
    cl_per_segment: Optional[List[float]] = None
    cd_per_segment: Optional[List[float]] = None

@router.post("/bemt-blade-performance")
def calculate_bemt(req: BemtRequest):
    result = ce.bemt_blade_performance(
        **req.dict()
    )
    if not result.get("ok"):
        raise HTTPException(status_code=400, detail=result.get("error"))
    return result
