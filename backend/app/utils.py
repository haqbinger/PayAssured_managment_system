from datetime import date, datetime
from decimal import Decimal, ROUND_HALF_UP
from zoneinfo import ZoneInfo
from dateutil.relativedelta import relativedelta

IST = ZoneInfo("Asia/Kolkata")


def today_ist() -> date:
    return datetime.now(IST).date()


def calculate_next_renewal(current_date: date, billing_cycle: str) -> date:
    if billing_cycle == "Monthly":
        return current_date + relativedelta(months=1)
    if billing_cycle == "Quarterly":
        return current_date + relativedelta(months=3)
    if billing_cycle == "Half-Yearly":
        return current_date + relativedelta(months=6)
    if billing_cycle == "Yearly":
        return current_date + relativedelta(years=1)
    raise ValueError(f"Unsupported billing cycle: {billing_cycle}")


def round_inr(value: Decimal) -> Decimal:
    return value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def calculate_subscription_metrics(cost: Decimal, billing_cycle: str, total_licenses: int, used_licenses: int) -> dict:
    cost_dec = Decimal(str(cost))

    if billing_cycle == "Monthly":
        monthly = cost_dec
        annual = cost_dec * Decimal("12")
    elif billing_cycle == "Quarterly":
        monthly = cost_dec / Decimal("3")
        annual = cost_dec * Decimal("4")
    elif billing_cycle == "Half-Yearly":
        monthly = cost_dec / Decimal("6")
        annual = cost_dec * Decimal("2")
    elif billing_cycle == "Yearly":
        monthly = cost_dec / Decimal("12")
        annual = cost_dec
    else:
        raise ValueError(f"Unsupported billing cycle: {billing_cycle}")

    unused = max(total_licenses - used_licenses, 0)
    utilization_pct = (Decimal(used_licenses) / Decimal(total_licenses)) * Decimal("100")
    unused_monthly_cost = monthly * (Decimal(unused) / Decimal(total_licenses))

    return {
        "monthly_equivalent_cost": round_inr(monthly),
        "annual_equivalent_cost": round_inr(annual),
        "unused_licenses": unused,
        "license_utilization_pct": round_inr(utilization_pct),
        "is_underutilized": utilization_pct < Decimal("50"),
        "estimated_monthly_unused_cost": round_inr(unused_monthly_cost),
    }