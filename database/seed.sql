-- Optional demo records for a fresh local StockWise database.
-- Run this AFTER database/schema.sql. Skip it if you want an empty database.

USE stockwise_db;

INSERT INTO suppliers (name, contact_person, email, phone, city, category, status) VALUES
('Daily Needs Distributors', 'Rohit Sharma', 'orders@dailyneeds.example', '+91 98710 22441', 'Dehradun', 'Groceries & essentials', 'Active'),
('Himalayan Fresh Farms', 'Meera Rawat', 'hello@himalayanfresh.example', '+91 98102 66318', 'Rishikesh', 'Fresh produce', 'Active'),
('North Star Foods', 'Aman Kapoor', 'sales@northstarfoods.example', '+91 98990 41027', 'Haridwar', 'Packaged foods', 'Active'),
('Pure Dairy Co.', 'Nidhi Bisht', 'supply@puredairy.example', '+91 97605 88321', 'Dehradun', 'Dairy products', 'Inactive');

INSERT INTO products (name, sku, category, price, stock, low_stock_threshold, supplier_id) VALUES
('Organic Whole Milk', 'DAI-001', 'Dairy', 64.00, 12, 15, 4),
('Basmati Rice 5kg', 'GRA-014', 'Grains', 540.00, 84, 15, 1),
('Cold Pressed Oil', 'ESS-032', 'Essentials', 220.00, 8, 10, 1),
('Fresh Orange Juice', 'BEV-008', 'Beverages', 95.00, 0, 10, 3),
('Whole Wheat Bread', 'BAK-003', 'Bakery', 45.00, 36, 10, 2);
