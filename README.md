# VELO DINE · Restaurant POS

A restaurant point-of-sale system for taking orders, coordinating kitchen service and managing the dining floor. The React terminal and Laravel API share the same order records, so a table transfer, kitchen update or payment can be traced back to an order.

**React 19 · TypeScript · Vite · Tailwind CSS · Laravel 12 · Sanctum**

## From counter to kitchen

| Area | Workflow |
| --- | --- |
| [POS terminal](frontend/src/pages/POSTerminal/POSTerminal.tsx) | Build dine-in and takeaway orders, select a payment method and print receipts. |
| [Floor plan](frontend/src/pages/FloorPlan/FloorPlan.tsx) | Manage floors and tables, transfer an order, merge tables or split a bill. |
| [Kitchen display](frontend/src/pages/KitchenDisplay/KitchenDisplay.tsx) | Review incoming tickets, update preparation status and revisit completed orders. |
| [Menu](frontend/src/pages/MenuManagement/MenuManagement.tsx) | Organize products into categories and manage menu items. |
| [Inventory](frontend/src/pages/Inventory/Inventory.tsx) | Track stock movements, review supplier history and issue ingredients to the kitchen. |
| [Staff access](frontend/src/pages/RolePermissions/RolePermissionMatrix.tsx) | Manage users, roles and individual permissions for operational screens. |
| [Reports](frontend/src/pages/Reports/Reports.tsx) | Filter paid orders by date to review sales for a service period. |

## Repository layout

- [frontend/](frontend/) contains the React client, reusable components and [application screens](frontend/src/pages/).
- [backend/](backend/) contains the Laravel API, [routes](backend/routes/api.php), [controllers](backend/app/Http/Controllers/) and [database migrations](backend/database/migrations/).

## Local development

Use Node.js 22.12 or later, npm, PHP 8.2 or later with the appropriate database driver, and Composer. Start each terminal in the repository root. Use a fresh, isolated development database.

### 1. Prepare the API

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Set the database connection in `backend/.env`. The example uses SQLite. If using SQLite, create an empty `backend/database/database.sqlite` file before migrating.

> **Database setup**
>
> The supplied migrations do not reproduce the complete working schema. For example, the stock and user permission migrations create only IDs and timestamps, and a staff table migration is missing. The product seeder also refers to the earlier category field. Reconcile these differences with the intended schema before relying on staff, inventory or permission workflows. Avoid running the full demo seeder against a live database.

```bash
php artisan migrate
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

The [API health endpoint](http://127.0.0.1:8000/up) checks that Laravel starts. Access to individual modules depends on the authenticated user's permissions.

### 2. Start the terminal

```bash
cd frontend
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The client expects the API on port 8000. Run `npm run lint` for TypeScript checks or `npm run build` to generate the frontend bundle.

## Data and configuration

The repository includes dependency lockfiles and example environment files. Local credentials, databases, employee documents, uploaded media, caches and logs are excluded. Keep demo accounts confined to local development and use separate credentials for any deployment.
