# StockWise

**Manage Smarter. Stock Better. Grow Faster.**

StockWise is a proposed smart inventory management platform for small and medium-sized businesses. It is being developed as an individual B.Tech CSE entrepreneurship project.

## Project status

**Current phase:** Phase 1 — Project planning and setup  
**Implementation status:** Planning documentation started; application code has not yet been added.

## Planned technology stack

- **Frontend:** React, JavaScript, CSS, React Router, Axios
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Charts:** Chart.js or Recharts
- **Authentication:** JWT and bcrypt
- **Version control:** Git and GitHub

## Planned MVP features

- Secure user registration and login
- Business profile
- Product and category management
- Supplier management
- Purchase and sales recording
- Automatic stock updates
- Stock movement history
- Low-stock alerts
- Expiry tracking
- Dashboard and basic reports

Advanced demand forecasting and barcode scanning are planned enhancements and are not yet implemented.

## Repository structure

```text
stockwise/
├── docs/
│   └── PROJECT_BLUEPRINT.md
├── .gitignore
└── README.md
```

The frontend and backend directories will be added after the environment and architecture are finalized.

## Project documentation

- [Project Blueprint](docs/PROJECT_BLUEPRINT.md)

## Local development

Setup instructions will be added after the initial frontend and backend scaffolding is created. Do not add real credentials or `.env` files to Git.

## Important

This repository tracks the actual implementation status. A feature will only be marked complete after it has been implemented and tested.


## Local development

### Frontend
```powershell
cd frontend
npm install
npm run dev
```

### Backend and MySQL
See [backend setup instructions](backend/README.md). Create the database using [database/schema.sql](database/schema.sql). Optional sample records are in [database/seed.sql](database/seed.sql).

The frontend uses `VITE_API_URL` from `frontend/.env` when provided; otherwise it calls `http://localhost:5000/api`. Copy `frontend/.env.example` to `.env` only if you need to change that URL.

Current API-backed modules: Inventory and Suppliers. Dashboard sales charts and order activity still use demonstration data.
