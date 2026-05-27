# Smart Inventory & Supply Chain Management System

An enterprise-level, production-grade **Role-Based Inventory & Supply Chain Management Platform** designed to solve complex logistics, stock optimization, real-time coordination, and automated reporting challenges. Developed as a high-fidelity, dual-stack system to provide end-to-end visibility across warehouses, vendors, and operational teams.

---

## 1. Project Overview

### Project Name
**Smart Inventory & Supply Chain Management System**

### Description
The **Smart Inventory & Supply Chain Management System** is a robust, secure, and modern enterprise dashboard that addresses critical real-world friction in global shipping, storage operations, and vendor partnerships. 

Built with scalability and granular access controls at its core, the platform provides automated workflows including high-frequency data synchronizations, dynamic alert handling, and supplier credential validations. 

By employing **Role-Based Access Control (RBAC)**, teams from entry-level staff to corporate executives can work securely in a shared workspace with strict endpoint compartmentalization.

---

## 2. Features

Our platform integrates cutting-edge modern software architectures to cover all facets of supply-chain transactions:

*   **Secure Authentication & Session Engines:** Statefull JWT handling combined with automated token verification and fallback error capturing.
*   **Granular Role-Based Access Control (RBAC):** Fully restricted UI tabs and matching backend middleware to protect data routes based on four distinct target personas.
*   **Comprehensive Interactive Dashboards:** Specialized views catering separately to Admins, Warehouse Managers, Suppliers, and Operations Staff.
*   **System Integrity Auditing:** Dedicated real-time "User Access Audit" logs reflecting all micro-interactions, clearance escalations, or database queries.
*   **Real-time Live Notifications:** Interactive alert components flagging critical low-stock hazard warnings or transit delays instantly.
*   **Dynamic Inventory Optimization & Management:** Add, update, query, filter, and purge SKU records across regional distributions.
*   **Comprehensive Shipping Ledger:** Live interactive shipment monitoring supporting instant simulated state updates and automated status advancements.
*   **Supplier Validation & Financial Audits:** Manage active commercial contracts, track vendor reliability rankings, and monitor invoice payment states.
*   **Actionable Visual Analytics:** Responsive Recharts-powered graphs analyzing category distribution, stock margins, and warehouse capacity loads.
*   **Redis Caching Engine (Backend):** High-speed read pre-caching for resource-intensive CSV downloads and heavy telemetry requests.
*   **High-Fidelity Duplex Communication via Socket.IO:** Instantly dispatch live state changes dynamically across currently active client-sessions.
*   **Postgres Relational DB & Prisma Integration:** Rock-solid database consistency schemas with complete transaction safety.
*   **Premium Adaptive Layouts:** A custom aesthetic paired using elegant display typography, precise margins, and tailored theme options.

---

## 3. Tech Stack

The application employs a curated modern web technologies stack designed for heavy load cycles and low-latency rendering:

### Frontend
*   **Next.js (App / Pages Router Core):** Component caching, server-side render capability, and modular route management.
*   **TypeScript:** Strictly typed components, interfaces, and shared entities ensuring zero compiling runtime mismatches.
*   **Tailwind CSS:** Consistent design spacing, beautiful colors, responsive grids, and flexible utility classes.
*   **ShadCN UI + Lucide React:** Accessibly designed, clean, highly-customizable interactive interface components.

### Backend
*   **Node.js & Express.js:** Fast, stateless REST API handling, structured routing, and customized cross-origin middleware.

### Database & ORM
*   **PostgreSQL:** Secure relantional enterprise data store enforcing foreign key integrity.
*   **Prisma ORM:** Modern type-safe database queries, clear schema files, and simplified relational migrations.

### Infrastructure & Operations
*   **Redis:** High-speed in-memory database utilized for API rate-limiting and query response caching.
*   **Socket.IO:** Real-time WebSockets engine enabling low-latency state synchronization.
*   **Docker:** Isolated, containerized configurations ensuring flawless standard "it works on my machine" deployment.
*   **JWT Client-Sessions:** Secure, stateless cross-origin authorization tokens.

---

## 4. Installation Process

Follow these step-by-step instructions to get a local development copy of the system fully running on your computer.

