# VELO DINE · Restaurant POS

A restaurant point-of-sale system for taking orders, coordinating kitchen service and managing the dining floor. The React terminal and Laravel API share the same order records, so a table transfer, kitchen update or payment can be traced back to an order.

**React 19 · TypeScript · Vite · Tailwind CSS · Laravel 12 · Sanctum · MySQL**

[Live demo](https://restaurant-pos-software-steel.vercel.app/) with sample data that stays in your browser tab. Sign in with `demo@velodine.com` / `demo123`.

## From counter to kitchen

| Area | Workflow |
| --- | --- |
| [POS terminal](frontend/src/pages/POSTerminal/POSTerminal.tsx) | Build dine-in and takeaway orders, select a payment method and print receipts. |
| [Floor plan](frontend/src/pages/FloorPlan/FloorPlan.tsx) | Manage floors and tables, transfer an order, merge tables, split a bill and see how long each table's order has been open. Works on phones, tablets and desktops. |
| [Kitchen display](frontend/src/pages/KitchenDisplay/KitchenDisplay.tsx) | Review incoming tickets, update preparation status and revisit completed orders. |
| [Menu](frontend/src/pages/MenuManagement/MenuManagement.tsx) | Organize products into categories and manage menu items. |
| [Inventory](frontend/src/pages/Inventory/Inventory.tsx) | Track stock movements and low-stock alerts, review supplier history and issue ingredients to the kitchen. |
| [Staff access](frontend/src/pages/RolePermissions/RolePermissionMatrix.tsx) | Manage users, roles and individual permissions for operational screens. |
| [Reports](frontend/src/pages/Reports/Reports.tsx) | Filter paid orders by date to review sales for a service period. |

## Repository layout

- [frontend/](frontend/) contains the React client, reusable components and [application screens](frontend/src/pages/).
- [backend/](backend/) contains the Laravel API, [routes](backend/routes/api.php), [controllers](backend/app/Http/Controllers/) and [database migrations](backend/database/migrations/).

## Local development

Use MySQL 8 or MariaDB 10.11 (the versions the migrations were tested on), PHP 8.2 or later with the `pdo_mysql` extension, Composer, Node.js 22.12 or later and npm. Start each terminal in the repository root.

### 1. Create a local MySQL database

Start the MySQL server. In the MySQL client or Workbench, run the following statement with an account that can create databases.

```sql
CREATE DATABASE restopos_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

Use a local MySQL account with permission to create and alter tables and read and write data in `restopos_db`. Keep the development database separate from production.

### 2. Configure the Laravel API

From a fresh clone, install the PHP dependencies and create a local environment file. If you already have a working `backend/.env`, keep it and its application key.

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

In `backend/.env`, replace the existing `DB_CONNECTION` value and uncomment the remaining database settings. Replace the username and password placeholders with your local MySQL credentials. Keep `.env` out of version control.

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=restopos_db
DB_USERNAME=your_mysql_user
DB_PASSWORD="your_mysql_password"
```

Clear cached configuration and verify that Laravel connects to MySQL and shows the `restopos_db` database before running migrations.

```bash
php artisan config:clear
php artisan db:show
```

### 3. Prepare the schema and start the API

Run the following commands from `backend/`. The migrations create the complete schema, and the seeders add permissions, an admin account, and sample products, tables and staff.

```bash
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

Sign in locally with `admin@restopos.com` / `admin123`. This account is for development only, so change the password or remove the account before any real use.

The [API health endpoint](http://127.0.0.1:8000/up) checks that Laravel starts. Access to individual modules depends on the authenticated user's permissions.

### 4. Start the POS frontend

```bash
cd frontend
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The client expects the API on port 8000. Run `npm run lint` for TypeScript checks or `npm run build` to generate the frontend bundle.

## Updating an existing installation

Back up the database first, then pull the new code and run the pending migrations. Existing rows are kept; the migrations only add tables and columns that are missing. Do not run the seeders on a database that holds real data.

```bash
mysqldump -u your_mysql_user -p restopos_db > restopos_backup.sql
git pull
cd backend
composer install
php artisan migrate
php artisan config:clear
cd ../frontend
npm ci
```

Restart the API and the frontend, then have each user sign out and sign in again.

## Data and configuration

The repository includes dependency lockfiles and example environment files. Local credentials, databases, employee documents, uploaded media, caches and logs are excluded. Keep demo accounts confined to local development and use separate credentials for any deployment.
