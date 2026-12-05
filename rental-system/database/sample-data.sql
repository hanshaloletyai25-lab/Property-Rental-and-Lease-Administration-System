-- Optional demo data (run schema.sql first). Dates are relative to today so the dashboard always has expiring leases.
USE rental_db;

INSERT INTO properties (property_code, property_name, property_type, address, city, manager_name, active) VALUES
('PRP-001','Lakeview Residency','Residential','12 Lake Road','Bengaluru','Anita Rao',1),
('PRP-002','Tech Park Plaza','Commercial','45 Outer Ring Road','Bengaluru','Vikram Shah',1),
('PRP-003','Green Meadows','Residential','8 Garden Street','Chennai','Anita Rao',1);

INSERT INTO rental_units (property_id, unit_number, floor, bedrooms, monthly_rent, unit_status) VALUES
(1,'A-101',1,2,25000.00,'Occupied'),
(1,'A-102',1,1,18000.00,'Occupied'),
(1,'A-201',2,3,35000.00,'Vacant'),
(2,'S-01',0,0,60000.00,'Occupied'),
(2,'S-02',0,0,55000.00,'Vacant'),
(3,'G-101',1,2,22000.00,'Vacant');

INSERT INTO tenants (tenant_code, full_name, phone, email, current_address) VALUES
('TEN-001','Rahul Menon','9876543210','rahul.menon@example.com','A-101, Lakeview Residency, Bengaluru'),
('TEN-002','Priya Nair','9876501234','priya.nair@example.com','A-102, Lakeview Residency, Bengaluru'),
('TEN-003','Sundar Infotech Pvt Ltd','9845012345','accounts@sundarinfotech.example.com','S-01, Tech Park Plaza, Bengaluru'),
('TEN-004','Meera Iyer','9900112233','meera.iyer@example.com','22 MG Road, Chennai');

INSERT INTO leases (lease_number, unit_id, tenant_id, start_date, end_date, monthly_rent, deposit_amount, lease_status) VALUES
('LSE-1001',1,1,DATE_SUB(CURDATE(), INTERVAL 11 MONTH),DATE_ADD(CURDATE(), INTERVAL 12 DAY),25000.00,75000.00,'Active'),
('LSE-1002',2,2,DATE_SUB(CURDATE(), INTERVAL 3 MONTH),DATE_ADD(CURDATE(), INTERVAL 9 MONTH),18000.00,54000.00,'Active'),
('LSE-1003',4,3,DATE_SUB(CURDATE(), INTERVAL 6 MONTH),DATE_ADD(CURDATE(), INTERVAL 24 DAY),60000.00,180000.00,'Active'),
('LSE-0901',3,4,DATE_SUB(CURDATE(), INTERVAL 24 MONTH),DATE_SUB(CURDATE(), INTERVAL 12 MONTH),33000.00,99000.00,'Expired');

INSERT INTO maintenance_requests (unit_id, tenant_id, request_date, issue_category, description, priority, status, resolution_notes) VALUES
(1,1,DATE_SUB(CURDATE(), INTERVAL 5 DAY),'Plumbing','Kitchen tap is leaking continuously','High','Open',NULL),
(2,2,DATE_SUB(CURDATE(), INTERVAL 9 DAY),'Electrical','Bedroom switchboard sparks when used','Urgent','In Progress',NULL),
(4,3,DATE_SUB(CURDATE(), INTERVAL 20 DAY),'HVAC','Air conditioner not cooling','Medium','Resolved','Gas refilled and filter cleaned');
