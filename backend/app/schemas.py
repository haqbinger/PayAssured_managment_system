from datetime import date, datetime
from decimal import Decimal
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, ConfigDict, Field, model_validator
from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, ConfigDict

EmploymentStatus = Literal["Active", "Inactive"]


class EmployeeBase(BaseModel):
    employee_id: str
    employee_name: str
    email: EmailStr
    department: str
    employment_status: EmploymentStatus = "Active"


class EmployeeCreate(EmployeeBase):
    pass


class EmployeeUpdate(BaseModel):
    employee_id: Optional[str] = None
    employee_name: Optional[str] = None
    email: Optional[EmailStr] = None
    department: Optional[str] = None
    employment_status: Optional[EmploymentStatus] = None


class EmployeeResponse(EmployeeBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
    

AssetCategory = Literal[
    "Laptop", "Desktop", "Mobile Phone", "Monitor",
    "Networking Equipment", "Accessories", "Other"
]
AssetStatus = Literal["Available", "Assigned", "Under Maintenance", "Retired"]


class AssetCreate(BaseModel):
    asset_code: str
    asset_name: str
    asset_category: AssetCategory
    brand: str
    model: str
    serial_number: str
    purchase_date: date
    purchase_price: Decimal = Field(gt=0)
    warranty_expiry_date: date
    notes: Optional[str] = None

    @model_validator(mode="after")
    def validate_dates(self):
        if self.warranty_expiry_date < self.purchase_date:
            raise ValueError("Warranty expiry date cannot be earlier than purchase date.")
        return self


class AssetUpdate(BaseModel):
    asset_code: Optional[str] = None
    asset_name: Optional[str] = None
    asset_category: Optional[AssetCategory] = None
    brand: Optional[str] = None
    model: Optional[str] = None
    serial_number: Optional[str] = None
    purchase_date: Optional[date] = None
    purchase_price: Optional[Decimal] = Field(default=None, gt=0)
    warranty_expiry_date: Optional[date] = None
    asset_status: Optional[AssetStatus] = None
    notes: Optional[str] = None


class AssetAssignRequest(BaseModel):
    employee_id: int


class AssignedEmployeeBrief(BaseModel):
    id: int
    employee_id: str
    employee_name: str
    email: str
    department: str
    employment_status: str

    model_config = ConfigDict(from_attributes=True)


class AssetResponse(BaseModel):
    id: int
    asset_code: str
    asset_name: str
    asset_category: AssetCategory
    brand: str
    model: str
    serial_number: str
    purchase_date: date
    purchase_price: Decimal
    warranty_expiry_date: date
    asset_status: AssetStatus
    assigned_employee_id: Optional[int] = None
    assigned_employee: Optional[AssignedEmployeeBrief] = None
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

SubscriptionCategory = Literal[
    "Productivity Software", "Cloud Infrastructure", "Artificial Intelligence",
    "Developer Tools", "Security", "Domain and Hosting", "Communication", "Other"
]
BillingCycle = Literal["Monthly", "Quarterly", "Half-Yearly", "Yearly"]
SubscriptionStatus = Literal["Active", "Expired", "Cancelled"]


class SubscriptionCreate(BaseModel):
    subscription_name: str
    service_provider: str
    subscription_category: SubscriptionCategory
    subscription_cost: Decimal = Field(gt=0)
    billing_cycle: BillingCycle
    subscription_start_date: date
    next_renewal_date: date
    total_licenses: int = Field(gt=0)
    used_licenses: int = Field(default=0, ge=0)
    subscription_status: SubscriptionStatus = "Active"
    auto_renewal: bool = True
    notes: Optional[str] = None

    @model_validator(mode="after")
    def validate_subscription(self):
        if self.used_licenses > self.total_licenses:
            raise ValueError("Used licenses cannot exceed purchased licenses.")
        if self.next_renewal_date < self.subscription_start_date:
            raise ValueError("Next renewal date cannot be earlier than subscription start date.")
        return self


class SubscriptionUpdate(BaseModel):
    subscription_name: Optional[str] = None
    service_provider: Optional[str] = None
    subscription_category: Optional[SubscriptionCategory] = None
    subscription_cost: Optional[Decimal] = Field(default=None, gt=0)
    billing_cycle: Optional[BillingCycle] = None
    subscription_start_date: Optional[date] = None
    next_renewal_date: Optional[date] = None
    total_licenses: Optional[int] = Field(default=None, gt=0)
    used_licenses: Optional[int] = Field(default=None, ge=0)
    subscription_status: Optional[SubscriptionStatus] = None
    auto_renewal: Optional[bool] = None
    notes: Optional[str] = None


class SubscriptionResponse(BaseModel):
    id: int
    subscription_name: str
    service_provider: str
    subscription_category: SubscriptionCategory
    subscription_cost: Decimal
    billing_cycle: BillingCycle
    subscription_start_date: date
    next_renewal_date: date
    total_licenses: int
    used_licenses: int
    subscription_status: SubscriptionStatus
    auto_renewal: bool
    notes: Optional[str] = None
    monthly_equivalent_cost: Decimal
    annual_equivalent_cost: Decimal
    unused_licenses: int
    license_utilization_pct: Decimal
    is_underutilized: bool
    estimated_monthly_unused_cost: Decimal
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)