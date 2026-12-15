# PayAssured — Smart IT Asset & Subscription Management System

<p align="center">
  <strong>A centralized platform for managing IT assets, employee assignments, SaaS subscriptions, and recurring technology expenditure.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL">
  <img src="https://img.shields.io/badge/Styling-Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
</p>

---

## 1. Overview

**PayAssured** is a full-stack IT Asset and Subscription Management System designed to help organizations maintain visibility and control over their technology resources.

Organizations often manage employee devices, software licenses, SaaS subscriptions, recurring expenses, and renewal dates across multiple spreadsheets and disconnected tools.

PayAssured brings these operations together in one centralized application.

The platform provides a unified interface to manage employees, track IT assets, monitor software subscriptions, and view technology-related expenditure through a centralized dashboard.

The application uses a **React frontend, FastAPI backend, and PostgreSQL database**, with REST APIs connecting the different components.

LIVE AT : https://payassured-managment-system-1.onrender.com

---

## 2. Key Features

### Dashboard

- Centralized overview of IT assets and subscriptions.
- Summary of important operational metrics.
- Visibility into technology expenditure.
- Monitoring of upcoming subscription renewals.
- Database-driven dashboard information.

### Employee Management

- Create and manage employee records.
- View employee information.
- Track employee details associated with assigned IT assets.

### IT Asset Management

- Create and manage IT asset records.
- View asset details and current status.
- Assign assets to employees.
- Unassign assets when they are no longer required.
- Track asset-related information, including purchase and warranty details.

### SaaS Subscription Management

- Create and manage software subscriptions.
- View subscription details.
- Track subscription costs and billing cycles.
- Monitor upcoming renewal dates.
- Renew existing subscriptions.

### Database Management

- Relational PostgreSQL database.
- Primary key and foreign key constraints.
- Data integrity through database constraints.
- Structured SQL schema and seed files.

---

## 3. Technology Stack

| Layer             | Technology         |
| ----------------- | ------------------ |
| Frontend          | React              |
| Build Tool        | Vite               |
| Styling           | Tailwind CSS       |
| Backend           | Python, FastAPI    |
| ORM               | SQLAlchemy         |
| Data Validation   | Pydantic           |
| Database          | PostgreSQL         |
| API Communication | REST               |
| API Documentation | FastAPI Swagger UI |
| Version Control   | Git and GitHub     |

---

## 4. Application Architecture

The application follows a three-layer architecture.

```text
                 ┌──────────────────────────┐
                 │       React Frontend     │
                 │                          │
                 │  Dashboard               │
                 │  Employees               │
                 │  IT Assets               │
                 │  Subscriptions           │
                 └────────────┬─────────────┘
                              │
                              │ REST API
                              ▼
                 ┌──────────────────────────┐
                 │      FastAPI Backend    │
                 │                          │
                 │  API Routes              │
                 │  Business Logic          │
                 │  Request Validation      │
                 │  Database Operations     │
                 └────────────┬─────────────┘
                              │
                              │ SQLAlchemy
                              ▼
                 ┌──────────────────────────┐
                 │       PostgreSQL         │
                 │                          │
                 │  Employees               │
                 │  IT Assets               │
                 │  Subscriptions           │
                 └──────────────────────────┘
```

The frontend communicates with the backend through REST endpoints. FastAPI processes requests, performs validation and database operations, and returns structured responses to the frontend.

PostgreSQL provides persistent relational storage for the application.

---

## 5. Project Structure

The project is organized into separate frontend, backend, database, and screenshot directories.

```text
PayAssured_managment_system/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── routes/
│   │   └── ...
│   │
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── db/
│   ├── schema.sql
│   └── seed.sql
│
├── screenshots/
│   ├── 01_dashboard.png
│   ├── 02_assets.png
│   ├── 03_asset_detail.png
│   ├── 04_subscriptions.png
│   ├── 05_employees.png
│   └── 06_subscription_detail.png
│
├── README.md
└── .gitignore
```

_Note: The structure above illustrates the intended organization. Adjust individual folder and file names if your implementation uses a different structure._

---

## 6. Getting Started

Follow these instructions to run PayAssured locally.

### Prerequisites

Make sure the following tools are installed:

- Python 3.10 or later
- Node.js and npm
- PostgreSQL
- Git

### Step 1: Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

Navigate into the project directory:

```bash
cd PayAssured_managment_system
```

### Step 2: Set Up the PostgreSQL Database

Open PostgreSQL and create a database:

```sql
CREATE DATABASE payassured_it;
```

Run the database schema:

```bash
psql -U postgres -h localhost -p 5432 -d payassured_it -f db/schema.sql
```

Load the sample data:

```bash
psql -U postgres -h localhost -p 5432 -d payassured_it -f db/seed.sql
```

Replace the database name or PostgreSQL username if your local configuration differs.

### Step 3: Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install the required dependencies:

```bash
python -m pip install -r requirements.txt
```

Configure your database connection using the environment variables expected by the application.

Create your local `.env` file using `.env.example` as a reference, and enter your PostgreSQL connection details.

**Never commit your actual `.env` file or database credentials to GitHub.**

### Step 4: Start the Backend

From the backend directory, run:

```bash
uvicorn app.main:app --reload
```

The backend should now be accessible at:

```text
http://127.0.0.1:8000
```

FastAPI interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### Step 5: Set Up the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal. Open that URL in your browser.

---

## 7. API Overview

The backend exposes REST APIs for managing employees, IT assets, subscriptions, and dashboard information.

### Employees

