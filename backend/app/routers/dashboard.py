from collections import defaultdict
from datetime import timedelta
from decimal import Decimal
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from ..database import get_db
from ..models import Asset, Subscription
from ..utils import today_ist, calculate_subscription_metrics, round_inr

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary")
def get_dashboard_summary(db: Session = Depends(get_db)):
    today = today_ist()
    cutoff = today + timedelta(days=30)

    assets = db.query(Asset).all()
    subscriptions = db.query(Subscription).all()

    total_assets = len(assets)
    assigned_assets = sum(1 for a in assets if a.asset_status == "Assigned")
    available_assets = sum(1 for a in assets if a.asset_status == "Available")
    maintenance_assets = sum(1 for a in assets if a.asset_status == "Under Maintenance")
    total_asset_value = round_inr(sum((Decimal(str(a.purchase_price)) for a in assets), Decimal("0")))

    warranty_expiring_30d = sum(
        1 for a in assets
        if a.asset_status != "Retired" and today <= a.warranty_expiry_date <= cutoff
    )

    active_subs = [s for s in subscriptions if s.subscription_status == "Active"]
    active_sub_count = len(active_subs)

    monthly_expense = Decimal("0")
    annual_expense = Decimal("0")
    total_unused_licenses = 0
    monthly_unused_cost = Decimal("0")
    renewing_30d = 0

    for s in active_subs:
        m = calculate_subscription_metrics(
            s.subscription_cost, s.billing_cycle, s.total_licenses, s.used_licenses
        )
        monthly_expense += m["monthly_equivalent_cost"]
        annual_expense += m["annual_equivalent_cost"]
        total_unused_licenses += m["unused_licenses"]
        monthly_unused_cost += m["estimated_monthly_unused_cost"]
        if today <= s.next_renewal_date <= cutoff:
            renewing_30d += 1

    return {
        "as_of_date_ist": today.isoformat(),
        "total_it_assets": total_assets,
        "assigned_assets": assigned_assets,
        "available_assets": available_assets,
        "assets_under_maintenance": maintenance_assets,
        "total_it_asset_purchase_value": float(total_asset_value),
        "active_software_subscriptions": active_sub_count,
        "estimated_monthly_subscription_expenses": float(round_inr(monthly_expense)),
        "estimated_annual_subscription_expenses": float(round_inr(annual_expense)),
        "subscriptions_renewing_within_30_days": renewing_30d,
        "assets_with_warranty_expiring_within_30_days": warranty_expiring_30d,
        "total_unused_software_licenses": total_unused_licenses,
        "estimated_monthly_unused_license_cost": float(round_inr(monthly_unused_cost)),
    }


@router.get("/expenses")
def get_dashboard_expenses(db: Session = Depends(get_db)):
    assets = db.query(Asset).all()
    active_subs = db.query(Subscription).filter(Subscription.subscription_status == "Active").all()

    by_category = defaultdict(lambda: {"monthly": Decimal("0"), "annual": Decimal("0")})
    by_provider = defaultdict(lambda: Decimal("0"))
    license_utilization = []

    for s in active_subs:
        m = calculate_subscription_metrics(
            s.subscription_cost, s.billing_cycle, s.total_licenses, s.used_licenses
        )
        by_category[s.subscription_category]["monthly"] += m["monthly_equivalent_cost"]
        by_category[s.subscription_category]["annual"] += m["annual_equivalent_cost"]
        by_provider[s.service_provider] += m["monthly_equivalent_cost"]
        license_utilization.append({
            "id": s.id,
            "subscription_name": s.subscription_name,
            "total_licenses": s.total_licenses,
            "used_licenses": s.used_licenses,
            "unused_licenses": m["unused_licenses"],
            "utilization_pct": float(m["license_utilization_pct"]),
            "is_underutilized": m["is_underutilized"],
        })

    asset_by_category = defaultdict(int)
    asset_by_status = defaultdict(int)
    for a in assets:
        asset_by_category[a.asset_category] += 1
        asset_by_status[a.asset_status] += 1

    return {
        "expenses_by_category": [
            {
                "category": cat,
                "monthly_equivalent": float(round_inr(vals["monthly"])),
                "annual_equivalent": float(round_inr(vals["annual"])),
            }
            for cat, vals in by_category.items()
        ],
        "monthly_expenses_by_provider": [
            {"provider": prov, "monthly_equivalent": float(round_inr(val))}
            for prov, val in by_provider.items()
        ],
        "license_utilization": license_utilization,
        "asset_distribution_by_category": [
            {"category": cat, "count": count} for cat, count in asset_by_category.items()
        ],
        "asset_distribution_by_status": [
            {"status": st, "count": count} for st, count in asset_by_status.items()
        ],
    }


@router.get("/upcoming-renewals")
def get_upcoming_renewals(db: Session = Depends(get_db)):
    today = today_ist()
    cutoff = today + timedelta(days=30)

    subs = (
        db.query(Subscription)
        .filter(
            Subscription.subscription_status == "Active",
            Subscription.next_renewal_date >= today,
            Subscription.next_renewal_date <= cutoff,
        )
        .order_by(Subscription.next_renewal_date.asc())
        .all()
    )

    assets = (
        db.query(Asset)
        .options(joinedload(Asset.assigned_employee))
        .filter(
            Asset.asset_status != "Retired",
            Asset.warranty_expiry_date >= today,
            Asset.warranty_expiry_date <= cutoff,
        )
        .order_by(Asset.warranty_expiry_date.asc())
        .all()
    )

    return {
        "as_of_date_ist": today.isoformat(),
        "upcoming_subscription_renewals": [
            {
                "id": s.id,
                "subscription_name": s.subscription_name,
                "service_provider": s.service_provider,
                "billing_cycle": s.billing_cycle,
                "subscription_cost": float(s.subscription_cost),
                "next_renewal_date": s.next_renewal_date.isoformat(),
                "days_remaining": (s.next_renewal_date - today).days,
                "auto_renewal": s.auto_renewal,
            }
            for s in subs
        ],
        "upcoming_warranty_expiries": [
            {
                "id": a.id,
                "asset_code": a.asset_code,
                "asset_name": a.asset_name,
                "asset_category": a.asset_category,
                "asset_status": a.asset_status,
                "assigned_employee": a.assigned_employee.employee_name if a.assigned_employee else None,
                "warranty_expiry_date": a.warranty_expiry_date.isoformat(),
                "days_remaining": (a.warranty_expiry_date - today).days,
            }
            for a in assets
        ],
    }