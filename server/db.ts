/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from "fs";
import path from "path";
import { 
  User, Warehouse, Supplier, Product, Shipment, 
  MonthlySalesHistory, Alert, ActivityLog, SystemNotification 
} from "../src/types.ts";

const DB_FILE_PATH = path.join(process.cwd(), "database.json");

interface DBStructure {
  users: Array<User & { passwordHash: string }>;
  warehouses: Array<Warehouse>;
  suppliers: Array<Supplier>;
  products: Array<Product>;
  shipments: Array<Shipment>;
  salesHistory: Array<MonthlySalesHistory>;
  alerts: Array<Alert>;
  logs: Array<ActivityLog>;
  notifications: Array<SystemNotification>;
}

// Generates historical sales and seed database structures.
function generateSeedData(): DBStructure {
  const warehouses: Warehouse[] = [
    { id: "wh-east", name: "Liberty Logistics East", location: "Newark, NJ", capacity: 85000, code: "WH-EAST-01" },
    { id: "wh-west", name: "Pacific Gateway Hub", location: "Oakland, CA", capacity: 120000, code: "WH-WEST-02" },
    { id: "wh-central", name: "Midwest Distribution Center", location: "Dallas, TX", capacity: 200000, code: "WH-CENT-03" }
  ];

  const suppliers: Supplier[] = [
    { id: "sup-apex", name: "Apex Polymers & Resins Ltd", email: "orders@apexpolymers.com", contact: "+1 (555) 234-5678", address: "Houston, TX", rating: 4.8, performanceScore: 96, paymentStatus: "paid", category: "Raw Materials" },
    { id: "sup-zenith", name: "Zenith Microelectronics Corp", email: "b2b@zenithmicro.com", contact: "+1 (555) 876-5432", address: "San Jose, CA", rating: 4.2, performanceScore: 84, paymentStatus: "pending", category: "Electronics" },
    { id: "sup-beacon", name: "Beacon Structural Supplies", email: "sales@beaconsupply.com", contact: "+1 (555) 432-1098", address: "Columbus, OH", rating: 4.9, performanceScore: 98, paymentStatus: "paid", category: "Hardware" },
    { id: "sup-primetech", name: "PrimeTech Global Logistics", email: "partner@primetech.co", contact: "+1 (555) 345-6789", address: "Seattle, WA", rating: 3.5, performanceScore: 72, paymentStatus: "overdue", category: "Components" }
  ];

  const products: Product[] = [
    {
      id: "prod-bio-resin",
      name: "Eco-Friendly Bio-Polymer Resin (A-Grade)",
      sku: "POLY-BIO-452",
      category: "Raw Materials",
      quantity: 12000,
      costPrice: 4.50,
      sellingPrice: 8.50,
      supplierId: "sup-apex",
      reorderLevel: 5000,
      warehouseId: "wh-east",
      expiryDate: "2027-12-15",
      batchNumber: "B-452A",
      rowPosition: "Aisle 3, Shelf D",
      imageUrl: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-micro-cond",
      name: "High-Density Silicon Micro-Conductors",
      sku: "COND-HDC-901",
      category: "Electronics",
      quantity: 850, // Low Stock (reorder level is 1000)
      costPrice: 42.00,
      sellingPrice: 95.00,
      supplierId: "sup-zenith",
      reorderLevel: 1000,
      warehouseId: "wh-west",
      expiryDate: "2029-01-10",
      batchNumber: "B-901X",
      rowPosition: "Aisle 12, Shelf B",
      imageUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-cf-shell",
      name: "Carbon-Fiber Composite Chassis Shells",
      sku: "CARB-COMP-110",
      category: "Hardware",
      quantity: 2400,
      costPrice: 110.00,
      sellingPrice: 249.00,
      supplierId: "sup-beacon",
      reorderLevel: 800,
      warehouseId: "wh-central",
      batchNumber: "B-110C",
      rowPosition: "Aisle 1, Shelf A",
      imageUrl: "https://images.unsplash.com/photo-1558441719-ff34b0524a24?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-struct-adhesive",
      name: "Ultra-Grade Structural Sealant (Fast-Cure)",
      sku: "ADHE-STR-05",
      category: "Raw Materials",
      quantity: 4500,
      costPrice: 12.50,
      sellingPrice: 28.00,
      supplierId: "sup-apex",
      reorderLevel: 1500,
      warehouseId: "wh-east",
      expiryDate: "2026-06-10", // Fast Approaching Expiry!
      batchNumber: "B-EXP5A",
      rowPosition: "Aisle 3, Shelf F",
      imageUrl: "https://images.unsplash.com/photo-1605268452481-a634ee19c721?w=500&auto=format&fit=crop&q=60"
    },
    {
      id: "prod-press-valve",
      name: "Precision Cryogenic Valve (10K Rating)",
      sku: "VALV-PRES-22",
      category: "Hardware",
      quantity: 110, // Critical Low
      costPrice: 185.00,
      sellingPrice: 380.00,
      supplierId: "sup-primetech",
      reorderLevel: 300,
      warehouseId: "wh-central",
      batchNumber: "B-PRES22",
      rowPosition: "Aisle 8, Shelf G",
      imageUrl: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=60"
    }
  ];

  const shipments: Shipment[] = [
    {
      id: "ship-01",
      trackingNumber: "TRK-BEACON-8451",
      sku: "CARB-COMP-110",
      quantity: 1000,
      warehouseId: "wh-central",
      supplierId: "sup-beacon",
      status: "In Transit",
      origin: "Columbus, OH Yard",
      destination: "Midwest Distribution Center",
      estimatedDelivery: "2026-06-01",
      currentLat: 39.9612, // Columbus OH
      currentLng: -82.9988,
      pathProgress: 65,
      carrier: "Apex Rail Express"
    },
    {
      id: "ship-02",
      trackingNumber: "TRK-ZENITH-0193",
      sku: "COND-HDC-901",
      quantity: 500,
      warehouseId: "wh-west",
      supplierId: "sup-zenith",
      status: "Shipped",
      origin: "San Jose Factory",
      destination: "Pacific Gateway Hub",
      estimatedDelivery: "2026-05-30",
      currentLat: 37.3382, // San Jose
      currentLng: -121.8863,
      pathProgress: 25,
      carrier: "PrimeTech Carriers"
    },
    {
      id: "ship-03",
      trackingNumber: "TRK-PRIMETECH-1175",
      sku: "VALV-PRES-22",
      quantity: 200,
      warehouseId: "wh-central",
      supplierId: "sup-primetech",
      status: "Delayed",
      origin: "Seattle Logistics Depot",
      destination: "Midwest Distribution Center",
      estimatedDelivery: "2026-05-25", // Overdue!
      currentLat: 47.6062, // Seattle
      currentLng: -122.3321,
      pathProgress: 40,
      carrier: "PrimeTech Freight"
    }
  ];

  // Past 12 months historical sales data (June 2025 - May 2026)
  const salesHistory: MonthlySalesHistory[] = [];
  const skus = ["POLY-BIO-452", "COND-HDC-901", "CARB-COMP-110", "ADHE-STR-05", "VALV-PRES-22"];
  const months = [
    "2025-06", "2025-07", "2025-08", "2025-09", "2025-10", "2025-11", 
    "2025-12", "2026-01", "2026-02", "2026-03", "2026-04", "2026-05"
  ];

  // Create smooth trends with small seasonal fluctuations
  skus.forEach((sku) => {
    let baseQty = 1000;
    let basePrice = 10.00;
    if (sku === "POLY-BIO-452") { baseQty = 4000; basePrice = 8.50; }
    else if (sku === "COND-HDC-901") { baseQty = 350; basePrice = 95.00; }
    else if (sku === "CARB-COMP-110") { baseQty = 700; basePrice = 249.00; }
    else if (sku === "ADHE-STR-05") { baseQty = 1200; basePrice = 28.00; }
    else if (sku === "VALV-PRES-22") { baseQty = 80; basePrice = 380.00; }

    months.forEach((month, idx) => {
      // Add trend upwards + slight seasonality (higher in Q4 and Spring)
      const trend = 1 + (idx * 0.05); // steady growth
      const seasonality = 1 + (Math.sin((idx / 12) * Math.PI * 2) * 0.15); // seasonal swing
      const randomness = 0.9 + (Math.random() * 0.2); // 90% to 110%
      const qSold = Math.round(baseQty * trend * seasonality * randomness);
      
      salesHistory.push({
        sku,
        month,
        quantitySold: qSold,
        revenue: Math.round(qSold * basePrice)
      });
    });
  });

  const alerts: Alert[] = [
    { id: "alt-01", timestamp: "2026-05-27T02:30:00Z", type: "low_stock", message: "Critical low inventory: 'Precision Cryogenic Valve' in WH-CENT-03 (110 units remaining, reorder level is 300).", resolved: false, itemId: "prod-press-valve" },
    { id: "alt-02", timestamp: "2026-05-27T03:15:00Z", type: "expiry", message: "Batch expiry alert: 'Ultra-Grade Structural Sealant' batch B-EXP5A is expiring within 14 days (2026-06-10).", resolved: false, itemId: "prod-struct-adhesive" },
    { id: "alt-03", timestamp: "2026-05-27T01:00:00Z", type: "supplier_delay", message: "Supplier alert: 'PrimeTech Global Logistics' delayed on Shipment TRK-PRIMETECH-1175 for 2 days.", resolved: false, itemId: "sup-primetech" }
  ];

  const logs: ActivityLog[] = [
    { id: "log-01", timestamp: "2026-05-27T01:10:00Z", userId: "sys-01", userName: "System Scheduler", action: "Inventory Audit", details: "Scanned all multi-warehouse nodes; generated 3 automated alerts.", category: "inventory" },
    { id: "log-02", timestamp: "2026-05-27T04:00:00Z", userId: "sys-02", userName: "Demo Admin", action: "Supplier Assessment", details: "Assessed supplier APEX performance metrics; final composite index at 96/100.", category: "supplier" }
  ];

  const notifications: SystemNotification[] = [
    { id: "ntf-01", timestamp: "2026-05-27T01:12:00Z", type: "in_app", title: "Low Stock Trigger", body: "Reordered level flagged for Precision Cryogenic Valve.", sent: true, recipient: "Warehouse Manager" },
    { id: "ntf-02", timestamp: "2026-05-27T01:15:00Z", type: "email", title: "Urgent Stock Notification", body: "Low Stock Alert: Precision Cryogenic Valve is below the minimum safety threshold (300 units). Consider replenishment immediately.", sent: true, recipient: "manager@supply.com" }
  ];

  const users: Array<User & { passwordHash: string }> = [
    { id: "u-admin", name: "David Vance", email: "admin@supply.com", role: "admin", isVerified: true, passwordHash: "admin123" },
    { id: "u-manager", name: "Sarah Jenkins", email: "manager@supply.com", role: "warehouse_manager", warehouseId: "wh-east", isVerified: true, passwordHash: "manager123" },
    { id: "u-supplier", name: "Apex Representative", email: "supplier@supply.com", role: "supplier", supplierId: "sup-apex", isVerified: true, passwordHash: "supplier123" },
    { id: "u-staff", name: "Jerry Lin", email: "staff@supply.com", role: "staff", warehouseId: "wh-east", isVerified: true, passwordHash: "staff123" }
  ];

  return { users, warehouses, suppliers, products, shipments, salesHistory, alerts, logs, notifications };
}

