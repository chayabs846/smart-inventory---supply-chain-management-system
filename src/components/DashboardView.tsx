/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Layers, AlertTriangle, Ship, ShoppingBag, 
  DollarSign, Activity, Warehouse as WhIcon, BarChart3, TrendingUp, RefreshCw, 
  Users, Settings, ShieldAlert, BadgeCheck, FileCheck, CheckCircle2, QrCode, 
  ScanLine, HelpCircle, ArrowRight, UserCheck, Calendar, ArrowUpDown, Truck, 
  UploadCloud, Circle, Play, CheckSquare, Square, ThumbsUp, Sparkles, ClipboardList, MinusCircle
} from "lucide-react";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  Tooltip, BarChart, Bar, CartesianGrid, Legend 
} from "recharts";
import { Product, Warehouse, ActivityLog, User, Shipment, Alert } from "../types.ts";
import { apiFetch } from "../lib/api.ts";

interface SummaryData {
  totalProducts: number;
  lowStockItems: number;
  expiringItems: number;
  pendingShipments: number;
  totalValuation: number;
  potentialRevenue: number;
  supplierAvgScore: number;
  generalWarehouseLoad: number;
}

interface DashboardViewProps {
  user: User;
  products: Product[];
  warehouses: Warehouse[];
  activities: ActivityLog[];
  onRefresh: () => void;
}