### Prerequisite Environment Checklist
Ensure you have the following installed locally on your system:
*   [Node.js](https://nodejs.org/) (Version 18.x or above recommended)
*   [PostgreSQL Database Server](https://www.postgresql.org/)
*   [Redis Server](https://redis.io/)
*   [Git](https://git-scm.com/)

### Step 1: Clone the Repository
Clonse the repository to your local directory using a terminal client:
```bash
git clone https://github.com/chayabs846/smart-inventory-system.git
cd smart-inventory-system
```

### Step 2: Install Backend Dependencies
Navigate to the backend microservice folder and install standard dependencies:
```bash
cd backend
npm install
```

### Step 3: Install Frontend Dependencies
Open a separate terminal window, access the frontend workspace, and run installer:
```bash
cd ../frontend
npm install
```

### Step 4: Setup PostgreSQL Databases
1. Connect to your active database cluster inside pgAdmin or command line.
2. Initialize a blank workspace database specifically targeting your app:
```sql
CREATE DATABASE smart_inventory_db;
```

### Step 5: Start & Run Background Services
Ensure both PostgreSQL and the local Redis servers are actively running in your environment:
```bash
# macOS Brew Launch commands example
brew services start postgresql
brew services start redis

# Linux systemctl commands example
sudo systemctl start postgresql
sudo systemctl start redis-server
```

### Step 6: Define Environment Variables
Configure target connection urls and security tokens according to the Environment Guides provided below (Section 5).

### Step 7: Push DB Migrations & Seeding
Perform relational schemas deployment and run the automated seed commands to inject default users:
```bash
cd ../backend
npx prisma db push
npx prisma migrate dev --name init
npx prisma generate
npm run seed
```

### Step 8: Start the Dev Servers

**To Run Backend Service:**
```bash
cd backend
npm run dev
```

**To Run Frontend Service:**
```bash
cd ../frontend
npm run dev
```

Your system is now fully live! Visit `http://localhost:3000` inside your browser of choice to begin interacting.

---

## 5. Environment Variables

Create explicit `.env` files within both root service directories to manage sensitive keys and network routing maps:

### Backend Configuration File (`backend/.env`)
```env
# Network Configuration
PORT=5000
SOCKET_PORT=5050

# Relational Database Access Url
DATABASE_URL="postgresql://postgres:MySecurePassword123@localhost:5432/smart_inventory_db?schema=public"

# Session Integrity Tokens
JWT_SECRET="NEXUS_CORE_CRYPTO_HASH_2026_ENTERPRISE_KEY_SECURE"

# Redis In-Memory URL Link
REDIS_URL="redis://127.0.0.1:6379"

# Node Environment Mode
NODE_ENV="development"
```

### Frontend Configuration File (`frontend/.env`)
```env
# Main Routing Proxy endpoint targeting the Express backend
NEXT_PUBLIC_API_URL="http://localhost:5000"

# Main WebSocket connection endpoint
NEXT_PUBLIC_SOCKET_URL="http://localhost:5050"
```

---

## 6. Database Setup

Using Prisma ORM ensures the relational structure matches our database models in code exactly. Follow these procedures to initialize your schema representation:

```
+--------------------------------------------------------------+
|                        PRISMA SCHEMA                         |
|                                                              |
|   +----------------+    1           *   +----------------+   |
|   |      User      | <----------------- |   ActivityLog  |   |
|   +----------------+                    +----------------+   |
|           | 1                                                |
|           |                                                  |
|           | *                                                |
|   +----------------+    1           *   +----------------+   |
|   |    Shipment    | <----------------- |    Product     |   |
|   +----------------+                    +----------------+   |
|                                                  | *         |
|                                                  |           |
|                                                  | 1         |
|                                         +----------------+   |
|                                         |    Supplier    |   |
|                                         +----------------+   |
+--------------------------------------------------------------+
```

### Schema Optimization Commands
1.  **Draft Migration Script:** Scans local database status and outputs appropriate modifications.
    ```bash
    npx prisma migrate dev --name init
    ```
2.  **Generate Dynamic JS/TS Client:** Compiles typesafe queries based on standard relationships defined inside `/prisma/schema.prisma`.
    ```bash
    npx prisma generate
    ```
3.  **Seed Default Enterprise Environment:** Automatically populates critical profiles, sample active products, shipments, suppliers, and alerts to make testing straightforward.
    ```bash
    npm run seed
    ```

---

## 7. Default Demo Sessions

The application contains active pre-configured corporate accounts to support instant cross-role evaluations:

| Corporate Role | Default Login Email | Access Password | Initial Security Clearance |
| :--- | :--- | :--- | :--- |
| **Corporate Administrator** | `admin@inventory.com` | `Admin@123` | Clearance Tier 1 (Full System) |
| **Warehouse Manager** | `manager@inventory.com` | `Manager@123` | Clearance Tier 2 (OPS Only) |
| **Material/OEM Supplier** | `supplier@inventory.com` | `Supplier@123` | Clearance Tier 3 (External Only) |
| **Operational Staff** | `staff@inventory.com` | `Staff@123` | Clearance Tier 4 (Basic Intake Only) |

---

## 8. Role Access Levels (RBAC Framework)

```
                            +-------------------------+
                            |     CORPORATE ADMIN     |
                            |   - Tier 1 Super User   |
                            |   - Full System CRUD    |
                            |   - Change User Roles   |
                            +-------------------------+
                                         |
         +-------------------------------+-------------------------------+
         |                                                               |
+-------------------------+                                     +-------------------------+
|    WAREHOUSE MANAGER    |                                     |    MATERIAL SUPPLIER    |
|   - Storage Control     |                                     |  - Manage Inventory DB  |
|   - Cargo Operations    |                                     |  - OEM Supply Invoices  |
|   - Shipments Ledger    |                                     |  - Supplier Forms Only  |
+-------------------------+                                     +-------------------------+
         |
+-------------------------+
|    OPERATIONAL STAFF    |
|   - Inventory Reading   |
|   - Intake Scan Utility |
|   - Basic Stock Updates |
+-------------------------+
```

Our system strictly enforces permission-levels to verify that data modification screens are invisible to unauthorized personas:

### 1. Corporate Administrator (Admin Profile)
*   **Clearance Boundary:** Universal Platform Authority.
*   **Unique UI Controls:** 
    *   Exclusively views the "System Audit Logs" tracking other users.
    *   Exclusively views the "System Blueprint" mapping network routing graphs.
    *   Can update any user's role on the fly.
    *   Authorize hard-purging of SKU records and corporate alert database overrides.

### 2. Warehouse Manager
*   **Clearance Boundary:** Local Warehousing & Logistics Management.
*   **Unique UI Controls:**
    *   Full modification and creation authority inside "Shipments Tracker".
    *   Manage SKU inventory counts and regional tracking systems.
    *   Resolve low-stock flags and transit alert conditions.
    *   *Hidden:* Completely blocked from editing database user permission profiles.

### 3. Material/OEM Supplier (Supplier Profile)
*   **Clearance Boundary:** Supply-Line Fulfilment & Invoice Administration.
*   **Unique UI Controls:**
    *   Confirm contract receipt, dispatch state alerts, and flag logistics payments.
    *   Review upcoming requests from regional managers.
    *   *Hidden:* Blocked from general corporate auditing, deleting products, or modifying shipment details in other regions.

### 4. Operational Staff (Staff Profile)
*   **Clearance Boundary:** Floor stock counts and manual scanner intakes.
*   **Unique UI Controls:**
    *   Add stock quantities using the integrated high-speed Quick Scanner simulation card.
    *   View basic storage levels to ensure shelf capacity accuracy.
    *   *Hidden:* Blocked from deleting products, changing supplier payment details, or updating global settings.

---

## 9. Folder Structure

We organize folders based on the Model-View-Controller design pattern, keeping layers clean and isolated:

```
smart-inventory-system/
├── backend/
│   ├── src/
│   │   ├── controllers/         # Handles incoming HTTP request flows
│   │   │   ├── auth.controller.ts
│   │   │   ├── inventory.controller.ts
│   │   │   └── shipment.controller.ts
│   │   ├── middleware/          # JWT authorization and RBAC verification
│   │   │   ├── checkJwt.ts
│   │   │   └── verifyRoles.ts
│   │   ├── routes/              # Core API mount mappings
│   │   │   ├── auth.routes.ts
│   │   │   ├── inventory.routes.ts
│   │   │   └── db.routes.ts
│   │   ├── services/            # Reusable business logic layers
│   │   │   ├── redis.service.ts
│   │   │   └── socket.service.ts
│   │   └── server.ts            # Bootstraps Express routing
│   ├── prisma/
│   │   ├── schema.prisma        # Relational models and SQL config
│   │   └── seed.ts              # Seeding script for default users
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/          # Modular and reusable interface blocks
│   │   │   ├── DashboardView.tsx
│   │   │   ├── InventoryView.tsx
│   │   │   ├── ShipmentView.tsx
│   │   │   ├── SupplierView.tsx
│   │   │   ├── Navbar.tsx
│   │   │   └── SecurityBreachOverlay.tsx
│   │   ├── hooks/               # Custom state synchronization files
│   │   │   └── useSocket.ts
│   │   ├── lib/
│   │   │   └── api.ts           # Global fetch wrapper with automatic JWT inject
│   │   ├── utils/
│   │   │   └── helpers.ts
│   │   ├── App.tsx              # Main state machine and tab controllers
│   │   └── index.css            # Tailwind typography declarations
│   ├── package.json
│   └── vite.config.ts
├── Dockerfile
├── README.md
└── docker-compose.yml
```

---

## 10. API Specification Reference Documentation

Our REST APIs communicate using standard payload standards, requiring JSON-formatted elements for write-operations:

### 1. Authentication Lifecycle

#### **POST** `/api/auth/login`
Authenticates user sessions and returns access keys.
*   **Request Body Example:**
    ```json
    {
      "email": "admin@inventory.com",
      "password": "Admin@123"
    }
    ```
*   **Success Response Example (Status `200 OK`):**
    ```json
    {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": "usr-admin-01",
        "name": "Sarah Jenkins",
        "email": "admin@inventory.com",
        "role": "admin"
      }
    }
    ```

---

### 2. Inventory Records Management

#### **GET** `/api/inventory`
Retrieves matching SKU stock collections based on optional search and warehouse location queries.
*   **API Authorization Required:** Bearer JWT Token.
*   **Response Example (Status `200 OK`):**
    ```json
    [
      {
        "id": "prod-east-01",
        "sku": "SKU-H100-AI",
        "name": "Tensor Cores H100 GPU",
        "quantity": 1420,
        "minThreshold": 100,
        "price": 28500.00,
        "warehouseId": "warehouse-east",
        "category": "Processors"
      }
    ]
    ```

#### **POST** `/api/inventory`
Adds a brand new SKU into the target database.
*   **API Authorization Required:** Admin, CRM Manager, or Warehouse Manager (`verifyRoles(["admin", "warehouse_manager"])`).
*   **Request Body Example:**
    ```json
    {
      "sku": "SKU-B200-AI",
      "name": "Blackwell Compute Node",
      "quantity": 40,
      "minThreshold": 10,
      "price": 64000.00,
      "category": "Processors",
      "warehouseId": "warehouse-east",
      "supplierId": "sup-apex"
    }
    ```

---

### 3. Shipments Ledger

#### **PUT** `/api/shipments/:id`
Updates the fulfillment and transit state for a specific logistics record.
*   **API Authorization Required:** Admin or Warehouse Manager.
*   **Request Body Example:**
    ```json
    {
      "status": "In Transit"
    }
    ```
*   **Standard Error Block Example (Status `403 Forbidden` - Insufficient Clearance):**
    ```json
    {
      "error": "Access Denied: Claims Level Insufficient",
      "requiredClearance": ["admin", "warehouse_manager"],
      "currentClearance": "staff",
      "requestedEndpoint": "/api/shipments/ship-sh-002",
      "requestedMethod": "PUT"
    }
    ```

---

## 11. Custom Security Implementations

Our system is engineered to secure commercial operations against code injections, data leaks, and horizontal privilege escalation:

*   **JSON Web Token Encryption & Verification:** Incoming client queries must provide a valid `Authorization: Bearer <JWT>` header. The underlying server parses claims securely to resolve matching profiles.
*   **Strict Middleware Interceptors:**
    ```ts
    // Sample backend validation checks safeguarding routes
    export const verifyRoles = (...allowedRoles: string[]) => {
      return (req: any, res: any, next: any) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
          return res.status(403).json({
            error: "Access Denied: Claims Level Insufficient",
            requiredClearance: allowedRoles,
            currentClearance: req.user ? req.user.role : "unauthorized"
          });
        }
        next();
      };
    };
    ```
*   **Hashed Credential Standards:** Default database records run passwords encrypted through standard multiple-computation bcrypt engines preventing credential disclosure attacks.
*   **Client CORS Restrictions & Helmet Policies:** Secures connections using customized frame filters and Content Security Policies, blocking clickjacking attacks and untrusted external scripting payloads.
*   **Intelligent UI Interceptors (`apiFetch`):**
    A centralized fetch wrapper in the frontend automatically references local session keys, inspects responses, and triggers custom security modal breaches if a user tries to access server features beyond their role's clearance level.

---

## 12. Real-Time Operations Features

To maintain strict inventory accuracy and prevent duplicate stock assignments, the platform implements live updates through WebSockets:

*   **Live Stock Synchronization:** If operational staff modify an item's count on the warehouse floor, the change is instant and updates in real-time across connected admin and manager dashboard screens.
*   **Dynamic Alarm Desks:** Hazard notices and low-stock alerts update instantly without requiring page refreshes, keeping managers informed of supply needs.
*   **Simulated Shipping Updates:** Allows teams to model transit milestones in real-time, displaying live changes on shipment lists instantly.

---

## 13. Deployment Guide

Follow this guide to host the platform on production clouds:

### 1. Frontend: Deploying to Vercel
1. Install [Vercel CLI](https://vercel.com/cli) on your development machine.
2. Link your repository from the Vercel Dashboard workspace.
3. Add the key `NEXT_PUBLIC_API_URL` under Settings -> Environment Variables.
4. Deploy the frontend repository dynamically with automatic rebuilds on every push.

### 2. Backend: Deploying to Railway or Render
1. Create a running Express Node Project container in [Railway](https://railway.app/).
2. Mount variables including `DATABASE_URL`, `JWT_SECRET`, and `REDIS_URL`.
3. Provide the startup build commands:
   ```bash
   npm run build && npm run start
   ```

### 3. Databases and Cache Provisioning
*   **Storage Cloud:** Use Amazon RDS, Neon DB, or Timescale for a robust PostgreSQL experience.
*   **Performance Cache:** Spin up a hosted cluster on [Aiven Redis](https://aiven.io/) or [Upstash Redis](https://upstash.com/) for high-concurrency access.

---

## 14. Upcoming Feature Roadmap

We plan to continuously evolve the platform with features to meet enterprise needs:

*   **AI-Powered Demand Calculations:** Historical trends analysis to forecast stock requirements for next-quarter logistics.
*   **Connected Warehouse Sensors:** IoT sensors to track real-time container coordinates, humidity levels, and cargo conditions during transit.
*   **Blockchain-Backed Freight Ledgers:** Cryptographic logging of hand-offs across logistics partners to prevent shipping disputes.
*   **Native Cross-Platform Mobile Applications:** Dedicated iOS & Android warehouse companion apps supporting physical barcode scans via camera feeds.
*   **Conversational Voice Assistants:** AI voice system enabling operators to run inventory audits hands-free.

---

## 15. System Previews & Interface Gallery

### 1. Login Page Mockup
```
+-------------------------------------------------------------+
|                                                             |
|                    Smart Inventory Login                    |
|                                                             |
|        [ Email Address:  e.g., admin@inventory.com     ]     |
|        [ Password     :  •••••••••••••••••             ]     |
|                                                             |
|                    [    AUTHENTICATE    ]                   |
+-------------------------------------------------------------+
```

### 2. Admin Command Center Overview
```
+-------------------------------------------------------------+
| LOGO | Smart Inventory Dashboard  (Role: Corporate Admin)   |
+-------------------------------------------------------------+
| Stats: [Products: 1420] [Critical Alerts: 2] [Shipments: 8]  |
|                                                             |
|  +--------------------+   +------------------------------+  |
|  |   Category Share   |   |   Audited Security Logs      |  |
|  |     [Recharts]     |   |   [Admin Clearance Approved] |  |
|  +--------------------+   +------------------------------+  |
+-------------------------------------------------------------+
```

### 3. Warehouse Management Portal
```
+-------------------------------------------------------------+
| TAB: SHIPMENT ROUTING LEDGER (Clearance level approved)      |
+-------------------------------------------------------------+
| Shipment #102: New York Hub -> Boston Cargo Desk            |
| Status: [  In Transit  ]                                    |
| [ Update Routing Progress ]       [ Report Inclement delay ] |
+-------------------------------------------------------------+
```

---

## 16. License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 17. Author & Credits

*   **Author:** Chaya BS
*   **Academic Work:** MCA Final Year Project
*   **Target Scope:** High-Scale Enterprise Resource Planning Platform (ERP)

Developed with focus on visual polished execution and clean technical designs. Thank you for evaluating the platform!
