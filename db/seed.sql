-- 1. Seed Employees (6 employees)
INSERT INTO employees (employee_id, employee_name, email, department, employment_status) VALUES
('EMP-001', 'Aarav Sharma', 'aarav.sharma@techcorp.in', 'Engineering', 'Active'),
('EMP-002', 'Priya Nair', 'priya.nair@techcorp.in', 'Product', 'Active'),
('EMP-003', 'Rohan Verma', 'rohan.verma@techcorp.in', 'Engineering', 'Active'),
('EMP-004', 'Sneha Kulkarni', 'sneha.kulkarni@techcorp.in', 'Finance', 'Active'),
('EMP-005', 'Vikram Iyer', 'vikram.iyer@techcorp.in', 'Operations', 'Active'),
('EMP-006', 'Ananya Das', 'ananya.das@techcorp.in', 'Marketing', 'Inactive');

-- 2. Seed IT Assets (10 assets: varied categories, statuses, upcoming warranties)
INSERT INTO assets (
    asset_code, asset_name, asset_category, brand, model, serial_number,
    purchase_date, purchase_price, warranty_expiry_date, asset_status, assigned_employee_id, notes
) VALUES
('AST-101', 'MacBook Pro 14 M3', 'Laptop', 'Apple', 'MBP14-M3', 'SN-APP-9001', '2025-01-10', 165000.00, '2026-12-28', 'Assigned', 1, 'Primary dev machine'),
('AST-102', 'ThinkPad X1 Carbon', 'Laptop', 'Lenovo', 'X1-Gen11', 'SN-LEN-4421', '2025-03-15', 142000.00, '2028-03-15', 'Assigned', 2, 'Product lead laptop'),
('AST-103', 'Dell UltraSharp 27', 'Monitor', 'Dell', 'U2723QE', 'SN-DEL-7712', '2024-01-05', 52000.00, '2027-01-05', 'Assigned', 1, '4K USB-C Hub Monitor'),
('AST-104', 'MacBook Air M2', 'Laptop', 'Apple', 'MBA13-M2', 'SN-APP-3310', '2025-06-20', 98000.00, '2027-06-20', 'Available', NULL, 'Spare onboarding laptop'),
('AST-105', 'iPhone 15 Pro', 'Mobile Phone', 'Apple', 'A3102', 'SN-IPH-5589', '2025-01-02', 129900.00, '2027-01-02', 'Assigned', 3, 'QA testing device'),
('AST-106', 'HP EliteDesk 800', 'Desktop', 'HP', 'G9-Mini', 'SN-HP-2209', '2024-05-12', 74000.00, '2027-05-12', 'Available', NULL, 'Finance workstation'),
('AST-107', 'Cisco Meraki MX67', 'Networking Equipment', 'Cisco', 'MX67-HW', 'SN-CIS-8841', '2024-12-22', 68500.00, '2026-12-22', 'Under Maintenance', NULL, 'Firmware replacement pending'),
('AST-108', 'LG DualUp Monitor', 'Monitor', 'LG', '28MQ780', 'SN-LG-1190', '2025-02-18', 58000.00, '2028-02-18', 'Assigned', 4, 'Assigned to Finance'),
('AST-109', 'Keychron K2 Pro', 'Accessories', 'Keychron', 'K2P-RGB', 'SN-KEY-6012', '2025-08-01', 9500.00, '2026-12-25', 'Available', NULL, 'Mechanical keyboard'),
('AST-110', 'Dell Latitude 5420', 'Laptop', 'Dell', 'LAT-5420', 'SN-DEL-0098', '2022-04-10', 85000.00, '2025-04-10', 'Retired', NULL, 'Battery degraded, decommissioned');

-- 3. Seed Subscriptions (8 subscriptions: varied cycles, statuses, upcoming renewals, low utilization)
INSERT INTO subscriptions (
    subscription_name, service_provider, subscription_category, subscription_cost,
    billing_cycle, subscription_start_date, next_renewal_date,
    total_licenses, used_licenses, subscription_status, auto_renewal, notes
) VALUES
('Google Workspace Business', 'Google', 'Productivity Software', 15000.00, 'Monthly', '2025-01-01', '2026-12-24', 25, 22, 'Active', TRUE, 'Company email & drive'),
('GitHub Enterprise', 'GitHub', 'Developer Tools', 36000.00, 'Quarterly', '2025-04-01', '2027-01-04', 20, 18, 'Active', TRUE, 'Source control & CI/CD'),
('AWS Production', 'Amazon Web Services', 'Cloud Infrastructure', 45000.00, 'Monthly', '2025-02-10', '2027-01-10', 10, 8, 'Active', TRUE, 'Core cloud hosting'),
('OpenAI API Team', 'OpenAI', 'Artificial Intelligence', 24000.00, 'Monthly', '2025-07-01', '2027-01-01', 15, 5, 'Active', TRUE, 'Low utilization - review seats'),
('Cloudflare Pro & Domains', 'Cloudflare', 'Domain and Hosting', 18000.00, 'Yearly', '2026-01-12', '2027-01-12', 5, 5, 'Active', TRUE, 'DNS and WAF'),
('Slack Pro', 'Slack', 'Communication', 30000.00, 'Half-Yearly', '2025-09-01', '2027-03-01', 30, 12, 'Active', FALSE, 'Under 50% license usage'),
('CrowdStrike Falcon', 'CrowdStrike', 'Security', 48000.00, 'Yearly', '2025-11-01', '2026-11-01', 20, 14, 'Expired', FALSE, 'Needs renewal decision'),
('Notion Plus', 'Notion', 'Productivity Software', 12000.00, 'Quarterly', '2025-03-01', '2026-09-01', 15, 0, 'Cancelled', FALSE, 'Migrated to Confluence');