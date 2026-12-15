DROP TABLE IF EXISTS assets CASCADE;
DROP TABLE IF EXISTS subscriptions CASCADE;
DROP TABLE IF EXISTS employees CASCADE;

-- Employee Table
CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    employee_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    department VARCHAR(100) NOT NULL,
    employment_status VARCHAR(20) NOT NULL DEFAULT 'Active'
        CHECK (employment_status IN ('Active', 'Inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_employees_department ON employees(department);
CREATE INDEX idx_employees_status ON employees(employment_status);

-- IT Asset Table
CREATE TABLE assets (
    id SERIAL PRIMARY KEY,
    asset_code VARCHAR(50) UNIQUE NOT NULL,
    asset_name VARCHAR(150) NOT NULL,
    asset_category VARCHAR(50) NOT NULL
        CHECK (asset_category IN (
            'Laptop', 'Desktop', 'Mobile Phone', 'Monitor',
            'Networking Equipment', 'Accessories', 'Other'
        )),
    brand VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    serial_number VARCHAR(100) NOT NULL,
    purchase_date DATE NOT NULL,
    purchase_price NUMERIC(12, 2) NOT NULL CHECK (purchase_price > 0),
    warranty_expiry_date DATE NOT NULL,
    asset_status VARCHAR(30) NOT NULL DEFAULT 'Available'
        CHECK (asset_status IN ('Available', 'Assigned', 'Under Maintenance', 'Retired')),
    assigned_employee_id INTEGER REFERENCES employees(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (warranty_expiry_date >= purchase_date)
);

CREATE INDEX idx_assets_category ON assets(asset_category);
CREATE INDEX idx_assets_status ON assets(asset_status);
CREATE INDEX idx_assets_assigned_employee ON assets(assigned_employee_id);
CREATE INDEX idx_assets_warranty ON assets(warranty_expiry_date);

--Subscription Table
CREATE TABLE subscriptions (
    id SERIAL PRIMARY KEY,
    subscription_name VARCHAR(150) NOT NULL,
    service_provider VARCHAR(150) NOT NULL,
    subscription_category VARCHAR(50) NOT NULL
        CHECK (subscription_category IN (
            'Productivity Software', 'Cloud Infrastructure', 'Artificial Intelligence',
            'Developer Tools', 'Security', 'Domain and Hosting', 'Communication', 'Other'
        )),
    subscription_cost NUMERIC(12, 2) NOT NULL CHECK (subscription_cost > 0),
    billing_cycle VARCHAR(20) NOT NULL
        CHECK (billing_cycle IN ('Monthly', 'Quarterly', 'Half-Yearly', 'Yearly')),
    subscription_start_date DATE NOT NULL,
    next_renewal_date DATE NOT NULL,
    total_licenses INTEGER NOT NULL CHECK (total_licenses > 0),
    used_licenses INTEGER NOT NULL DEFAULT 0 CHECK (used_licenses >= 0),
    subscription_status VARCHAR(20) NOT NULL DEFAULT 'Active'
        CHECK (subscription_status IN ('Active', 'Expired', 'Cancelled')),
    auto_renewal BOOLEAN NOT NULL DEFAULT TRUE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (used_licenses <= total_licenses),
    CHECK (next_renewal_date >= subscription_start_date)
);

CREATE INDEX idx_subscriptions_category ON subscriptions(subscription_category);
CREATE INDEX idx_subscriptions_status ON subscriptions(subscription_status);
CREATE INDEX idx_subscriptions_billing_cycle ON subscriptions(billing_cycle);
CREATE INDEX idx_subscriptions_renewal_date ON subscriptions(next_renewal_date);