export class MiniDB {
  private data: DBStructure;

  constructor() {
    this.data = this.load();
  }

  private load(): DBStructure {
    try {
      if (fs.existsSync(DB_FILE_PATH)) {
        const fileContent = fs.readFileSync(DB_FILE_PATH, "utf-8");
        return JSON.parse(fileContent);
      }
    } catch (e) {
      console.error("Failed to parse database.json. Overwriting with seed.", e);
    }
    const seed = generateSeedData();
    this.saveData(seed);
    return seed;
  }

  private saveData(data: DBStructure) {
    try {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
    } catch (e) {
      console.error("Failed to write to database.json", e);
    }
  }

  public persist() {
    this.saveData(this.data);
  }

  // Auth Operations
  public getUsers() { return this.data.users; }
  public addUser(user: User, passwordHash: string) {
    this.data.users.push({ ...user, passwordHash });
    this.persist();
  }
  public updateUserRole(userId: string, role: any) {
    const usr = this.data.users.find(u => u.id === userId);
    if (usr) {
      usr.role = role;
      this.persist();
    }
  }

  // Warehouse Operations
  public getWarehouses() { return this.data.warehouses; }
  public addWarehouse(wh: Warehouse) {
    this.data.warehouses.push(wh);
    this.persist();
  }

  // Supplier Operations
  public getSuppliers() { return this.data.suppliers; }
  public addSupplier(supplier: Supplier) {
    this.data.suppliers.push(supplier);
    this.persist();
  }
  public updateSupplier(id: string, updated: Partial<Supplier>) {
    const entity = this.data.suppliers.find(s => s.id === id);
    if (entity) {
      Object.assign(entity, updated);
      this.persist();
    }
  }

