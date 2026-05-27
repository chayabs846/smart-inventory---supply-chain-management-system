/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { User, Product, Warehouse, Supplier, Shipment, ActivityLog, Alert, Session } from "./types.ts";
import AuthView from "./components/AuthView.tsx";
import Navbar from "./components/Navbar.tsx";
import DashboardView from "./components/DashboardView.tsx";
import InventoryView from "./components/InventoryView.tsx";
import ForecastView from "./components/ForecastView.tsx";
import SupplierView from "./components/SupplierView.tsx";
import ShipmentView from "./components/ShipmentView.tsx";
import LogsView from "./components/LogsView.tsx";
import ArchitectureView from "./components/ArchitectureView.tsx";
import SecurityBreachOverlay from "./components/SecurityBreachOverlay.tsx";
import { ShieldAlert, LogOut, CheckCircle2 } from "lucide-react";
import { apiFetch, setSecurityBreachCallback } from "./lib/api.ts";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentTab, setCurrentTab] = useState<string>("dashboard");
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [securityBreach, setSecurityBreach] = useState<any | null>(null);

  // Core system states
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  // Telemetry loop statuses
  const [systemSyncing, setSystemSyncing] = useState(false);
  const [globalBanner, setGlobalBanner] = useState<string | null>(null);

  // Globally register security breach handler
  useEffect(() => {
    setSecurityBreachCallback((breach) => {
      setSecurityBreach(breach);
    });
    return () => {
      setSecurityBreachCallback(null);
    };
  }, []);

  // Authenticate session check on mount
  useEffect(() => {
    const cachedUser = localStorage.getItem("nexus_session_user");
    const cachedToken = localStorage.getItem("nexus_session_token");
    if (cachedUser && cachedToken) {
      try {
        const parsed = JSON.parse(cachedUser);
        setCurrentUser(parsed);
        setAuthToken(cachedToken);
      } catch (e) {
        console.error("Session trace corrupted");
      }
    }
  }, []);

  const handleLoginSuccess = (session: Session) => {
    const user = session.user;
    localStorage.setItem("nexus_session_user", JSON.stringify(user));
    localStorage.setItem("nexus_session_token", session.token);
    setCurrentUser(user);
    setAuthToken(session.token);
    
    // Standard entry view depends on the role specifications
    if (user.role === "supplier") {
      setCurrentTab("suppliers");
    } else {
      setCurrentTab("dashboard");
    }
    triggerGlobalBanner(`Authorized Node Live: welcome back, Inspector ${user.name}!`);
  };

  const handleLogout = () => {
    localStorage.removeItem("nexus_session_user");
    localStorage.removeItem("nexus_session_token");
    setCurrentUser(null);
    setAuthToken(null);
    setCurrentTab("dashboard");
  };

  const safeLoadJson = async <T,>(res: Response, fallback: T): Promise<T> => {
    try {
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        return await res.json();
      }
      const text = await res.text();
      return JSON.parse(text);
    } catch (e) {
      console.warn(`Safe JSON fallback triggered for ${res.url}`, e);
      return fallback;
    }
  };

  // Synchronise full state mapping from server
  const syncSystemState = async () => {
    if (!currentUser) return;
    setSystemSyncing(true);

    try {
      const [pRes, wRes, sRes, shRes, actRes, alRes] = await Promise.all([
        apiFetch("/api/inventory"),
        apiFetch("/api/warehouses"),
        apiFetch("/api/suppliers"),
        apiFetch("/api/shipments"),
        apiFetch("/api/activities"),
        apiFetch("/api/alerts")
      ]);

      if (pRes.ok) {
        const data = await safeLoadJson(pRes, null);
        if (data) setProducts(data);
      }
      if (wRes.ok) {
        const data = await safeLoadJson(wRes, null);
        if (data) setWarehouses(data);
      }
      if (sRes.ok) {
        const data = await safeLoadJson(sRes, null);
        if (data) setSuppliers(data);
      }
      if (shRes.ok) {
        const data = await safeLoadJson(shRes, null);
        if (data) setShipments(data);
      }
      if (actRes.ok) {
        const data = await safeLoadJson(actRes, null);
        if (data) setActivities(data);
      }
      if (alRes.ok) {
        const data = await safeLoadJson(alRes, null);
        if (data) setAlerts(data);
      }

    } catch (err) {
      console.error("Synchronization cycle interrupted", err);
    } finally {
      setSystemSyncing(false);
    }
  };

  useEffect(() => {
    syncSystemState();
  }, [currentUser]);

  // Handle Dynamic Automated PO generation from Forecast Module
  const handleTriggerReplenishment = async (sku: string, qty: number) => {
    try {
      const productObj = products.find(p => p.sku === sku);
      const targetWarehouse = productObj?.warehouseId || "wh-east";
      const targetSupplier = productObj?.supplierId || "sup-apex";

      // 5 days from today
      const deliveryDate = new Date();
      deliveryDate.setDate(deliveryDate.getDate() + 5);

      const res = await apiFetch("/api/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sku,
          quantity: qty,
          warehouseId: targetWarehouse,
          supplierId: targetSupplier,
          origin: "Factory Depot Center",
          destination: targetWarehouse === "wh-west" ? "Oakland terminal Gateway" : "Dallas Intake Yard",
          carrier: "PrimeTech Carriers",
          estimatedDelivery: deliveryDate.toISOString().split("T")[0]
        })
      });

      if (res.ok) {
        syncSystemState();
        triggerGlobalBanner(`Success: Auto replenishment PO of ${qty} items dispatched en-route!`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleResolveAlert = async (id: string) => {
    try {
      const res = await apiFetch(`/api/alerts/${id}/resolve`, {
        method: "POST"
      });
      if (res.ok) {
        syncSystemState();
        triggerGlobalBanner("Alarm cleared successfully.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const triggerGlobalBanner = (msg: string) => {
    setGlobalBanner(msg);
    setTimeout(() => {
      setGlobalBanner(null);
    }, 4500);
  };

  // Render sub-components based on active navigation item
  const renderActiveView = () => {
    if (!currentUser) return null;

    switch (currentTab) {
      case "dashboard":
        return (
          <DashboardView 
            user={currentUser}
            products={products} 
            warehouses={warehouses} 
            activities={activities} 
            onRefresh={syncSystemState} 
          />
        );
      case "inventory":
        return (
          <InventoryView 
            products={products} 
            warehouses={warehouses} 
            suppliers={suppliers} 
            onRefresh={syncSystemState} 
            userRole={currentUser.role}
          />
        );
      case "forecasting":
        return (
          <ForecastView 
            products={products} 
            onTriggerReplenishment={handleTriggerReplenishment} 
          />
        );
      case "suppliers":
        return (
          <SupplierView 
            suppliers={suppliers} 
            onRefresh={syncSystemState} 
            userRole={currentUser.role}
          />
        );
      case "shipments":
        return (
          <ShipmentView 
            shipments={shipments} 
            warehouses={warehouses} 
            products={products} 
            suppliers={suppliers} 
            onRefresh={syncSystemState} 
            userRole={currentUser.role}
          />
        );
      case "logs":
        if (currentUser.role !== "admin") {
          return (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-8 rounded-2xl flex flex-col items-center space-y-2">
              <ShieldAlert className="w-8 h-8 text-red-500" />
              <h2 className="font-bold text-sm">Security clearance required</h2>
              <p className="text-xs text-slate-500">Only Administrator level accounts are authorized to watch the audit ledger traces.</p>
            </div>
          );
        }
        return (
          <LogsView 
            activities={activities} 
            onRefresh={syncSystemState} 
          />
        );
      case "architecture":
        return (
          <ArchitectureView />
        );
      default:
        return (
          <div className="text-slate-500 text-xs font-mono">
            View Node mapping lost. Contact Nexus supervisor.
          </div>
        );
    }
  };

  // Route layout if session is missing
  if (!currentUser) {
    return (
      <div className="w-full min-h-screen bg-[#F3F4F6] text-[#111827] flex items-center justify-center font-sans select-none">
        <AuthView onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-[#F3F4F6] text-[#111827] flex overflow-hidden font-sans select-text relative">
      
      {/* Global Toast Banner floating at the top of the interface */}
      {globalBanner && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-white border border-[#E5E7EB] px-5 py-3 rounded-xl shadow-xl flex items-center space-x-3 max-w-sm w-full animate-fade-in leading-snug">
          <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
          <span className="text-xs font-semibold text-[#111827]">{globalBanner}</span>
        </div>
      )}

      {/* Access Denied / Security Policy Warning overlay */}
      {securityBreach && (
        <SecurityBreachOverlay 
          breachInfo={securityBreach} 
          onDismiss={() => setSecurityBreach(null)} 
        />
      )}

      {/* Main left navigation layout panel */}
      <Navbar 
        user={currentUser} 
        currentTab={currentTab} 
        onChangeTab={setCurrentTab} 
        onLogout={handleLogout} 
        alerts={alerts}
        onRefreshAlerts={syncSystemState}
        onResolveAlert={handleResolveAlert}
      />

      {/* Primary content area panel */}
      <main className="flex-1 min-w-0 bg-[#F3F4F6] p-4 md:p-5 overflow-y-auto max-h-screen scrollbar-thin">
        {renderActiveView()}
      </main>

    </div>
  );
}
