from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, asc, desc
from sqlalchemy.orm import Session, joinedload
from sqlalchemy.exc import IntegrityError
from ..database import get_db
from ..models import Asset, Employee
from ..schemas import AssetCreate, AssetUpdate, AssetAssignRequest, AssetResponse

router = APIRouter(prefix="/assets", tags=["IT Assets"])


@router.post("", response_model=AssetResponse, status_code=status.HTTP_201_CREATED)
def create_asset(payload: AssetCreate, db: Session = Depends(get_db)):
    asset = Asset(**payload.model_dump(), asset_status="Available", assigned_employee_id=None)
    db.add(asset)
    try:
        db.commit()
        db.refresh(asset)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Asset ID (asset_code) already exists."
        )
    return asset


@router.get("", response_model=List[AssetResponse])
def list_assets(
    category: Optional[str] = Query(None),
    asset_status: Optional[str] = Query(None, alias="status"),
    assigned_employee_id: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    sort_by: Optional[str] = Query(None, pattern="^(purchase_price|purchase_date)$"),
    sort_order: str = Query("desc", pattern="^(asc|desc)$"),
    db: Session = Depends(get_db),
):
    query = db.query(Asset).options(joinedload(Asset.assigned_employee))

    if category:
        query = query.filter(Asset.asset_category == category)
    if asset_status:
        query = query.filter(Asset.asset_status == asset_status)
    if assigned_employee_id is not None:
        query = query.filter(Asset.assigned_employee_id == assigned_employee_id)
    if search:
        term = f"%{search}%"
        query = query.filter(
            or_(
                Asset.asset_name.ilike(term),
                Asset.asset_code.ilike(term),
                Asset.serial_number.ilike(term),
            )
        )

    if sort_by == "purchase_price":
        order_col = Asset.purchase_price
    elif sort_by == "purchase_date":
        order_col = Asset.purchase_date
    else:
        order_col = Asset.id

    query = query.order_by(asc(order_col) if sort_order == "asc" else desc(order_col))
    return query.all()


@router.get("/{asset_id}", response_model=AssetResponse)
def get_asset(asset_id: int, db: Session = Depends(get_db)):
    asset = (
        db.query(Asset)
        .options(joinedload(Asset.assigned_employee))
        .filter(Asset.id == asset_id)
        .first()
    )
    if not asset:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Asset not found.")
    return asset


@router.patch("/{asset_id}", response_model=AssetResponse)
def update_asset(asset_id: int, payload: AssetUpdate, db: Session = Depends(get_db)):
    asset = (
        db.query(Asset)
        .options(joinedload(Asset.assigned_employee))
        .filter(Asset.id == asset_id)
        .first()
    )
    if not asset:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Asset not found.")

    update_data = payload.model_dump(exclude_unset=True)

    new_purchase_date = update_data.get("purchase_date", asset.purchase_date)
    new_warranty_date = update_data.get("warranty_expiry_date", asset.warranty_expiry_date)
    if new_warranty_date < new_purchase_date:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Warranty expiry date cannot be earlier than purchase date."
        )

    new_status = update_data.get("asset_status")
    if new_status == "Assigned" and asset.assigned_employee_id is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Use the /assign endpoint to assign an asset to an employee."
        )
    if new_status in ("Available", "Under Maintenance", "Retired"):
        asset.assigned_employee_id = None

    for key, value in update_data.items():
        setattr(asset, key, value)

    try:
        db.commit()
        db.refresh(asset)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Asset ID (asset_code) already exists."
        )
    return asset


@router.post("/{asset_id}/assign", response_model=AssetResponse)
def assign_asset(asset_id: int, payload: AssetAssignRequest, db: Session = Depends(get_db)):
    asset = (
        db.query(Asset)
        .options(joinedload(Asset.assigned_employee))
        .filter(Asset.id == asset_id)
        .first()
    )
    if not asset:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Asset not found.")

    if asset.asset_status in ("Under Maintenance", "Retired"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot assign an asset with status '{asset.asset_status}'."
        )
    if asset.asset_status == "Assigned" or asset.assigned_employee_id is not None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Asset is already assigned to an employee. Unassign it first."
        )

    employee = db.query(Employee).filter(Employee.id == payload.employee_id).first()
    if not employee:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Employee not found.")
    if employee.employment_status != "Active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only active employees can receive new IT asset assignments."
        )

    asset.assigned_employee_id = employee.id
    asset.asset_status = "Assigned"
    db.commit()
    db.refresh(asset)
    return asset


@router.post("/{asset_id}/unassign", response_model=AssetResponse)
def unassign_asset(asset_id: int, db: Session = Depends(get_db)):
    asset = (
        db.query(Asset)
        .options(joinedload(Asset.assigned_employee))
        .filter(Asset.id == asset_id)
        .first()
    )
    if not asset:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Asset not found.")

    if asset.assigned_employee_id is None and asset.asset_status != "Assigned":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Asset is not currently assigned."
        )

    asset.assigned_employee_id = None
    asset.asset_status = "Available"
    db.commit()
    db.refresh(asset)
    return asset