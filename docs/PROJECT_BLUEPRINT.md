# StockWise — Project Blueprint

## 1. Project identity

- **Name:** StockWise
- **Title:** Smart Inventory Management System
- **Tagline:** Manage Smarter. Stock Better. Grow Faster.
- **Type:** Individual B.Tech CSE entrepreneurship project
- **Product model:** Web-based inventory management platform (SaaS concept)
- **Target customers:** Small and medium businesses across retail and stock-based industries

## 2. Problem statement

Many small businesses track products using notebooks or spreadsheets. This can lead to inaccurate stock counts, unexpected stockouts, over-purchasing, expiry-related waste, and limited visibility into sales and product movement.

## 3. Proposed solution

StockWise will provide a centralized web application to manage products, categories, suppliers, purchases, sales, stock movements, low-stock alerts, expiry dates, and business reports. Later iterations may add demand estimates and restocking recommendations based on recorded sales.

## 4. MVP scope

The first working release will include:

1. User registration and login.
2. Business profile.
3. Product and category management.
4. Supplier management.
5. Purchase recording that increases stock.
6. Sales recording that decreases stock.
7. Stock movement history.
8. Low-stock alerts.
9. Dashboard statistics from the database.
10. Basic sales and inventory reports.

Advanced forecasting, barcode scanning, multi-branch inventory, and subscription billing are future enhancements, not MVP requirements.

## 5. Functional requirements

- Users can register, log in, and log out securely.
- Each user can manage their own business inventory.
- Users can create, view, update, search, filter, and archive products.
- Products can be organized into categories and associated with suppliers.
- Purchase records increase product stock.
- Sales records decrease product stock.
- Stock cannot become negative.
- Every stock change creates a dated movement record.
- Users can configure a minimum stock threshold.
- The system identifies low-stock and out-of-stock products.
- The system identifies products approaching or past their expiry date when an expiry date is supplied.
- Dashboard and reports use persisted application data.

## 6. Non-functional requirements

- **Security:** Hash passwords, protect private routes, validate input, and keep secrets in environment variables.
- **Authorization:** A business user must only access records belonging to their business.
- **Reliability:** Use database transactions for purchase, sale, and stock updates.
- **Usability:** Keep common inventory tasks clear and easy to complete.
- **Performance:** Use indexes for frequently searched and related fields.
- **Maintainability:** Separate frontend, backend, routes, controllers, and database concerns.
- **Responsive design:** Support desktop, tablet, and mobile layouts.
- **Data integrity:** Use foreign keys, constraints, and consistent stock movement records.

## 7. Proposed technology stack

- Frontend: React, JavaScript, CSS, React Router, Axios
- Backend: Node.js, Express.js
- Database: MySQL
- Charts: Chart.js or Recharts
- Authentication: JWT and bcrypt
- Testing: Postman and manual browser testing
- Version control: Git and GitHub

## 8. Initial application pages

1. Login
2. Registration
3. Dashboard
4. Products
5. Categories
6. Stock In / Stock Out
7. Suppliers
8. Purchases
9. Sales
10. Alerts
11. Reports and Analytics
12. Expiry Management
13. Business Settings

## 9. Initial data model

Planned tables:

- users
- businesses
- categories
- suppliers
- products
- purchases
- purchase_items
- sales
- sale_items
- stock_movements
- notifications

Detailed columns, keys, constraints, and relationships will be documented before database implementation.

## 10. Development phases

- [ ] Phase 1: Requirements, repository setup, and environment checks
- [ ] Phase 2: UI/UX design and frontend foundation
- [ ] Phase 3: Database schema and MySQL setup
- [ ] Phase 4: Backend foundation and authentication
- [ ] Phase 5: Product and category management
- [ ] Phase 6: Suppliers and purchase management
- [ ] Phase 7: Sales and stock movement
- [ ] Phase 8: Low-stock and expiry alerts
- [ ] Phase 9: Dashboard and analytics
- [ ] Phase 10: Smart restocking and demand estimation
- [ ] Phase 11: Testing, security, and bug fixes
- [ ] Phase 12: Deployment
- [ ] Phase 13: Entrepreneurship business plan
- [ ] Phase 14: College report and presentation
- [ ] Phase 15: Final demo and viva preparation

## 11. Business model assumptions

StockWise is proposed as a subscription-based SaaS product. Initial pricing hypotheses for validation:

- Free: ₹0/month
- Basic: ₹299/month
- Professional: ₹699/month
- Enterprise: Custom quote

These are planning assumptions, not validated market prices. Customer interviews and competitor research are required before finalizing pricing.

## 12. Scope and integrity

This repository will distinguish implemented features from planned features. No feature should be described as working until it has been implemented and tested. No real customer, market-size, or financial claims should be invented.
