from sqlalchemy import (
    Column, Integer, String, Date, Numeric, Boolean, Text, ForeignKey, DateTime, func
)
from sqlalchemy.orm import relationship
from .database import Base


class Employee(Base):
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(String(50), unique=True, nullable=False)
    employee_name = Column(String(150), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    department = Column(String(100), nullable=False, index=True)
    employment_status = Column(String(20), nullable=False, default="Active", index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    assets = relationship("Asset", back_populates="assigned_employee")


class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    asset_code = Column(String(50), unique=True, nullable=False)
    asset_name = Column(String(150), nullable=False)
    asset_category = Column(String(50), nullable=False, index=True)
    brand = Column(String(100), nullable=False)
    model = Column(String(100), nullable=False)
    serial_number = Column(String(100), nullable=False)
    purchase_date = Column(Date, nullable=False)
    purchase_price = Column(Numeric(12, 2), nullable=False)
    warranty_expiry_date = Column(Date, nullable=False, index=True)
    asset_status = Column(String(30), nullable=False, default="Available", index=True)
    assigned_employee_id = Column(Integer, ForeignKey("employees.id", ondelete="SET NULL"), nullable=True, index=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    assigned_employee = relationship("Employee", back_populates="assets")


class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    subscription_name = Column(String(150), nullable=False)
    service_provider = Column(String(150), nullable=False)
    subscription_category = Column(String(50), nullable=False, index=True)
    subscription_cost = Column(Numeric(12, 2), nullable=False)
    billing_cycle = Column(String(20), nullable=False, index=True)
    subscription_start_date = Column(Date, nullable=False)
    next_renewal_date = Column(Date, nullable=False, index=True)
    total_licenses = Column(Integer, nullable=False)
    used_licenses = Column(Integer, nullable=False, default=0)
    subscription_status = Column(String(20), nullable=False, default="Active", index=True)
    auto_renewal = Column(Boolean, nullable=False, default=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)