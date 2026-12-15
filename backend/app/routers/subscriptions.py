from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Subscription
from ..schemas import SubscriptionCreate, SubscriptionUpdate, SubscriptionResponse
from ..utils import calculate_next_renewal, calculate_subscription_metrics

router = APIRouter(prefix="/subscriptions", tags=["Subscriptions"])


def serialize_subscription(sub: Subscription) -> SubscriptionResponse:
    metrics = calculate_subscription_metrics(
        sub.subscription_cost,
        sub.billing_cycle,
        sub.total_licenses,
        sub.used_licenses,
    )
    return SubscriptionResponse(
        id=sub.id,
        subscription_name=sub.subscription_name,
        service_provider=sub.service_provider,
        subscription_category=sub.subscription_category,
        subscription_cost=sub.subscription_cost,
        billing_cycle=sub.billing_cycle,
        subscription_start_date=sub.subscription_start_date,
        next_renewal_date=sub.next_renewal_date,
        total_licenses=sub.total_licenses,
        used_licenses=sub.used_licenses,
        subscription_status=sub.subscription_status,
        auto_renewal=sub.auto_renewal,
        notes=sub.notes,
        created_at=sub.created_at,
        updated_at=sub.updated_at,
        **metrics,
    )


@router.post("", response_model=SubscriptionResponse, status_code=status.HTTP_201_CREATED)
def create_subscription(payload: SubscriptionCreate, db: Session = Depends(get_db)):
    sub = Subscription(**payload.model_dump())
    db.add(sub)
    db.commit()
    db.refresh(sub)
    return serialize_subscription(sub)


@router.get("", response_model=List[SubscriptionResponse])
def list_subscriptions(
    category: Optional[str] = Query(None),
    subscription_status: Optional[str] = Query(None, alias="status"),
    billing_cycle: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    query = db.query(Subscription)

    if category:
        query = query.filter(Subscription.subscription_category == category)
    if subscription_status:
        query = query.filter(Subscription.subscription_status == subscription_status)
    if billing_cycle:
        query = query.filter(Subscription.billing_cycle == billing_cycle)
    if search:
        term = f"%{search}%"
        query = query.filter(
            or_(
                Subscription.subscription_name.ilike(term),
                Subscription.service_provider.ilike(term),
            )
        )

    subs = query.order_by(Subscription.next_renewal_date.asc()).all()
    return [serialize_subscription(s) for s in subs]


@router.get("/{subscription_id}", response_model=SubscriptionResponse)
def get_subscription(subscription_id: int, db: Session = Depends(get_db)):
    sub = db.query(Subscription).filter(Subscription.id == subscription_id).first()
    if not sub:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscription not found.")
    return serialize_subscription(sub)


@router.patch("/{subscription_id}", response_model=SubscriptionResponse)
def update_subscription(subscription_id: int, payload: SubscriptionUpdate, db: Session = Depends(get_db)):
    sub = db.query(Subscription).filter(Subscription.id == subscription_id).first()
    if not sub:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscription not found.")

    update_data = payload.model_dump(exclude_unset=True)

    new_total = update_data.get("total_licenses", sub.total_licenses)
    new_used = update_data.get("used_licenses", sub.used_licenses)
    if new_used > new_total:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Used licenses cannot exceed purchased licenses."
        )

    new_start = update_data.get("subscription_start_date", sub.subscription_start_date)
    new_renewal = update_data.get("next_renewal_date", sub.next_renewal_date)
    if new_renewal < new_start:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Next renewal date cannot be earlier than subscription start date."
        )

    for key, value in update_data.items():
        setattr(sub, key, value)

    db.commit()
    db.refresh(sub)
    return serialize_subscription(sub)


@router.post("/{subscription_id}/renew", response_model=SubscriptionResponse)
def renew_subscription(subscription_id: int, db: Session = Depends(get_db)):
    sub = db.query(Subscription).filter(Subscription.id == subscription_id).first()
    if not sub:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Subscription not found.")

    if sub.subscription_status != "Active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only active subscriptions can be renewed."
        )

    sub.next_renewal_date = calculate_next_renewal(sub.next_renewal_date, sub.billing_cycle)
    db.commit()
    db.refresh(sub)
    return serialize_subscription(sub)