  // Product Operations
  public getProducts() { return this.data.products; }
  public addProduct(product: Product) {
    this.data.products.push(product);
    this.checkProductAlertsAndAdd(product);
    this.persist();
  }
  public updateProduct(id: string, updated: Partial<Product>) {
    const entity = this.data.products.find(p => p.id === id);
    if (entity) {
      Object.assign(entity, updated);
      this.checkProductAlertsAndAdd(entity);
      this.persist();
    }
    return entity;
  }
  public deleteProduct(id: string) {
    this.data.products = this.data.products.filter(p => p.id !== id);
    this.persist();
  }

  // Shipment Operations
  public getShipments() { return this.data.shipments; }
  public addShipment(shipment: Shipment) {
    this.data.shipments.push(shipment);
    this.persist();
  }
  public updateShipment(id: string, updated: Partial<Shipment>) {
    const entity = this.data.shipments.find(s => s.id === id);
    if (entity) {
      Object.assign(entity, updated);
      this.persist();
    }
    return entity;
  }

  // Sales History
  public getSalesHistory() { return this.data.salesHistory; }
  public appendSales(item: MonthlySalesHistory) {
    this.data.salesHistory.push(item);
    this.persist();
  }

  // Alerts
  public getAlerts() { return this.data.alerts; }
  public resolveAlert(id: string) {
    const alt = this.data.alerts.find(a => a.id === id);
    if (alt) {
      alt.resolved = true;
      this.persist();
    }
  }
  public addCustomAlert(alert: Alert) {
    this.data.alerts.unshift(alert);
    this.persist();
  }

