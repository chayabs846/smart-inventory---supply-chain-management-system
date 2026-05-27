/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = "admin" | "warehouse_manager" | "supplier" | "staff";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  warehouseId?: string; // If manager/staff belongs to a specific warehouse
  supplierId?: string;  // If role is supplier, link to their supplier ID
  isVerified: boolean;
}

export interface Session {
  token: string;
  user: User;
}

export interface Warehouse {
  id: string;
  name: string;
  location: string;
  capacity: number; // in units
  code: string;     // e.g. WH-EAST-01
}

export interface Supplier {
  id: string;
  name: string;
  email: string;
  contact: string;
  address: string;
  rating: number; // 1-5
  performanceScore: number; // 0-100 rating
  paymentStatus: "paid" | "pending" | "overdue";
  category: string;
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
  supplierId: string;
  reorderLevel: number;
  warehouseId: string;
  expiryDate?: string;    // YYYY-MM-DD
  batchNumber?: string;   // e.g. BATCH-A42
  imageUrl?: string;
  rowPosition?: string;   // e.g. Aisle 4, Shelf B
}

export interface Shipment {
  id: string;
  trackingNumber: string;
  sku: string;
  quantity: number;
  warehouseId: string;
  supplierId: string;
  status: "Processing" | "Packed" | "Shipped" | "In Transit" | "Delivered" | "Delayed";
  origin: string;
  destination: string;
  estimatedDelivery: string;
  currentLat: number; // mapped coordinates for routing visualization
  currentLng: number;
  pathProgress: number; // 0 to 100 for animating
  carrier: string;
}

export interface MonthlySalesHistory {
  sku: string;
  month: string; // YYYY-MM
  quantitySold: number;
  revenue: number;
}

export interface ForecastItem {
  sku: string;
  productName: string;
  historicalSales: { month: string; quantitySold: number }[];
  predictedSales: { month: string; quantitySold: number }[];
  aiRecommendations: string;
  confidenceScore: number; // percentage
  overstockRisk: "High" | "Medium" | "Low";
  understockRisk: "High" | "Medium" | "Low";
  suggestedReorderQty: number;
}

export interface Alert {
  id: string;
  timestamp: string;
  type: "low_stock" | "expiry" | "delayed_shipment" | "overstock" | "supplier_delay";
  message: string;
  resolved: boolean;
  itemId: string; // product ID, shipment ID, or supplier ID
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  action: string;
  details: string;
  category: "auth" | "inventory" | "supplier" | "shipment" | "forecasting";
}

export interface SystemNotification {
  id: string;
  timestamp: string;
  type: "email" | "in_app" | "sms" | "whatsapp";
  title: string;
  body: string;
  sent: boolean;
  recipient: string;
}
