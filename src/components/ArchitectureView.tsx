/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Database, FolderTree, Code, HelpCircle, Copy, CheckCircle, ChevronRight, Server, Shield } from "lucide-react";

export default function ArchitectureView() {
  const [activeSubTab, setActiveSubTab] = useState<"schema" | "prisma" | "folder" | "deploy">("schema");
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const postgresSchema = `-- Enterprise SmartNexus PostgreSQL Database Schema
-- Standard SQL Setup with complete RBAC models

-- 1. Enable secure uuid extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Roles table
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) UNIQUE NOT NULL,
    description VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create Permissions table
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Create Role-Permissions relationship map (Many to Many)
CREATE TABLE role_permissions (
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- 5. Create Users table (references role)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role_id UUID NOT NULL REFERENCES roles(id),
    warehouse_id VARCHAR(50) NULL,
    supplier_id VARCHAR(50) NULL,
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Warehouses Table
CREATE TABLE warehouses (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    location VARCHAR(150) NOT NULL,
    capacity INT NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Suppliers Table
CREATE TABLE suppliers (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    contact VARCHAR(50) NOT NULL,
    address VARCHAR(255) NOT NULL,
    rating DECIMAL(2,1) DEFAULT 4.0,
    performance_score INT DEFAULT 100,
    payment_status VARCHAR(20) DEFAULT 'paid', -- paid, pending, overdue
    category VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Products List
CREATE TABLE products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    sku VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(100) NOT NULL,
    quantity INT DEFAULT 0,
    cost_price DECIMAL(10,2) NOT NULL,
    selling_price DECIMAL(10,2) NOT NULL,
    supplier_id VARCHAR(50) REFERENCES suppliers(id) ON DELETE SET NULL,
    reorder_level INT NOT NULL,
    warehouse_id VARCHAR(50) REFERENCES warehouses(id) ON DELETE CASCADE,
    expiry_date VARCHAR(50) NULL,
    batch_number VARCHAR(50) NULL,
    image_url VARCHAR(255) NULL,
    row_position VARCHAR(100) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Inbound & Outbound Cargo Shipments Tracker
CREATE TABLE shipments (
    id VARCHAR(50) PRIMARY KEY,
    tracking_number VARCHAR(100) UNIQUE NOT NULL,
    sku VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    warehouse_id VARCHAR(50) REFERENCES warehouses(id) ON DELETE CASCADE,
    supplier_id VARCHAR(50) REFERENCES suppliers(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL, -- Processing, Packed, Shipped, In Transit, Delivered, Delayed
    origin VARCHAR(150) NOT NULL,
    destination VARCHAR(150) NOT NULL,
    estimated_delivery DATE NOT NULL,
    current_lat DECIMAL(9,6) DEFAULT 0.0,
    current_lng DECIMAL(9,6) DEFAULT 0.0,
    path_progress INT DEFAULT 0,
    carrier VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. Audit Activity logs (High fidelity)
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id VARCHAR(100) NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    action VARCHAR(100) NOT NULL,
    details TEXT NOT NULL,
    category VARCHAR(50) NOT NULL
);

-- 11. Security Alerts
CREATE TABLE alerts (
    id VARCHAR(50) PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    type VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    resolved BOOLEAN DEFAULT FALSE,
    item_id VARCHAR(50) NOT NULL
);

-- Sample indexing for hyper-fast lookups
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_shipments_tracking ON shipments(tracking_number);
`;

  const prismaSchema = `// Prisma ORM Schema - SmartNexus High-Scale RBAC System

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Role {
  id              String           @id @default(uuid())
  name            String           @unique
  description     String
  users           User[]
  rolePermissions RolePermission[]

  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt

  @@map("roles")
}

model Permission {
  id              String           @id @default(uuid())
  name            String           @unique
  description     String
  category        String
  rolePermissions RolePermission[]

  createdAt       DateTime         @default(now())

  @@map("permissions")
}

model RolePermission {
  roleId       String
  permissionId String
  role         Role       @relation(fields: [roleId], references: [id], onDelete: Cascade)
  permission   Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@id([roleId, permissionId])
  @@map("role_permissions")
}

model User {
  id           String    @id @default(uuid())
  name         String
  email        String    @unique
  passwordHash String
  roleId       String
  role         Role      @relation(fields: [roleId], references: [id])
  warehouseId  String?   // nullable link to managed warehouse
  supplierId   String?   // nullable link to vendor
  isVerified   Boolean   @default(true)

  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  @@map("users")
}

model Warehouse {
  id        String    @id
  name      String
  location  String
  capacity  Int
  code      String    @unique
  products  Product[]

  createdAt DateTime  @default(now())

  @@map("warehouses")
}

model Supplier {
  id               String    @id
  name             String
  email            String    @unique
  contact          String
  address          String
  rating           Float     @default(4.0)
  performanceScore Int       @default(100)
  paymentStatus    String    @default("paid")
  category         String
  products         Product[]

  createdAt        DateTime  @default(now())

  @@map("suppliers")
}

model Product {
  id           String     @id
  name         String
  sku          String     @unique
  category     String
  quantity     Int        @default(0)
  costPrice    Float
  sellingPrice Float
  supplierId   String?
  supplier     Supplier?  @relation(fields: [supplierId], references: [id], onDelete: SetNull)
  reorderLevel Int
  warehouseId  String
  warehouse    Warehouse  @relation(fields: [warehouseId], references: [id], onDelete: Cascade)
  expiryDate   String?
  batchNumber  String?
  imageUrl     String?
  rowPosition  String?

  createdAt    DateTime   @default(now())
  updatedAt    DateTime   @updatedAt

  @@map("products")
}

model Shipment {
  id                String   @id
  trackingNumber    String   @unique
  sku               String
  quantity          Int
  warehouseId       String
  supplierId        String
  status            String   // Processing, Packed, Shipped, In Transit, Delivered, Delayed
  origin            String
  destination       String
  estimatedDelivery String
  currentLat        Float    @default(0.0)
  currentLng        Float    @default(0.0)
  pathProgress      Int      @default(0)
  carrier           String

  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  @@map("shipments")
}

model ActivityLog {
  id        String   @id @default(uuid())
  timestamp DateTime @default(now())
  userId    String
  userName  String
  action    String
  details   String
  category  String

  @@map("activity_logs")
}

model Alert {
  id        String   @id
  timestamp DateTime @default(now())
  type      String
  message   String
  resolved  Boolean  @default(false)
  itemId    String

  @@map("alerts")
}
`;

  const folderStructure = `smartnexus-rbac-enterprise/
├── .env                  # Port, DATABASE_URL, JWT_SECRET, GEMINI_API_KEY
├── .env.example          # Baseline secure configuration parameters
├── package.json          # Server & Client configurations, and build tasks
├── tsconfig.json         # Standard ESM / TS type bindings
├── server.ts             # REST APIs + secure JWT RBAC validation middlewares
├── database.json         # Local persistent flat-file replication DB (fallback)
└── src/
    ├── main.tsx          # Client side boot layer
    ├── index.css         # Tailwind directives + corporate space typography schema
    ├── types.ts          # Strongly typed TypeScript interfaces
    └── components/
        ├── AuthView.tsx        # Secure credential gate (with direct Role simulations)
        ├── DynamicSidebar.tsx  # Dynamic sidebar rendered based on JWT Claims
        ├── DashboardView.tsx   # Highly personalized widgets (Admin, Manager, Supplier, Staff)
        ├── InventoryView.tsx   # Master stock tables with add/edit guards
        ├── ShipmentView.tsx    # Live tracking routing & cargo manifest schedules
        ├── ForecastView.tsx    # Integrated auto-forecasting consult engine
        ├── SupplierView.tsx    # Vendor profiles with rating metric evaluations
        ├── LogsView.tsx        # High-Fidelity operations ledger (Admin only)
        └── ArchitectureView.tsx# Professional developer interactive manuals
`;

  const deploymentGuide = `# Production Enterprise Deployment Handbook
## Full Deployment Sequence

### 1. High Availability Ecosystem Prerequisites
Set up a cluster environment (e.g. AWS ECS, GCP Cloud Run, or Docker Swarm) with a managed PostgreSQL engine (e.g. Amazon RDS, GCP Cloud SQL).

### 2. Standard Environment Configuration
Create an environment file (\`.env\`) containing:
\`\`\`env
PORT=3000
NODE_ENV=production
DATABASE_URL="postgresql://db_user:secure_pass@host_ip:5432/smartnexus_db?schema=public"
JWT_SECRET="eb9bda798533b3a3ab84e56bbdabc31e8c75ffb9691bba10860bf03ee9aefc62"
JWT_REFRESH_SECRET="cf87acd85ef66bb8972b98e1694fcde9abdc891d4e0eef7f0581dd00fc77a641"
GEMINI_API_KEY="AIzaSy..."
\`\`\`

### 3. Build & Run Sequencer
Deploying using an integrated pipeline of custom Node, TypeScript, Vite, and Prisma builders:

\`\`\`bash
# 1. Install production libraries
npm install --omit=dev

# 2. Synchronize DB schema and generate type bindings via Prisma CLI
npx prisma db push
npx prisma generate

# 3. Seed initial static tables (Roles, system catalog)
npx tsx prisma/seed.ts

# 4. Transpile production layers
npm run build

# 5. Boot secure high performance Node engine
npm start
\`\`\`

### 4. Containerizing in Production (Multi-stage Dockerfile)
\`\`\`dockerfile
# Stage 1: Build & static compilation
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

# Stage 2: Clean execution tier
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.ts ./server.ts
COPY --from=builder /app/prisma ./prisma
RUN npx prisma generate

EXPOSE 3000
CMD ["npm", "start"]
\`\`\`
`;

  return (
    <div className="space-y-6 text-left max-w-7xl mx-auto font-sans text-gray-900 pb-12">
      {/* Visual Hub Title Banner */}
      <div className="bg-[#1E293B] text-white p-6 rounded-2xl border border-slate-700 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 opacity-5">
          <Database className="w-80 h-80" />
        </div>
        
        <div className="flex items-center space-x-3.5 mb-2.5">
          <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
            <Server className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-[9px] font-mono font-bold tracking-widest text-blue-400 uppercase">SYS_BLUEPRINT_GATEWAY v1.0.4</span>
            <h1 className="font-display font-medium text-lg font-bold text-white text-[20px] tracking-tight">System Blueprint & Database Explorer</h1>
          </div>
        </div>
        <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
          Operational telemetry and target configurations representing the secure full-stack software cycle of this system. Designed with robust modular database mapping, security checks, and scalable Docker layers.
        </p>
      </div>

      {/* Sub tabs horizontal rails */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveSubTab("schema")}
          className={`px-4.5 py-3 text-xs font-bold font-mono uppercase tracking-tight relative -mb-px border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
            activeSubTab === "schema"
              ? "border-[#3B82F6] text-[#3B82F6]"
              : "border-transparent text-gray-500 hover:text-black"
          }`}
        >
          <Database className="w-4 h-4" />
          <span>PostgreSQL SQL</span>
        </button>
        <button
          onClick={() => setActiveSubTab("prisma")}
          className={`px-4.5 py-3 text-xs font-bold font-mono uppercase tracking-tight relative -mb-px border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
            activeSubTab === "prisma"
              ? "border-[#3B82F6] text-[#3B82F6]"
              : "border-transparent text-gray-500 hover:text-black"
          }`}
        >
          <Code className="w-4 h-4" />
          <span>Prisma Schema</span>
        </button>
        <button
          onClick={() => setActiveSubTab("folder")}
          className={`px-4.5 py-3 text-xs font-bold font-mono uppercase tracking-tight relative -mb-px border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
            activeSubTab === "folder"
              ? "border-[#3B82F6] text-[#3B82F6]"
              : "border-transparent text-gray-500 hover:text-black"
          }`}
        >
          <FolderTree className="w-4 h-4" />
          <span>Folder Anatomy</span>
        </button>
        <button
          onClick={() => setActiveSubTab("deploy")}
          className={`px-4.5 py-3 text-xs font-bold font-mono uppercase tracking-tight relative -mb-px border-b-2 transition-all cursor-pointer flex items-center space-x-1.5 ${
            activeSubTab === "deploy"
              ? "border-[#3B82F6] text-[#3B82F6]"
              : "border-transparent text-gray-500 hover:text-black"
          }`}
        >
          <Shield className="w-4 h-4" />
          <span>Production Runbook</span>
        </button>
      </div>

      {/* Structured content container layout */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl shadow-sm p-6">
        {activeSubTab === "schema" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs">
              <div>
                <h3 className="font-bold text-gray-900 font-sans text-sm">PostgreSQL Enterprise Schema DDL</h3>
                <p className="text-gray-500 text-[11px] font-medium leading-relaxed">Defines full structural relationships, custom primary keys, specific indices, and integrated audit rules.</p>
              </div>
              <button
                onClick={() => handleCopy(postgresSchema, "pg")}
                className="bg-gray-50 hover:bg-gray-150 border text-gray-700 px-3 py-1.5 rounded-lg flex items-center space-x-1.5 cursor-pointer font-bold transition-all text-[11px]"
              >
                {copiedText === "pg" ? <CheckCircle className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedText === "pg" ? "Copied SQL" : "Copy Schema"}</span>
              </button>
            </div>
            
            <div className="bg-[#1E293B] bg-slate-900 border border-slate-700 p-4 rounded-xl overflow-x-auto text-[11px] font-mono leading-relaxed text-slate-300 max-h-[500px] scrollbar-thin shadow-inner text-left">
              <pre className="whitespace-pre">{postgresSchema}</pre>
            </div>
          </div>
        )}

        {activeSubTab === "prisma" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs">
              <div>
                <h3 className="font-bold text-gray-900 font-sans text-sm">Prisma ORM Relations Schema</h3>
                <p className="text-gray-500 text-[11px] font-medium leading-relaxed">Prisma configuration and typed schemas modeling direct user claims and granular parent structures.</p>
              </div>
              <button
                onClick={() => handleCopy(prismaSchema, "prim")}
                className="bg-gray-50 hover:bg-gray-150 border text-gray-700 px-3 py-1.5 rounded-lg flex items-center space-x-1.5 cursor-pointer font-bold transition-all text-[11px]"
              >
                {copiedText === "prim" ? <CheckCircle className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedText === "prim" ? "Copied ORM" : "Copy Prisma Code"}</span>
              </button>
            </div>

            <div className="bg-[#1E293B] bg-slate-900 border border-slate-700 p-4 rounded-xl overflow-x-auto text-[11px] font-mono leading-relaxed text-slate-300 max-h-[500px] scrollbar-thin shadow-inner text-left">
              <pre className="whitespace-pre">{prismaSchema}</pre>
            </div>
          </div>
        )}

        {activeSubTab === "folder" && (
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-gray-900 font-sans text-sm mb-1">Production Project Directory Map</h3>
              <p className="text-gray-500 text-[11px] font-medium leading-relaxed">Strictly organized modular design separating state controls, routing panels, system alerts, and visual templates.</p>
            </div>

            <div className="bg-slate-50 border border-[#E5E7EB] p-5 rounded-xl font-mono text-xs text-gray-800 leading-relaxed max-h-[500px] scrollbar-thin overflow-y-auto text-left shadow-inner">
              <pre className="whitespace-pre">{folderStructure}</pre>
            </div>
          </div>
        )}

        {activeSubTab === "deploy" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs">
              <div>
                <h3 className="font-bold text-gray-900 font-sans text-sm">Automated Production Deploy Handbook</h3>
                <p className="text-gray-500 text-[11px] font-medium leading-relaxed">Covers environment settings, migration steps, production compiles, and specific Docker setups.</p>
              </div>
              <button
                onClick={() => handleCopy(deploymentGuide, "guide")}
                className="bg-gray-50 hover:bg-gray-150 border text-gray-700 px-3 py-1.5 rounded-lg flex items-center space-x-1.5 cursor-pointer font-bold transition-all text-[11px]"
              >
                {copiedText === "guide" ? <CheckCircle className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedText === "guide" ? "Copied Runbook" : "Copy Playbook"}</span>
              </button>
            </div>

            <div className="bg-slate-50 border border-[#E5E7EB] p-5 rounded-xl text-[12px] font-sans leading-relaxed text-gray-800 max-h-[500px] scrollbar-thin overflow-y-auto text-left whitespace-pre-wrap">
              <div className="prose prose-slate max-w-none">
                <p className="font-bold text-[#1E40AF]">ENVIRONMENT VALUES SETUP</p>
                <div className="bg-gray-900 text-slate-300 font-mono p-3 rounded-lg text-xs mt-1.5 mb-4">
                  PORT=3000<br />
                  NODE_ENV=production<br />
                  DATABASE_URL="postgresql://db_user:secure_pass@host_ip:5432/db"<br />
                  JWT_SECRET="eb9bda798533b3a3ab84e56bbdabc31e8c75ffb..."
                </div>

                <p className="font-bold text-[#1E40AF] mt-5">PIPELINE COMPILE LIFECYCLE</p>
                <ol className="list-decimal pl-5 space-y-1.5 mt-2 text-xs">
                  <li>Install core client libraries: <code className="bg-[#F3F4F6] px-1 font-mono rounded">npm ci</code></li>
                  <li>Initiate Prisma DB schema triggers: <code className="bg-[#F3F4F6] px-1 font-mono rounded">npx prisma db push</code></li>
                  <li>Perform Prisma type validations: <code className="bg-[#F3F4F6] px-1 font-mono rounded">npx prisma generate</code></li>
                  <li>Pre-seed target enterprise users & roles: <code className="bg-[#F3F4F6] px-1 font-mono rounded">npx tsx prisma/seed.ts</code></li>
                  <li>Execute production static compression compiles: <code className="bg-[#F3F4F6] px-1 font-mono rounded">npm run build</code></li>
                  <li>Boot high performance server stack: <code className="bg-[#F3F4F6] px-1 font-mono rounded">npm start</code></li>
                </ol>

                <p className="font-bold text-[#1E40AF] mt-6">DOCKER CONTAINER DECLARATION</p>
                <div className="bg-gray-900 text-slate-300 font-mono p-3 rounded-lg text-[10px] mt-1.5 mb-2 leading-relaxed">
                  {`FROM node:20-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npx prisma generate && npm run build\n\nFROM node:20-alpine AS runner\nWORKDIR /app\nENV NODE_ENV=production\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY --from=builder /app/dist ./dist\nCOPY --from=builder /app/server.ts ./server.ts\nCOPY --from=builder /app/prisma ./prisma\nRUN npx prisma generate\nEXPOSE 3000\nCMD ["npm", "start"]`}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Security Architecture Overlay block diagram */}
      <div className="bg-slate-50 border border-gray-200 rounded-2xl p-6">
        <h3 className="font-bold text-gray-900 border-b pb-2 mb-4 text-sm flex items-center space-x-2">
          <Shield className="w-4 h-4 text-emerald-600" />
          <span>Multi-Role RBAC Authorization & Security Topology</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
          <div className="bg-white border rounded-xl p-3.5 space-y-1.5">
            <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-850">Level 4: Admin</span>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">Has absolute CRUD rights. Authorizes team memberships, manages system assets and catalogs, views capital metrics reports.</p>
          </div>
          <div className="bg-white border rounded-xl p-3.5 space-y-1.5">
            <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800">Level 3: Manager</span>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">Scoped to active distribution hub. Reviews volume balances, laser-scans stock entries, submits intra-depot transfers.</p>
          </div>
          <div className="bg-white border rounded-xl p-3.5 space-y-1.5">
            <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-purple-50 text-purple-800">Level 2: Supplier</span>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">Linked to registered vendor profiles. Checks inbound purchase orders, updates logistics progress steps, submits active invoicings.</p>
          </div>
          <div className="bg-white border rounded-xl p-3.5 space-y-1.5">
            <span className="text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded bg-gray-50 text-gray-800">Level 1: Staff</span>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">Assigned localized stock lists. Resolves warehouse check-sheets, reports material damage, commits quick intake updates.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