| Method | Endpoint          | Description                 |
| ------ | ----------------- | --------------------------- |
| POST   | `/employees`      | Create an employee          |
| GET    | `/employees`      | Retrieve employees          |
| GET    | `/employees/{id}` | Retrieve an employee by ID  |
| PATCH  | `/employees/{id}` | Update employee information |

### IT Assets

| Method | Endpoint                | Description              |
| ------ | ----------------------- | ------------------------ |
| POST   | `/assets`               | Create an IT asset       |
| GET    | `/assets`               | Retrieve IT assets       |
| GET    | `/assets/{id}`          | Retrieve an asset by ID  |
| PATCH  | `/assets/{id}`          | Update asset information |
| POST   | `/assets/{id}/assign`   | Assign an asset          |
| POST   | `/assets/{id}/unassign` | Unassign an asset        |

### Subscriptions

| Method | Endpoint                    | Description                     |
| ------ | --------------------------- | ------------------------------- |
| POST   | `/subscriptions`            | Create a subscription           |
| GET    | `/subscriptions`            | Retrieve subscriptions          |
| GET    | `/subscriptions/{id}`       | Retrieve a subscription by ID   |
| PATCH  | `/subscriptions/{id}`       | Update subscription information |
| POST   | `/subscriptions/{id}/renew` | Renew a subscription            |

### Dashboard

| Method | Endpoint                       | Description                  |
| ------ | ------------------------------ | ---------------------------- |
| GET    | `/dashboard/summary`           | Retrieve dashboard summary   |
| GET    | `/dashboard/expenses`          | Retrieve expense information |
| GET    | `/dashboard/upcoming-renewals` | Retrieve upcoming renewals   |

_The endpoint names above describe the intended API structure. Refer to `/docs` for the exact routes and request/response schemas implemented in the application._

---

## 8. Database Design

PostgreSQL is used as the primary relational database.

The database is designed around three major entities:

* **Employees:** Stores employee information (ID, name, email, department, role, and status).
* **IT Assets:** Stores hardware and other technology asset information, including category, purchase details, warranty dates, status, and employee assignment details.
* **Subscriptions:** Stores software and cloud subscription information, including provider, category, billing cycle, cost, license counts, status, and renewal dates.

Relational constraints and indexes help maintain consistency and query performance across records.

The database setup is separated into two SQL files:

| File | Purpose |
| :--- | :--- |
| `db/schema.sql` | Creates database tables, relational constraints, and indexes |
| `db/seed.sql` | Inserts fictional sample records for testing and demonstration |

### Seed Data Overview

All sample records in `db/seed.sql` are **fictional data generated by Gemini** for testing, demonstration, and evaluation purposes. None of the entries represent real individuals, company assets, or active corporate subscriptions.

| Entity / Table | Entries | Details |
| :--- | :---: | :--- |
| **Employees** | 6 | Fictional staff profiles across departments (e.g., Engineering, Operations, Finance) used to demonstrate asset ownership and assignment workflows. |
| **IT Assets** | 10 | Fictional hardware inventory (laptops, monitors, mobile devices, networking gear, and accessories) covering `Assigned`, `Available`, and `Under Maintenance` states, with purchase prices (INR) and upcoming warranty expiries. |
| **Subscriptions** | 8 | Fictional SaaS and cloud services (productivity suites, cloud hosting, developer tools, CRM, and security software) across `Monthly`, `Quarterly`, and `Yearly` billing cycles, including active/expired statuses, seat utilization, and upcoming renewals. |
| **Total** | **24** | Complete relational dataset seeded automatically via `db/seed.sql`. |

## 9. Business Logic

The application is designed around common IT operations.

### Asset Assignment

An IT asset can be assigned to an employee. The assignment operation updates the relevant asset information so that its current allocation can be tracked.

Unassigning an asset makes it available for future allocation.

### Subscription Renewal

Subscriptions contain billing and renewal information. Renewal operations update the relevant subscription details so that upcoming renewals and recurring expenses can be monitored.

### Dashboard Information

The dashboard retrieves information from the backend rather than relying on static frontend values.

This allows the dashboard to reflect the current state of employees, assets, subscriptions, and expenses stored in the database.

---

## 10. Application Screenshots

### Dashboard

The centralized dashboard provides an overview of the organization's IT resources and subscription information.

![PayAssured Dashboard](screenshots/01_dashboard.png)

### IT Asset Management

View and manage the organization's IT assets.

![IT Asset Management](screenshots/02_assets.png)

### Asset Details

View individual asset information and its assignment details.

![Asset Details](screenshots/03_asset_detail.png)

### Subscription Management

Monitor and manage software subscriptions.

![Subscription Management](screenshots/04_subscriptions.png)

### Employee Management

View and manage employee records.

![Employee Management](screenshots/05_employees.png)

### Subscription Details

View detailed information about an individual software subscription.

![Subscription Details](screenshots/06_subscription_detail.png)

---

## 11. Future Improvements

Potential improvements to the platform include:

- Role-based access control for administrators and employees.
- Automated subscription renewal notifications.
- Asset assignment and subscription renewal history.
- CSV and Excel reporting.
- Asset lifecycle and warranty monitoring.
- Advanced expense analytics and budget tracking.
- Automated testing and CI/CD integration.

---

## 12. Author

**PayAssured — Smart IT Asset & Subscription Management System**

Developed as a full-stack application using React, FastAPI, and PostgreSQL.

---

<p align="center">
  <strong>PayAssured</strong><br>
  Simplifying IT Asset and Subscription Management.
</p>