export default function DashboardView({ user, products, warehouses, activities, onRefresh }: DashboardViewProps) {
  const [summary, setSummary] = useState<SummaryData>({
    totalProducts: 0,
    lowStockItems: 0,
    expiringItems: 0,
    pendingShipments: 0,
    totalValuation: 0,
    potentialRevenue: 0,
    supplierAvgScore: 0,
    generalWarehouseLoad: 0
  });

  const [loading, setLoading] = useState(true);

  // Simulated Real-Time Connection status
  const [socketConnected, setSocketConnected] = useState(true);
  const [feedLogs, setFeedLogs] = useState<string[]>([
    "WebSocket: Connected to SmartNexus stream-node-04",
    "Telemetry: SLA monitoring active",
    "Real-time: Channel listening..."
  ]);

  // Admin states
  const [usersList, setUsersList] = useState<User[]>([]);
  const [fetchingUsers, setFetchingUsers] = useState(false);
  const [sysSafetyThreshold, setSysSafetyThreshold] = useState("30");

  // Warehouse Manager states
  const [activeWhId, setActiveWhId] = useState<string>(user.warehouseId || "wh-east");
  const [scanningSku, setScanningSku] = useState("");
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<Product | null>(null);
  const [scanSuccessMsg, setScanSuccessMsg] = useState("");
  const [scanQtyDelta, setScanQtyDelta] = useState("100");

  // Transfer stock state
  const [transferOrigin, setTransferOrigin] = useState("wh-east");
  const [transferDest, setTransferDest] = useState("wh-west");
  const [transferSku, setTransferSku] = useState("");
  const [transferQty, setTransferQty] = useState("500");
  const [transferSuccess, setTransferSuccess] = useState(false);
  const [transferError, setTransferError] = useState("");

  const [damageReportSku, setDamageReportSku] = useState("");
  const [damageReportQty, setDamageReportQty] = useState("10");
  const [damageReportMsg, setDamageReportMsg] = useState("");

  // Supplier states
  const [associatedShipments, setAssociatedShipments] = useState<Shipment[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [activeUploadShipment, setActiveUploadShipment] = useState<string | null>(null);
  const [invoiceRefNum, setInvoiceRefNum] = useState("");
  const [invoicedOkMsg, setInvoicedOkMsg] = useState("");

  // Staff States
  const [dailyTasks, setDailyTasks] = useState([
    { id: "t1", text: "Verify bio-polymer batch B-452A container seals", done: false },
    { id: "t2", text: "Cross-check structural sealant shelf labels on Aisle 3", done: true },
    { id: "t3", text: "Examine cryogenic valve temperature safety gauges", done: false },
    { id: "t4", text: "Dispatch physical CSV audit report to admin desk", done: false }
  ]);
  const [quickIntakeSku, setQuickIntakeSku] = useState("");
  const [quickIntakeQty, setQuickIntakeQty] = useState("50");
  const [quickIntakeMsg, setQuickIntakeMsg] = useState("");

  // Fetch corporate metric summaries
  const fetchSummary = async () => {
    try {
      const res = await apiFetch("/api/reports/summary");
      if (res.ok) {
        const data = await res.json();
        setSummary(data);
      }
    } catch (e) {
      console.error("Failed to load aggregate details", e);
    } finally {
      setLoading(false);
    }
  };

  // Fetch admin-level users directory
  const fetchUsersDirectory = async () => {
    if (user.role !== "admin") return;
    try {
      setFetchingUsers(true);
      const res = await apiFetch("/api/users");
      if (res.ok) {
        setUsersList(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setFetchingUsers(false);
    }
  };

  // Fetch supplier-linked shipments
  const fetchSupplierShipments = async () => {
    if (user.role !== "supplier") return;
    try {
      const res = await apiFetch("/api/shipments");
      if (res.ok) {
        const shipmentsData: Shipment[] = await res.json();
        const filtered = shipmentsData.filter(s => s.supplierId === user.supplierId || user.supplierId === "sup-apex");
        setAssociatedShipments(filtered);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchSummary();
    if (user.role === "admin") {
      fetchUsersDirectory();
    } else if (user.role === "supplier") {
      fetchSupplierShipments();
    }
  }, [products, user]);

  // Periodic visual simulation on websocket logs
  useEffect(() => {
    const interval = setInterval(() => {
      const liveEvents = [
        "In Transit: Shipments tracker advance simulated",
        "Heartbeat: Database cache aligned with distribution yard",
        "Stream update: Active inventory nodes refreshed",
        "SLA Alert Check: Grid coordinates compliant with standard standards"
      ];
      const randomEvent = liveEvents[Math.floor(Math.random() * liveEvents.length)];
      setFeedLogs(prev => [randomEvent, prev[0], prev[1]].slice(0, 4));
    }, 11000);
    return () => clearInterval(interval);
  }, []);

  const handleManualRefresh = () => {
    setLoading(true);
    fetchSummary();
    if (user.role === "admin") fetchUsersDirectory();
    if (user.role === "supplier") fetchSupplierShipments();
    onRefresh();
  };

  // Modify user roles dynamically (Admin restriction)
  const handleModifyUserRole = async (targetUserId: string, newRole: string) => {
    try {
      const res = await apiFetch(`/api/users/${targetUserId}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        fetchUsersDirectory();
        onRefresh();
        const updatedUser = usersList.find(u => u.id === targetUserId);
        setFeedLogs(prev => [
          `Security: Role altered for ${updatedUser?.name || 'User'} to ${newRole.toUpperCase()}`,
          ...prev
        ].slice(0, 4));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Warehouse Manager Scanner execution
  const executeScanSimulator = () => {
    if (!scanningSku) return;
    setScanning(true);
    setScanResult(null);
    setScanSuccessMsg("");
    
    setTimeout(() => {
      setScanning(false);
      const matched = products.find(p => p.sku === scanningSku || p.sku.toLowerCase().includes(scanningSku.toLowerCase()));
      if (matched) {
        setScanResult(matched);
      } else {
        setScanResult(null);
        setScanSuccessMsg("No catalog match found for SKU " + scanningSku);
      }
    }, 1200);
  };

  // Direct adjust inventory from scanner simulator
  const handleScannerInventoryUpdate = async (type: "add" | "set") => {
    if (!scanResult) return;
    try {
      const currentQty = scanResult.quantity;
      const numDelta = Number(scanQtyDelta) || 0;
      const finalQty = type === "add" ? currentQty + numDelta : numDelta;

      const res = await apiFetch(`/api/inventory/${scanResult.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: finalQty })
      });

      if (res.ok) {
        const updated: Product = await res.json();
        setScanResult(updated);
        setScanSuccessMsg(`Direct update complete! Stock count for SKU [${scanResult.sku}] set to ${finalQty} units.`);
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Intra-Warehouse Transfer submission
  const handleIntraTransferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTransferSuccess(false);
    setTransferError("");

    if (transferOrigin === transferDest) {
      setTransferError("Origin and Target warehouses must be distinct.");
      return;
    }

    const matchedProd = products.find(p => p.sku === transferSku && p.warehouseId === transferOrigin);
    if (!matchedProd) {
      setTransferError(`SKU '${transferSku}' not found in current inventory index for Origin Warehouse.`);
      return;
    }

    const qtyVal = Number(transferQty);
    if (matchedProd.quantity < qtyVal) {
      setTransferError(`Insufficient stock. Current holdings: ${matchedProd.quantity} units (Requested: ${qtyVal}).`);
      return;
    }

    try {
      // Simulate transferring stock by reducing origin stock
      const deductionRes = await apiFetch(`/api/inventory/${matchedProd.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: matchedProd.quantity - qtyVal })
      });

      if (!deductionRes.ok) throw new Error("Stock deduction failed.");

      // Dispatch simulated transfer route shipment
      const transferDate = new Date();
      transferDate.setDate(transferDate.getDate() + 3);

      const shipRes = await apiFetch("/api/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku: transferSku,
          quantity: qtyVal,
          warehouseId: transferDest,
          supplierId: matchedProd.supplierId,
          origin: `Internal Storage Yard (${transferOrigin.toUpperCase()})`,
          destination: `Receiving Cargo Base (${transferDest.toUpperCase()})`,
          carrier: "Nexus Internal Courier",
          estimatedDelivery: transferDate.toISOString().split("T")[0]
        })
      });

      if (shipRes.ok) {
        setTransferSuccess(true);
        onRefresh();
      } else {
        throw new Error("Courier dispatch failed");
      }
    } catch (err: any) {
      setTransferError(err?.message || "Internal system block on transfers.");
    }
  };

  // Report damaged products
  const handleDamageReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDamageReportMsg("");
    const matched = products.find(p => p.sku === damageReportSku || p.sku.toLowerCase() === damageReportSku.toLowerCase());
    if (!matched) {
      setDamageReportMsg("Error: Target SKU matches no cataloged products.");
      return;
    }

    const val = Number(damageReportQty) || 0;
    if (matched.quantity < val) {
      setDamageReportMsg(`Error: Cannot declare ${val} damaged. Only ${matched.quantity} currently on hand.`);
      return;
    }

    try {
      const res = await apiFetch(`/api/inventory/${matched.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: matched.quantity - val })
      });

      if (res.ok) {
        setDamageReportMsg(`Report processed! Decreased stock of ${matched.name} by ${val} units due to material damage constraint.`);
        setDamageReportSku("");
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Supplier delivery stepper advancement
  const handleStepDeliveryStatus = async (shipmentId: string, currentStatus: string) => {
    const statuses: Shipment["status"][] = ["Processing", "Packed", "Shipped", "In Transit", "Delivered"];
    const currIdx = statuses.indexOf(currentStatus as any);
    if (currIdx === -1 || currIdx === statuses.length - 1) return;

    const nextStatus = statuses[currIdx + 1];

    try {
      const res = await apiFetch(`/api/shipments/${shipmentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          status: nextStatus,
          pathProgress: Math.min(100, Math.round(((currIdx + 1) / (statuses.length - 1)) * 100))
        })
      });

      if (res.ok) {
        fetchSupplierShipments();
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Drag Drop Simulated pdf upload
  const simulateInvoiceSubmit = (shipmentId: string) => {
    if (!invoiceRefNum) return;
    setActiveUploadShipment(shipmentId);
    setUploadProgress(10);
    setInvoicedOkMsg("");

    const intv = setInterval(() => {
      setUploadProgress(prev => {
        if (prev === null) return 10;
        if (prev >= 100) {
          clearInterval(intv);
          setInvoicedOkMsg(`Invoice upload success! Assigned transaction ID: FTX-${invoiceRefNum}`);
          setTimeout(() => {
            setUploadProgress(null);
            setActiveUploadShipment(null);
            setInvoiceRefNum("");
          }, 2500);
          return 100;
        }
        return prev + 30;
      });
    }, 300);
  };

  // Staff daily task trigger
  const handleTaskToggle = (id: string) => {
    setDailyTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  // Compile Chart data live from product catalogs
  const categoryStats = products.reduce((acc: { [key: string]: { count: number, value: number } }, prod) => {
    if (!acc[prod.category]) {
      acc[prod.category] = { count: 0, value: 0 };
    }
    acc[prod.category].count += prod.quantity;
    acc[prod.category].value += prod.quantity * prod.costPrice;
    return acc;
  }, {});

  const barChartData = Object.keys(categoryStats).map(catName => ({
    name: catName,
    "Quantity Stored": categoryStats[catName].count,
    "Capital Stored": Math.round(categoryStats[catName].value)
  }));

  const trendHistoryData = [
    { name: "Jul", Sales: 10200, Revenue: 21000 },
    { name: "Aug", Sales: 11400, Revenue: 24500 },
    { name: "Sep", Sales: 12100, Revenue: 29000 },
    { name: "Oct", Sales: 14500, Revenue: 34900 },
    { name: "Nov", Sales: 16800, Revenue: 41200 },
    { name: "Dec", Sales: 22100, Revenue: 49800 },
    { name: "Jan", Sales: 13200, Revenue: 31000 },
    { name: "Feb", Sales: 14100, Revenue: 33500 },
    { name: "Mar", Sales: 15900, Revenue: 38200 },
    { name: "Apr", Sales: 17800, Revenue: 44000 },
    { name: "May", Sales: 19100, Revenue: 48900 }
  ];

  // Calculated task progress for operational staff
  const completedTasksCount = dailyTasks.filter(t => t.done).length;
  const progressPercent = Math.round((completedTasksCount / dailyTasks.length) * 100);

  return (
    <div className="space-y-4 text-left max-w-7xl mx-auto font-sans text-[#111827]">
      
      {/* Dynamic Header bar */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-white p-4.5 rounded-xl border border-[#E5E7EB] shadow-sm gap-4">
        <div>
          <div className="flex items-center space-x-2.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h1 className="font-display font-medium text-lg font-bold text-[#111827] flex items-center space-x-3.5">
              <span>{user.name}'s Command Suite</span>
              <span className="text-[10px] font-mono font-bold uppercase py-0.5 px-2 tracking-wide font-mono rounded bg-blue-50 text-blue-800 border border-blue-200">
                {user.role === "warehouse_manager" ? "WAREHOUSE MGR" : user.role.toUpperCase()}
              </span>
            </h1>
          </div>
          <p className="text-[10px] text-[#6B7280] mt-1.5 font-mono uppercase tracking-wider">
            Active Security Node: {user.email} • Client ID SHA-{user.id.toUpperCase().slice(-5)}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleManualRefresh}
            className="bg-[#3B82F6] hover:bg-blue-700 active:scale-95 text-white font-bold px-3 py-1.5 text-xs rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer shadow-sm shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Telemetry Refresh</span>
          </button>
        </div>
      </div>

      {/* Simulated real-time server stream logs banner */}
      <div className="bg-[#1E293B] text-white p-3 rounded-lg flex flex-col md:flex-row justify-between md:items-center gap-3.5 font-mono text-[10px] leading-relaxed border border-slate-700">
        <div className="flex items-center space-x-2 shrink-0">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-slate-400 font-bold uppercase tracking-widest text-[9px]">Live WebSockets Stream</span>
        </div>
        <div className="grid grid-cols-1 md:flex items-center md:space-x-4 pl-2 overflow-hidden text-slate-300">
          {feedLogs.map((log, idx) => (
            <span key={idx} className={`truncate ${idx === 0 ? "text-emerald-400 font-semibold" : "opacity-45 text-slate-400"}`}>
              {idx === 0 ? "⚡" : "•"} {log}
            </span>
          ))}
        </div>
      </div>

      {/* ========================================================= */}
      {/* COMPLIANCE & SECURITY AUDIT TEST-BED DECK                 */}
      {/* ========================================================= */}
      <div className="bg-white border text-left border-gray-200 p-5 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-3.5 border-b pb-3.5 border-gray-150">
          <div>
            <div className="flex items-center space-x-1.5 text-blue-800">
              <ShieldAlert className="w-5 h-5 text-amber-500 animate-pulse animate-duration-1000" />
              <h3 className="font-bold text-gray-900 font-sans text-sm">RBAC Claims Compliance & API Sandbox</h3>
            </div>
            <p className="text-gray-500 text-[11px] font-medium leading-relaxed mt-1">
              Deliberately trigger restricted transactions from your active account profile (<span className="font-mono bg-gray-150 px-1 rounded uppercase font-bold text-slate-800">{user.role}</span>) to verify that the Express.js backend's middleware security shield rejects unauthorized calls with a formal <code className="bg-red-50 text-red-700 px-1 py-0.5 rounded font-mono font-semibold">403 Forbidden</code> response.
            </p>
          </div>
          <div className="shrink-0 flex items-center space-x-1 font-mono text-[10px] text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg border">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping mr-1" />
            <span className="font-bold uppercase text-[9px] tracking-wide text-[#047857]">Shield Status: Live Monitoring</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
          <button
            onClick={async () => {
              const res = await apiFetch("/api/users");
              if (res.ok) {
                const data = await res.json();
                alert(`SUCCESS [ADMIN CLEARANCE VALIDATED]: Retrieved ${data.length} master corporate users.`);
              }
            }}
            className="flex flex-col text-left justify-between bg-slate-50 hover:bg-slate-100 border rounded-xl p-3.5 cursor-pointer hover:border-gray-300 transition-all active:scale-[0.98]"
          >
            <div>
              <span className="text-[9px] uppercase font-mono font-bold bg-amber-50 rounded px-1.5 py-0.5 text-amber-800 border border-amber-200">Admin Only Route</span>
              <p className="font-semibold text-gray-800 mt-2">Query User Directory</p>
              <p className="text-[10px] text-[#6B7280] leading-relaxed mt-1">Attempts to fetch raw staff names and logins from server database.</p>
            </div>
            <span className="text-[10px] font-mono font-bold text-blue-600 mt-3 hover:underline">Challenge GET /api/users →</span>
          </button>

          <button
            onClick={async () => {
              const res = await apiFetch("/api/inventory/prod-east-01", { method: "DELETE" });
              if (res.ok) {
                onRefresh();
                alert("SUCCESS [ADMIN CLEARANCE VALIDATED]: SKU entry purged from database.");
              }
            }}
            className="flex flex-col text-left justify-between bg-slate-50 hover:bg-slate-100 border rounded-xl p-3.5 cursor-pointer hover:border-gray-300 transition-all active:scale-[0.98]"
          >
            <div>
              <span className="text-[9px] uppercase font-mono font-bold bg-amber-50 rounded px-1.5 py-0.5 text-amber-800 border border-amber-200">Admin Only Route</span>
              <p className="font-semibold text-gray-800 mt-2">Purge Catalog SKU Record</p>
              <p className="text-[10px] text-[#6B7280] leading-relaxed mt-1">Issues a DELETE request to scrub warehouse inventory items permanently.</p>
            </div>
            <span className="text-[10px] font-mono font-bold text-blue-600 mt-3 hover:underline">Challenge DELETE /api/inventory/:id →</span>
          </button>

          <button
            onClick={async () => {
              const res = await apiFetch("/api/reports/download?type=sales");
              if (res.ok) {
                alert("SUCCESS [ADMIN CLEARANCE VALIDATED]: CSV report stream buffer accepted.");
              }
            }}
            className="flex flex-col text-left justify-between bg-slate-50 hover:bg-slate-100 border rounded-xl p-3.5 cursor-pointer hover:border-gray-300 transition-all active:scale-[0.98]"
          >
            <div>
              <span className="text-[9px] uppercase font-mono font-bold bg-amber-50 rounded px-1.5 py-0.5 text-amber-800 border border-amber-200">Admin Only Route</span>
              <p className="font-semibold text-gray-800 mt-2">Report Valuation Stream</p>
              <p className="text-[10px] text-[#6B7280] leading-relaxed mt-1">Queries the billing engine to export CSV financials summaries.</p>
            </div>
            <span className="text-[10px] font-mono font-bold text-blue-600 mt-3 hover:underline">Challenge GET /api/reports/download →</span>
          </button>

          <button
            onClick={async () => {
              const res = await apiFetch("/api/shipments/transit-data-simulation", { method: "POST" });
              if (res.ok) {
                onRefresh();
                alert("SUCCESS [OPERATIONS CLEARANCE]: Dispatched transit cargo updates.");
              }
            }}
            className="flex flex-col text-left justify-between bg-slate-50 hover:bg-slate-100 border rounded-xl p-3.5 cursor-pointer hover:border-gray-300 transition-all active:scale-[0.98]"
          >
            <div>
              <span className="text-[9px] uppercase font-mono font-bold bg-purple-50 rounded px-1.5 py-0.5 text-purple-800 border border-purple-200">Admin / Manager</span>
              <p className="font-semibold text-gray-800 mt-2">Shift Live Cargo Progress</p>
              <p className="text-[10px] text-[#6B7280] leading-relaxed mt-1">Requests GPS coordinate updates of rolling vehicles. Blocked for Staff/Suppliers.</p>
            </div>
            <span className="text-[10px] font-mono font-bold text-blue-600 mt-3 hover:underline">Challenge POST /api/shipments... →</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* ROLE 1: ADMIN CONTROL DASHBOARD                           */}
      {/* ========================================================= */}
      {user.role === "admin" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-white border border-[#E5E7EB] p-4 rounded-xl relative overflow-hidden shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-mono text-[#6B7280] uppercase tracking-widest font-bold">Consolidated SKUs</p>
                  <h2 className="text-xl font-bold font-display text-[#111827] mt-2">
                    {summary.totalProducts} <span className="text-xs font-normal text-[#6B7280]">Lines</span>
                  </h2>
                </div>
                <div className="p-2.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-600">
                  <ShoppingBag className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-center text-[10px] text-[#6B7280] font-mono">
                <span className="text-emerald-600 font-bold mr-1">Active</span>
                <span>across 3 warehouse hubs</span>
              </div>
            </div>

            <div className="bg-white border border-[#E5E7EB] p-4 rounded-xl relative overflow-hidden shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-mono text-[#6B7280] uppercase tracking-widest font-bold">Safety Limit Alerts</p>
                  <h2 className="text-xl font-bold font-display text-red-500 mt-2">
                    {summary.lowStockItems} <span className="text-xs font-normal text-[#6B7280]">Critical</span>
                  </h2>
                </div>
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-100 text-red-500">
                  <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
                </div>
              </div>
              <div className="mt-3 flex items-center text-[10px] text-[#6B7280] font-mono">
                <span className="text-red-500 font-bold mr-1">Tackling</span>
                <span>safety threshold bounds</span>
              </div>
            </div>

            <div className="bg-white border border-[#E5E7EB] p-4 rounded-xl relative overflow-hidden shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-mono text-[#6B7280] uppercase tracking-widest font-bold">Shipments En Route</p>
                  <h2 className="text-xl font-bold font-display text-sky-600 mt-2">
                    {summary.pendingShipments} <span className="text-xs font-normal text-[#6B7280]">Transit Runs</span>
                  </h2>
                </div>
                <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-100 text-sky-600">
                  <Ship className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-center text-[10px] text-[#6B7280] font-mono">
                <span className="text-sky-600 font-bold mr-1">Automated PO</span>
                <span>cycles operational</span>
              </div>
            </div>

            <div className="bg-white border border-[#E5E7EB] p-4 rounded-xl relative overflow-hidden shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-[10px] font-mono text-[#6B7280] uppercase tracking-widest font-bold">Asset Capital Valuation</p>
                  <h2 className="text-xl font-bold font-display text-emerald-600 mt-2">
                    ${summary.totalValuation.toLocaleString()} <span className="text-[8px] font-mono text-slate-400 font-normal">USD</span>
                  </h2>
                </div>
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-center text-[10px] text-[#6B7280] font-mono">
                <span>Value: </span>
                <span className="text-emerald-650 font-bold ml-1">${summary.potentialRevenue.toLocaleString()} retail</span>
              </div>
            </div>

          </div>

          {/* Charts section identical details */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-[#111827]">Financial Velocity Overviews</h3>
                  <p className="text-[10px] text-[#6B7280] mt-0.5 font-bold">Consolidated multi-month yield progression ratios</p>
                </div>
                <div className="flex items-center space-x-3 text-[9px] text-[#6B7280] font-mono uppercase font-bold">
                  <div className="flex items-center"><span className="w-2.5 h-0.5 bg-[#10B981] mr-1" /><span>Rev</span></div>
                  <div className="flex items-center"><span className="w-2.5 h-0.5 bg-sky-500 mr-1" /><span>Sales</span></div>
                </div>
              </div>

              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendHistoryData} margin={{ top: 0, right: 5, left: -25, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={10} fontStyle="font-mono" axisLine={false} tickLine={false} />
                    <YAxis stroke="#9CA3AF" fontSize={10} fontStyle="font-mono" axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '8px', fontSize: '11px' }} />
                    <Area type="monotone" dataKey="Revenue" stroke="#10b981" strokeWidth={2} fillOpacity={0.04} fill="#10b981" />
                    <Area type="monotone" dataKey="Sales" stroke="#0ea5e9" strokeWidth={2} fillOpacity={0.04} fill="#0ea5e9" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-[#111827] mb-5">Warehouse Occupancy Rates</h3>
              <div className="space-y-4">
                {warehouses.map(wh => {
                  const itemsCount = products.filter(p => p.warehouseId === wh.id).reduce((sum, p) => sum + p.quantity, 0);
                  const util = Math.round(Math.min(99, (itemsCount / wh.capacity) * 100));
                  return (
                    <div key={wh.id} className="space-y-1.5 text-xs">
                      <div className="flex justify-between items-center font-bold">
                        <span>{wh.name}</span>
                        <span className="font-mono">{util}%</span>
                      </div>
                      <div className="w-full bg-gray-150 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-[#3B82F6] h-full" style={{ width: `${util}%` }} />
                      </div>
                      <div className="flex justify-between text-[10px] text-gray-500 font-mono">
                        <span>{itemsCount.toLocaleString()} units</span>
                        <span>Cap: {wh.capacity.toLocaleString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ADMIN ACTION: USER DIRECTORY & ACCESS CONTROL TABLE */}
          <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center pb-3 border-b border-[#E5E7EB] gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest font-mono text-[#111827] flex items-center space-x-2.5">
                  <Users className="w-4 h-4 text-[#3B82F6]" />
                  <span>Role-Based Access Control (RBAC) Console</span>
                </h3>
                <p className="text-[10px] text-gray-400 mt-1.5 font-bold">Enterprise user index directory authentication triggers</p>
              </div>

              {/* Settings Threshold */}
              <div className="flex items-center space-x-2 text-xs font-mono">
                <span className="text-gray-500 font-bold text-[10px]">SAFETY ALARM THRESHOLD:</span>
                <input 
                  type="number" 
                  value={sysSafetyThreshold} 
                  onChange={(e) => setSysSafetyThreshold(e.target.value)}
                  className="w-14 bg-[#F9FAFB] border border-[#E5E7EB] focus:border-blue-500 rounded px-1.5 py-0.5 text-center text-xs font-bold"
                />
                <span className="text-gray-500">%</span>
              </div>
            </div>

            {fetchingUsers ? (
              <p className="text-xs text-center py-6 font-mono font-bold text-gray-400">Querying security tokens...</p>
            ) : (
              <div className="overflow-x-auto text-xs">
                <table className="w-full">
                  <thead className="bg-[#F9FAFB] text-gray-500 font-mono text-[9px] uppercase tracking-wide font-bold">
                    <tr>
                      <th className="px-4 py-2.5 text-left font-bold">Operational User</th>
                      <th className="px-4 py-2.5 text-left font-bold">Email</th>
                      <th className="px-4 py-2.5 text-left font-bold">Active Role Permission</th>
                      <th className="px-4 py-2.5 text-left font-bold">Scope Context</th>
                      <th className="px-4 py-2.5 text-right font-bold pr-5">Alter Clearance Level</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-sans text-gray-900">
                    {usersList.map((usr) => (
                      <tr key={usr.id} className="hover:bg-gray-50/40 transition-colors">
                        <td className="px-4 py-2.5 font-bold flex items-center space-x-2">
                          <div className="w-6 h-6 rounded-md bg-[#F3F4F6] text-[#111827] font-mono text-[10px] font-bold flex items-center justify-center uppercase shrink-0">
                            {usr.name.slice(0, 2)}
                          </div>
                          <span>{usr.name}</span>
                        </td>
                        <td className="px-4 py-2.5 font-mono text-gray-500 text-[11px]">{usr.email}</td>
                        <td className="px-4 py-2.5 font-bold uppercase text-[10px] font-mono">
                          <span className={`px-2 py-0.5 rounded ${
                            usr.role === "admin" ? "bg-red-50 text-red-700" :
                            usr.role === "warehouse_manager" ? "bg-blue-50 text-blue-700" :
                            usr.role === "supplier" ? "bg-purple-50 text-purple-700" :
                            "bg-gray-50 text-gray-700"
                          }`}>
                            {usr.role}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[#6B7280] text-[10px] truncate max-w-xs">
                          {usr.role === "admin" && "Global Admin clearance (All warehouses)"}
                          {usr.role === "warehouse_manager" && `Scoped to Warehouse: ${usr.warehouseId || 'wh-east'}`}
                          {usr.role === "supplier" && `Scoped to Supplier ID: ${usr.supplierId || 'sup-apex'}`}
                          {usr.role === "staff" && `Logistics operations inside ${usr.warehouseId || 'wh-east'}`}
                        </td>
                        <td className="px-4 py-2.5 text-right pr-5 whitespace-nowrap">
                          {usr.email !== user.email ? (
                            <select
                              value={usr.role}
                              onChange={(e) => handleModifyUserRole(usr.id, e.target.value)}
                              className="bg-white border border-[#E5E7EB] text-gray-800 text-[10px] uppercase font-mono tracking-tight px-2 py-1 rounded"
                            >
                              <option value="admin">ADMIN</option>
                              <option value="warehouse_manager">MANAGER</option>
                              <option value="supplier">SUPPLIER</option>
                              <option value="staff">STAFF</option>
                            </select>
                          ) : (
                            <span className="text-[10px] font-mono text-gray-400 font-bold">PROTECTED (SELF)</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ROLE 2: WAREHOUSE MANAGER DASHBOARD                       */}
      {/* ========================================================= */}
      {user.role === "warehouse_manager" && (
        <div className="space-y-6">
          {/* Top Warehouse Details Banner */}
          <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <span className="text-[9px] uppercase font-mono text-gray-400 font-bold block mb-1">Managed Allocation</span>
              <h3 className="text-sm font-bold text-[#111827] flex items-center space-x-2">
                <WhIcon className="w-4 h-4 text-blue-600" />
                <span>{warehouses.find(w => w.id === activeWhId)?.name || "Facility Depot"}</span>
              </h3>
            </div>
            <div>
              <span className="text-[9px] uppercase font-mono text-gray-400 font-bold block mb-1">Geographic Coordinates</span>
              <p className="text-xs text-gray-700 font-bold font-mono">
                📍 {warehouses.find(w => w.id === activeWhId)?.location || "Global Terminal Grid"}
              </p>
            </div>
            <div>
              <span className="text-[9px] uppercase font-mono text-[#6B7280] font-extrabold block mb-1">Assigned Warehouse Node</span>
              <select 
                value={activeWhId} 
                onChange={(e) => setActiveWhId(e.target.value)}
                className="bg-white border border-[#E5E7EB] text-[#111827] text-[11px] font-bold py-0.5 px-3 rounded focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {warehouses.map(wh => (
                  <option key={wh.id} value={wh.id}>{wh.name} ({wh.code})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Warehouse stock overview panel */}
            <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-[#111827] border-b border-[#E5E7EB] pb-2">
                Facility Metrics Panel
              </h3>
              
              <div className="space-y-4">
                {/* Metric A: Live Facility Stored Amount */}
                <div className="p-3 bg-gray-50 border border-gray-100 rounded-lg">
                  <span className="text-[9px] font-mono text-[#6B7280] uppercase tracking-wide font-extrabold block">Consolidated Units Load</span>
                  <div className="flex justify-between items-end mt-1.5">
                    <span className="text-xl font-bold font-mono text-gray-900">
                      {products.filter(p => p.warehouseId === activeWhId).reduce((sum, p) => sum + p.quantity, 0).toLocaleString()}
                    </span>
                    <span className="text-[10px] text-[#6B7280] font-mono">
                      / {warehouses.find(w => w.id === activeWhId)?.capacity.toLocaleString()} cap
                    </span>
                  </div>
                </div>

                {/* Metric B: Low Stock Safety Warnings */}
                <div className="p-3 bg-red-50 border border-red-100 rounded-lg">
                  <span className="text-[9px] font-mono text-red-650 uppercase tracking-wide font-extrabold block">Safety Level Deviations</span>
                  <div className="flex justify-between items-end mt-1.5 leading-none">
                    <span className="text-xl font-bold font-mono text-red-650">
                      {products.filter(p => p.warehouseId === activeWhId && p.quantity <= p.reorderLevel).length}
                    </span>
                    <span className="text-[9px] font-mono text-red-650 font-bold">SKUs flagged low</span>
                  </div>
                </div>

                {/* Metric C: Allocation utilization */}
                <div>
                  <span className="text-[9px] font-mono text-[#6B7280] uppercase tracking-wide font-bold block mb-1">Facility Volume Load</span>
                  {(() => {
                    const loaded = products.filter(p => p.warehouseId === activeWhId).reduce((sum, p) => sum + p.quantity, 0);
                    const cap = warehouses.find(w => w.id === activeWhId)?.capacity || 100000;
                    const pct = Math.round((loaded / cap) * 100);
                    return (
                      <div className="space-y-1">
                        <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden border border-gray-200">
                          <div className="bg-[#3B82F6] h-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[10px] font-mono font-bold text-gray-500 float-right mt-1">{pct}% utilization</span>
                      </div>
                    );
                  })()}
                </div>

              </div>
            </div>

            {/* BARCODE / QR SCANNER SIMULATOR ELEMENT */}
            <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4 md:col-span-2">
              <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-[#111827] flex items-center space-x-2">
                <QrCode className="w-4 h-4 text-blue-600 animate-pulse" />
                <span>Simulated Laser Barcode Scanner Interface</span>
              </h3>

              <div className="space-y-2.5">
                <div className="flex space-x-3">
                  <select 
                    value={scanningSku} 
                    onChange={(e) => setScanningSku(e.target.value)}
                    className="flex-1 bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl px-3 py-2 cursor-pointer focus:outline-none"
                  >
                    <option value="">-- Choose registered SKU barcode to scan --</option>
                    {products.filter(p => p.warehouseId === activeWhId).map(p => (
                      <option key={p.id} value={p.sku}>{p.sku} ( {p.name} )</option>
                    ))}
                  </select>

                  <button
                    onClick={executeScanSimulator}
                    disabled={!scanningSku || scanning}
                    className="bg-[#3B82F6] hover:bg-blue-700 disabled:opacity-45 text-white text-xs font-bold px-4 rounded-xl cursor-pointer shadow-sm flex items-center space-x-1 whitespace-nowrap active:scale-95 transition-all"
                  >
                    <ScanLine className="w-4 h-4 text-white" />
                    <span>{scanning ? "Sweeping" : "Laser Scan"}</span>
                  </button>
                </div>

                {scanning && (
                  <div className="border border-blue-200 bg-blue-50/50 p-4 rounded-xl text-center space-y-2">
                    <div className="w-full bg-gray-200 h-1 rounded relative overflow-hidden">
                      <div className="bg-blue-500 h-full w-1/3 animate-ping" />
                    </div>
                    <span className="text-[10px] font-mono text-blue-800 font-bold animate-pulse uppercase tracking-widest leading-none block mt-2">Active scanning radar grid decoding symbology</span>
                  </div>
                )}

                {scanResult && !scanning && (
                  <div className="bg-[#F9FAFB] border border-[#E5E7EB] p-3.5 rounded-xl grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs animate-fade-in text-gray-900">
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-mono text-[#6B7280] font-bold block">Scan Result</span>
                      <p className="font-bold text-gray-900">{scanResult.name}</p>
                      <span className="text-[10px] font-mono text-blue-600 block leading-tight font-extrabold">{scanResult.sku}</span>
                      <span className="text-[10px] text-gray-500 block">Row placing: {scanResult.rowPosition || "Aisle G"}</span>
                    </div>

                    <div className="border-t sm:border-t-0 sm:border-l border-[#E5E7EB] pt-2 sm:pt-0 sm:pl-3.5 flex flex-col justify-between">
                      <div>
                        <span className="text-[9px] uppercase font-mono text-[#6B7280] font-bold block">Operations Intake</span>
                        <div className="flex items-center space-x-2 mt-1">
                          <input 
                            type="number" 
                            value={scanQtyDelta} 
                            onChange={(e) => setScanQtyDelta(e.target.value)}
                            className="w-16 bg-white border border-[#E5E7EB] rounded py-1 px-1.5 text-center text-xs font-bold"
                          />
                          <span className="text-[10px] text-gray-500">units</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 mt-4 sm:mt-0">
                        <button
                          onClick={() => handleScannerInventoryUpdate("add")}
                          className="flex-1 bg-emerald-55 bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200 active:scale-95 text-[10px] font-bold py-1.5 px-2 rounded-lg cursor-pointer transition-all"
                        >
                          Replenish (+{scanQtyDelta})
                        </button>
                        <button
                          onClick={() => handleScannerInventoryUpdate("set")}
                          className="flex-1 bg-blue-50 text-blue-800 border border-blue-300 hover:bg-blue-105 active:scale-95 text-[10px] font-bold py-1.5 px-2 rounded-lg cursor-pointer transition-all"
                        >
                          Manual Set
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {scanSuccessMsg && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3 py-2.5 rounded-xl block font-bold leading-normal">
                    ✓ {scanSuccessMsg}
                  </div>
                )}

              </div>
            </div>
          </div>

          {/* INTRA-WAREHOUSE STOCK TRANSFER SUBMISSION FORM */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-[#111827] flex items-center space-x-2">
                <Truck className="w-4 h-4 text-blue-600" />
                <span>Inter-Facility Stock Transfer Manifest</span>
              </h3>

              <form onSubmit={handleIntraTransferSubmit} className="space-y-3.5 text-xs text-gray-950">
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[9px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Origin dispatch hub</label>
                    <select 
                      value={transferOrigin} 
                      onChange={(e) => setTransferOrigin(e.target.value)}
                      className="w-full bg-[#F9FAFB] border border-[#E5E7EB] p-2.5 rounded-xl cursor-pointer font-bold focus:bg-white"
                    >
                      {warehouses.map(w => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Target destination hub</label>
                    <select 
                      value={transferDest} 
                      onChange={(e) => setTransferDest(e.target.value)}
                      className="w-full bg-[#F9FAFB] border border-[#E5E7EB] p-2.5 rounded-xl cursor-pointer font-bold focus:bg-white"
                    >
                      {warehouses.map(w => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3.5">
                  <div className="col-span-2">
                    <label className="block text-[9px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Transfer Item SKU</label>
                    <input 
                      type="text" 
                      value={transferSku}
                      onChange={(e) => setTransferSku(e.target.value)}
                      placeholder="POLY-BIO-452"
                      className="w-full bg-[#F9FAFB] border border-[#E5E7EB] p-2.5 rounded-xl focus:bg-white uppercase font-mono font-bold"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Request Volume</label>
                    <input 
                      type="number" 
                      value={transferQty}
                      onChange={(e) => setTransferQty(e.target.value)}
                      className="w-full bg-[#F9FAFB] border border-[#E5E7EB] p-2.5 rounded-xl focus:bg-white"
                      placeholder="500"
                      required
                    />
                  </div>
                </div>

                {transferError && (
                  <div className="bg-red-50 border border-red-200 text-red-800 p-2.5 rounded-xl font-bold">
                    ⚠️ {transferError}
                  </div>
                )}

                {transferSuccess && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-2.5 rounded-xl font-bold">
                    ✓ Stock Transfer scheduled! Outbound Logistics shipment dispatched en-route internally.
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#3B82F6] hover:bg-blue-700 text-white font-bold p-2.5 rounded-xl cursor-pointer transition-all active:scale-98 shadow-sm text-xs"
                >
                  Transmit Transfer Outbound Request
                </button>
              </form>
            </div>

            {/* DAMAGED GOODS REPORTER FORM */}
            <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-[#111827] flex items-center space-x-2">
                <MinusCircle className="w-4 h-4 text-red-500 animate-pulse" />
                <span>Declare Damaged Components Inventory write-off</span>
              </h3>

              <form onSubmit={handleDamageReportSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-[9px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Damaged Product SKU</label>
                  <select 
                    value={damageReportSku} 
                    onChange={(e) => setDamageReportSku(e.target.value)}
                    className="w-full bg-[#F9FAFB] border border-[#E5E7EB] p-2.5 rounded-xl cursor-pointer focus:bg-white font-mono font-bold"
                    required
                  >
                    <option value="">-- Choose item to declare damaged --</option>
                    {products.filter(p => p.warehouseId === activeWhId).map(p => (
                      <option key={p.id} value={p.sku}>{p.sku} (On hand: {p.quantity}) - {p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Damaged Units Volume</label>
                  <input
                    type="number"
                    value={damageReportQty}
                    onChange={(e) => setDamageReportQty(e.target.value)}
                    className="w-full bg-[#F9FAFB] border border-[#E5E7EB] p-2.5 rounded-xl"
                    placeholder="10"
                    required
                  />
                </div>

                {damageReportMsg && (
                  <div className={`p-2.5 rounded-xl font-bold ${damageReportMsg.startsWith("Error") ? "bg-red-50 border border-red-200 text-red-800" : "bg-emerald-50 border border-emerald-200 text-emerald-800"}`}>
                    {damageReportMsg}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-[#1E293B] hover:bg-slate-800 text-white font-bold p-2.5 rounded-xl cursor-pointer transition-all active:scale-98 text-xs"
                >
                  Submit Loss Declaration Check
                </button>
              </form>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ROLE 3: SUPPLIER CONTROL DASHBOARD                        */}
      {/* ========================================================= */}
      {user.role === "supplier" && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-[#E5E7EB]">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest font-mono text-[#111827]">Supplier Operations Center</h3>
                <p className="text-[10px] text-gray-400 mt-1.5 font-bold">Manage pending purchase orders and submit downlinks invoices</p>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-blue-50 text-blue-800 border border-blue-200 uppercase rounded">
                Associated Vendor: APEX POLYMERS
              </span>
            </div>

            {associatedShipments.length === 0 ? (
              <p className="text-xs text-center py-12 font-mono text-gray-500 font-bold">Zero active Purchase Orders assigned to Apex Polymers.</p>
            ) : (
              <div className="space-y-4">
                {associatedShipments.map((ship) => (
                  <div key={ship.id} className="bg-gray-50 border border-[#E5E7EB] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between text-xs gap-4 text-gray-900">
                    
                    <div className="space-y-1 max-w-sm">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-gray-950 font-mono tracking-tight text-[13px]">{ship.trackingNumber}</span>
                        <span className={`text-[8px] font-mono uppercase font-bold py-0.5 px-1.5 rounded ${
                          ship.status === "Delivered" ? "bg-emerald-50 text-emerald-800 border border-emerald-250" :
                          ship.status === "Transit" || ship.status === "Shipped" || ship.status === "In Transit" ? "bg-blue-50 text-blue-800 border border-blue-200" :
                          "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}>
                          {ship.status}
                        </span>
                      </div>
                      <p className="text-[#6B7280] font-sans leading-relaxed">
                        Cargo Product: <strong className="text-gray-900">{products.find(p => p.sku === ship.sku)?.name || ship.sku}</strong> ({ship.quantity.toLocaleString()} units)
                      </p>
                      <span className="text-[10px] font-mono text-gray-400 block font-bold">Origin: {ship.origin} ➔ Target: {ship.destination}</span>
                    </div>

                    {/* Progress slider bar */}
                    <div className="flex-1 max-w-xs space-y-1">
                      <span className="text-[9px] font-mono text-gray-500 font-bold uppercase">Transit Completion</span>
                      <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden border">
                        <div className="bg-[#3B82F6] h-full" style={{ width: `${ship.pathProgress}%` }} />
                      </div>
                      <span className="text-[9px] font-mono text-[#6B7280] font-bold float-right">{ship.pathProgress}% Completed</span>
                    </div>

                    {/* Step operational controls */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 shrink-0">
                      {ship.status !== "Delivered" && (
                        <button
                          onClick={() => handleStepDeliveryStatus(ship.id, ship.status)}
                          className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-bold px-3.5 py-2 rounded-lg cursor-pointer flex items-center space-x-2 text-[11px] h-fit shrink-0 transition-all text-center justify-center align-middle"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Advance Ship Status</span>
                        </button>
                      )}

                      {/* PDF Invoice simulator */}
                      <div>
                        {activeUploadShipment === ship.id && uploadProgress !== null ? (
                          <div className="w-48 bg-slate-100 p-2.5 rounded-lg border text-center space-y-1.5 animate-pulse">
                            <span className="text-[9px] font-mono uppercase block text-blue-600 font-bold leading-none">Uploading Invoice Document</span>
                            <div className="w-full bg-gray-250 h-1 rounded overflow-hidden">
                              <div className="bg-blue-600 h-full" style={{ width: `${uploadProgress}%` }} />
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <input 
                              type="text" 
                              placeholder="Invoice ref #" 
                              value={activeUploadShipment === ship.id ? invoiceRefNum : ""}
                              onChange={(e) => {
                                setActiveUploadShipment(ship.id);
                                setInvoiceRefNum(e.target.value);
                              }}
                              className="w-24 bg-white border border-[#E5E7EB] rounded p-1 text-[11px] font-mono"
                            />
                            <button
                              onClick={() => simulateInvoiceSubmit(ship.id)}
                              disabled={!invoiceRefNum || activeUploadShipment !== ship.id}
                              className="bg-[#1E293B] hover:bg-slate-850 disabled:opacity-45 text-white font-bold p-1 px-2.5 rounded text-[11px] cursor-pointer flex items-center space-x-1"
                            >
                              <UploadCloud className="w-3.5 h-3.5 text-white" />
                              <span>Invoiced</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                ))}

                {invoicedOkMsg && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3.5 py-2.5 rounded-xl font-bold block animate-fade-in">
                    ✓ {invoicedOkMsg}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ROLE 4: STAFF OPERATIONS DASHBOARD                        */}
      {/* ========================================================= */}
      {user.role === "staff" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Staff Task Checklist Panel */}
            <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4 lg:col-span-2">
              <div className="flex justify-between items-center pb-2 border-b border-[#E5E7EB]">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-[#111827]">Aisle Duty Task Checklist</h3>
                  <p className="text-[10px] text-gray-500 font-bold mt-1">Manual inventory checklists assigned to your active Shift Node</p>
                </div>
                <span className="text-[10px] font-mono font-bold bg-[#EFF6FF] border border-[#BFDBFE] text-blue-800 py-0.5 px-2 rounded-full float-right">
                  {progressPercent}% Complete
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden border">
                <div className="bg-emerald-55 bg-emerald-500 h-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
              </div>

              <div className="space-y-3 pt-2 text-xs text-gray-900">
                {dailyTasks.map(t => (
                  <button
                    key={t.id}
                    onClick={() => handleTaskToggle(t.id)}
                    className="w-full bg-gray-50 hover:bg-gray-105/70 border border-[#E5E7EB] p-3 rounded-xl flex items-center space-x-3 cursor-pointer text-left transition-all leading-normal text-slate-800 font-semibold"
                  >
                    {t.done ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-gray-400 shrink-0" />
                    )}
                    <span className={t.done ? "line-through text-gray-400" : ""}>{t.text}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick stock tweak tool and damaged reporter sidebar */}
            <div className="space-y-6">
              
              {/* Tool A: Rapid Stock Adjustment */}
              <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-[#111827] border-b border-[#E5E7EB] pb-2">
                  Rapid Intake Update
                </h3>

                <div className="space-y-3.5 text-xs text-gray-950">
                  <div>
                    <label className="block text-[9px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Select target item</label>
                    <select 
                      value={quickIntakeSku} 
                      onChange={(e) => setQuickIntakeSku(e.target.value)}
                      className="w-full bg-[#F9FAFB] border border-[#E5E7EB] p-2 rounded-lg cursor-pointer font-bold focus:bg-white text-xs"
                    >
                      <option value="">-- Choose SKU --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.sku}>{p.sku} (On-hand: {p.quantity})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[9px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Adjustment value (+/-)</label>
                    <input 
                      type="number" 
                      value={quickIntakeQty}
                      onChange={(e) => setQuickIntakeQty(e.target.value)}
                      className="w-full bg-[#F9FAFB] border border-[#E5E7EB] p-2 rounded-lg focus:bg-white"
                      placeholder="50"
                    />
                  </div>

                  {quickIntakeMsg && (
                    <div className="bg-emerald-50 border border-emerald-250 text-emerald-800 p-2 rounded-lg font-bold">
                      ✓ {quickIntakeMsg}
                    </div>
                  )}

                  <button
                    onClick={async () => {
                      if (!quickIntakeSku) return;
                      const matched = products.find(p => p.sku === quickIntakeSku);
                      if (!matched) return;
                      try {
                        const nextQty = matched.quantity + (Number(quickIntakeQty) || 0);
                        const res = await apiFetch(`/api/inventory/${matched.id}`, {
                          method: "PUT",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ quantity: nextQty })
                        });
                        if (res.ok) {
                          setQuickIntakeMsg(`Successfully updated SKU ${quickIntakeSku} quantity to ${nextQty}!`);
                          setQuickIntakeSku("");
                          onRefresh();
                        }
                      } catch (e) {
                        console.error(e);
                      }
                    }}
                    disabled={!quickIntakeSku}
                    className="w-full bg-[#3B82F6] hover:bg-blue-700 disabled:opacity-45 text-white font-bold p-2.5 rounded-lg text-xs cursor-pointer transition-all shrink-0 font-medium"
                  >
                    Commit Stock Intake
                  </button>
                </div>
              </div>

              {/* Tool B: Loss Declaring Panel */}
              <div className="bg-white border border-[#E5E7EB] p-5 rounded-xl shadow-xs space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider font-mono text-[#111827] border-b border-[#E5E7EB] pb-2">
                  Declare Damaged Stock
                </h3>

                <form onSubmit={handleDamageReportSubmit} className="space-y-3.5 text-xs text-gray-950">
                  <div>
                    <label className="block text-[9px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Declare damaged SKU</label>
                    <select 
                      value={damageReportSku} 
                      onChange={(e) => setDamageReportSku(e.target.value)}
                      className="w-full bg-[#F9FAFB] border border-[#E5E7EB] p-2 rounded-lg cursor-pointer focus:bg-white font-mono font-bold"
                      required
                    >
                      <option value="">-- Choose target --</option>
                      {products.map(p => (
                        <option key={p.id} value={p.sku}>{p.sku} ( {p.name} )</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Qty damaged</label>
                      <input 
                        type="number" 
                        value={damageReportQty}
                        onChange={(e) => setDamageReportQty(e.target.value)}
                        className="w-full bg-[#F9FAFB] border border-[#E5E7EB] p-2 rounded-lg focus:bg-white"
                        placeholder="10"
                        required
                      />
                    </div>
                    
                    <div className="flex items-end">
                      <button
                        type="submit"
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-bold p-2 rounded-lg cursor-pointer text-xs"
                      >
                        Submit Declared Loss
                      </button>
                    </div>
                  </div>

                  {damageReportMsg && (
                    <div className={`p-2.5 rounded font-bold text-[11px] leading-relaxed ${damageReportMsg.startsWith("Error") ? "bg-red-50 border border-red-200 text-red-800" : "bg-emerald-50 border border-emerald-250 text-emerald-800"}`}>
                      {damageReportMsg}
                    </div>
                  )}
                </form>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
