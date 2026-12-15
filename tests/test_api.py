import sys
from pathlib import Path
from datetime import date

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database import Base, get_db

SQLALCHEMY_TEST_URL = "sqlite:///:memory:"
engine = create_engine(
    SQLALCHEMY_TEST_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


@pytest.fixture(autouse=True)
def reset_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    yield


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok"}


def test_employee_crud_and_uniqueness():
    payload = {
        "employee_id": "EMP-100",
        "employee_name": "Test User",
        "email": "test.user@example.com",
        "department": "Engineering",
        "employment_status": "Active",
    }
    res = client.post("/employees", json=payload)
    assert res.status_code == 201
    emp_id = res.json()["id"]

    dup = client.post("/employees", json=payload)
    assert dup.status_code == 409

    listed = client.get("/employees?department=Engineering")
    assert listed.status_code == 200
    assert len(listed.json()) == 1

    upd = client.patch(f"/employees/{emp_id}", json={"department": "Product"})
    assert upd.status_code == 200
    assert upd.json()["department"] == "Product"


def test_asset_lifecycle_and_validations():
    emp_active = client.post("/employees", json={
        "employee_id": "EMP-01",
        "employee_name": "Active Dev",
        "email": "active@example.com",
        "department": "Engineering",
        "employment_status": "Active",
    }).json()

    emp_inactive = client.post("/employees", json={
        "employee_id": "EMP-02",
        "employee_name": "Inactive Dev",
        "email": "inactive@example.com",
        "department": "Engineering",
        "employment_status": "Inactive",
    }).json()

    bad_asset = client.post("/assets", json={
        "asset_code": "AST-BAD",
        "asset_name": "Bad Laptop",
        "asset_category": "Laptop",
        "brand": "Dell",
        "model": "XPS",
        "serial_number": "SN-1",
        "purchase_date": "2026-05-10",
        "purchase_price": 50000,
        "warranty_expiry_date": "2026-05-01",
    })
    assert bad_asset.status_code == 422

    asset = client.post("/assets", json={
        "asset_code": "AST-01",
        "asset_name": "MacBook Pro",
        "asset_category": "Laptop",
        "brand": "Apple",
        "model": "M3",
        "serial_number": "SN-101",
        "purchase_date": "2026-01-01",
        "purchase_price": 150000,
        "warranty_expiry_date": "2027-01-01",
    })
    assert asset.status_code == 201
    asset_id = asset.json()["id"]
    assert asset.json()["asset_status"] == "Available"

    fail_assign = client.post(f"/assets/{asset_id}/assign", json={"employee_id": emp_inactive["id"]})
    assert fail_assign.status_code == 400

    ok_assign = client.post(f"/assets/{asset_id}/assign", json={"employee_id": emp_active["id"]})
    assert ok_assign.status_code == 200
    assert ok_assign.json()["asset_status"] == "Assigned"

    unassign = client.post(f"/assets/{asset_id}/unassign")
    assert unassign.status_code == 200
    assert unassign.json()["asset_status"] == "Available"


def test_subscription_metrics_and_calendar_renewal():
    sub = client.post("/subscriptions", json={
        "subscription_name": "GitHub Enterprise",
        "service_provider": "GitHub",
        "subscription_category": "Developer Tools",
        "subscription_cost": 30000,
        "billing_cycle": "Quarterly",
        "subscription_start_date": "2026-01-15",
        "next_renewal_date": "2027-01-15",
        "total_licenses": 20,
        "used_licenses": 8,
        "subscription_status": "Active",
        "auto_renewal": True,
    })
    assert sub.status_code == 201
    data = sub.json()
    assert float(data["monthly_equivalent_cost"]) == 10000.00
    assert float(data["annual_equivalent_cost"]) == 120000.00
    assert float(data["license_utilization_pct"]) == 40.00
    assert data["is_underutilized"] is True
    assert float(data["estimated_monthly_unused_cost"]) == 6000.00

    renewed = client.post(f"/subscriptions/{data['id']}/renew")
    assert renewed.status_code == 200
    assert renewed.json()["next_renewal_date"] == "2027-04-15"


def test_dashboard_endpoints():
    summary = client.get("/dashboard/summary")
    expenses = client.get("/dashboard/expenses")
    upcoming = client.get("/dashboard/upcoming-renewals")
    assert summary.status_code == 200
    assert expenses.status_code == 200
    assert upcoming.status_code == 200