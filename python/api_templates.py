from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from typing import List, Optional, Any, Dict
from pydantic import BaseModel
import models
from database import get_db
from auth_middleware import CurrentUser, get_current_user

router = APIRouter(prefix="/templates", tags=["Templates"])

DEFAULT_TEMPLATE = {
    "name": "Test report template 1",
    "description": "test description",
    "plot_data_source": "Sorted performance table",
    "throttle_aggregation": {
        "start_throttle": 0.0,
        "end_throttle": 70.0,
        "throttle_interval": 3.0,
        "ramp_mode": "ramp_up"
    },
    "saved_graphs": [
        {
            "graph_number": 1,
            "x_axis": "RPM",
            "left_y_axes": ["Thrust - gf"],
            "right_y_axes": ["SysEffect - gf/W"],
            "smoothing_enabled": False,
            "smoothing_method": "savgol",
            "smoothing_window": 5
        },
        {
            "graph_number": 2,
            "x_axis": "Torque - N*m",
            "left_y_axes": ["Thrust - gf"],
            "right_y_axes": ["SysEffect - gf/W"],
            "smoothing_enabled": False,
            "smoothing_method": "savgol",
            "smoothing_window": 5
        },
        {
            "graph_number": 3,
            "x_axis": "Thrust - gf",
            "left_y_axes": ["Electrical Power - W"],
            "right_y_axes": ["SysEffect - gf/W"],
            "smoothing_enabled": False,
            "smoothing_method": "savgol",
            "smoothing_window": 5
        }
    ]
}


class TemplateCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    plot_data_source: Optional[str] = "Sorted performance table"
    throttle_aggregation: Optional[Dict[str, Any]] = {}
    saved_graphs: Optional[List[Dict[str, Any]]] = []
    # Legacy compat with ReportsView simple config
    config: Optional[Dict[str, Any]] = None 

class TemplateResponse(BaseModel):
    id: str
    name: str
    description: str
    plot_data_source: str
    throttle_aggregation: Dict[str, Any]
    saved_graphs: List[Dict[str, Any]]
    config: Optional[Dict[str, Any]] = None # For legacy frontend compat


@router.get("", response_model=List[TemplateResponse])
def get_templates(
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    org_id = current_user.organization_id
    if not org_id:
        return []

    templates = db.query(models.ReportTemplate).filter(
        models.ReportTemplate.organization_id == org_id
    ).order_by(models.ReportTemplate.created_at.asc()).all()

    # Seed default template if none exist
    if not templates:
        default_tmpl = models.ReportTemplate(
            organization_id=org_id,
            name=DEFAULT_TEMPLATE["name"],
            description=DEFAULT_TEMPLATE["description"],
            plot_data_source=DEFAULT_TEMPLATE["plot_data_source"],
            throttle_aggregation=DEFAULT_TEMPLATE["throttle_aggregation"],
            saved_graphs=DEFAULT_TEMPLATE["saved_graphs"],
            created_by="System"
        )
        db.add(default_tmpl)
        db.commit()
        db.refresh(default_tmpl)
        templates = [default_tmpl]

    result = []
    for t in templates:
        # Reconstruct the legacy config object for the frontend so it doesn't break
        legacy_config = {"graphs": []}
        for idx, sg in enumerate(t.saved_graphs):
            # Try to map back to the simple {xAxis, yAxis} format for the UI
            xAxis = sg.get("x_axis", "")
            yAxis = sg.get("left_y_axes", [""])[0] if sg.get("left_y_axes") else ""
            legacy_config["graphs"].append({"xAxis": xAxis, "yAxis": yAxis})
        
        result.append({
            "id": str(t.id),
            "name": t.name,
            "description": t.description,
            "plot_data_source": t.plot_data_source,
            "throttle_aggregation": t.throttle_aggregation,
            "saved_graphs": t.saved_graphs,
            "config": legacy_config
        })
    return result


@router.post("", response_model=TemplateResponse)
def create_template(
    template_in: TemplateCreate,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    org_id = current_user.organization_id
    
    # Handle legacy frontend config format if saved_graphs is empty
    graphs = template_in.saved_graphs
    if not graphs and template_in.config and "graphs" in template_in.config:
        graphs = []
        for i, g in enumerate(template_in.config["graphs"]):
            graphs.append({
                "graph_number": i + 1,
                "x_axis": g.get("xAxis", ""),
                "left_y_axes": [g.get("yAxis", "")] if g.get("yAxis") else [],
                "right_y_axes": [],
                "smoothing_enabled": False,
                "smoothing_method": "savgol",
                "smoothing_window": 5
            })

    new_template = models.ReportTemplate(
        organization_id=org_id,
        name=template_in.name,
        description=template_in.description,
        plot_data_source=template_in.plot_data_source,
        throttle_aggregation=template_in.throttle_aggregation,
        saved_graphs=graphs,
        created_by=current_user.full_name or "Unknown"
    )
    db.add(new_template)
    db.commit()
    db.refresh(new_template)
    
    return {
        "id": str(new_template.id),
        "name": new_template.name,
        "description": new_template.description,
        "plot_data_source": new_template.plot_data_source,
        "throttle_aggregation": new_template.throttle_aggregation,
        "saved_graphs": new_template.saved_graphs,
        "config": template_in.config
    }


@router.delete("/{template_id}")
def delete_template(
    template_id: str,
    current_user: CurrentUser = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    template = db.query(models.ReportTemplate).filter(
        models.ReportTemplate.id == template_id,
        models.ReportTemplate.organization_id == current_user.organization_id
    ).first()
    
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
        
    db.delete(template)
    db.commit()
    return {"detail": "Template deleted"}
