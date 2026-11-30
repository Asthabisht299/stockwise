# StockWise Backend

Express REST API with MySQL persistence for suppliers and products.

## Requirements
- Node.js 18 or later
- MySQL 8 (or compatible MySQL server)

## Local setup (PowerShell)
From the repository root:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Open `backend/.env` and enter your local MySQL username and password.

Create the database and tables by running `database/schema.sql` in MySQL Workbench. Optional: run `database/seed.sql` after the schema to insert demo records.

Start the API:

```powershell
npm run dev
```

The API listens at `http://localhost:5000`.

## Routes
| Method | Route | Purpose |
|---|---|---|
| GET | /api/health | API and database health |
| GET, POST | /api/suppliers | List or create suppliers |
| GET, PUT, DELETE | /api/suppliers/:id | Read, update or delete a supplier |
| GET, POST | /api/products | List or create products |
| PUT, DELETE | /api/products/:id | Update or delete a product |
| PATCH | /api/products/:id/stock | Adjust product quantity |

Products can reference a supplier through `supplier_id`. Deleting a supplier sets linked products' supplier reference to NULL; it does not delete the products.

## Environment
See `.env.example`. Never commit your real `.env` file.