  // Logging
  public getLogs() { return this.data.logs; }
  public log(userName: string, userId: string, action: string, details: string, category: any) {
    const newLog: ActivityLog = {
      id: "log-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      userId,
      userName,
      action,
      details,
      category
    };
    this.data.logs.unshift(newLog);
    this.persist();
  }

  // Notifications
  public getNotifications() { return this.data.notifications; }
  public queueNotification(type: any, recipient: string, title: string, body: string) {
    const newNotif: SystemNotification = {
      id: "ntf-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      timestamp: new Date().toISOString(),
      type,
      title,
      body,
      sent: true,
      recipient
    };
    this.data.notifications.unshift(newNotif);
    this.persist();
  }

  private checkProductAlertsAndAdd(p: Product) {
    // Low stock check
    if (p.quantity <= p.reorderLevel) {
      // check if active alert already exists
      const existing = this.data.alerts.find(a => a.itemId === p.id && a.type === "low_stock" && !a.resolved);
      if (!existing) {
        this.addCustomAlert({
          id: "alt-" + Date.now(),
          timestamp: new Date().toISOString(),
          type: "low_stock",
          message: `Low Stock: Product '${p.name}' is down to ${p.quantity} units (Reorder point: ${p.reorderLevel} units). Recommended supply replenish instantly.`,
          resolved: false,
          itemId: p.id
        });
        this.queueNotification("in_app", "Warehouse Manager", "Low Stock Threat", `Product ${p.name} has crossed below safe reorder boundaries.`);
      }
    }

    // Expiry check
    if (p.expiryDate) {
      const expDate = new Date(p.expiryDate);
      const today = new Date();
      const diffMs = expDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays <= 30 && diffDays > 0) {
        const existing = this.data.alerts.find(a => a.itemId === p.id && a.type === "expiry" && !a.resolved);
        if (!existing) {
          this.addCustomAlert({
            id: "alt-exp-" + Date.now(),
            timestamp: new Date().toISOString(),
            type: "expiry",
            message: `Batch Near Expiry: Batch of '${p.name}' is set to expire in ${diffDays} days (${p.expiryDate}). Action required.`,
            resolved: false,
            itemId: p.id
          });
          this.queueNotification("email", p.supplierId, "Product Batch Expiry Notice", `Product ${p.name} batch ${p.batchNumber || p.id} is expiring on ${p.expiryDate}.`);
        }
      }
    }
  }
}

export const dbInstance = new MiniDB();
