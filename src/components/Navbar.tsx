/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { 
  Bell, Layers, LogOut, ShieldAlert, Barcode, 
  HelpCircle, RefreshCw, Layers2, User, CheckCircle, Database
} from "lucide-react";
import { User as UserType, Alert } from "../types.ts";

interface NavbarProps {
  user: UserType;
  currentTab: string;
  onChangeTab: (tab: string) => void;
  onLogout: () => void;
  alerts: Alert[];
  onRefreshAlerts: () => void;
  onResolveAlert: (id: string) => void;
}

export default function Navbar({ 
  user, 
  currentTab, 
  onChangeTab, 
  onLogout, 
  alerts, 
  onRefreshAlerts,
  onResolveAlert
}: NavbarProps) {
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const activeAlerts = alerts.filter(a => !a.resolved);

  const sections = [
    {
      title: "Operational",
      items: [
        { id: "dashboard", label: "Dashboard", icon: Layers2, roles: ["admin", "warehouse_manager", "supplier", "staff"] },
        { id: "inventory", label: "Inventory Master", icon: Barcode, roles: ["admin", "warehouse_manager", "staff"] },
        { id: "shipments", label: "Warehouse Logistics", icon: Layers, roles: ["admin", "warehouse_manager", "supplier", "staff"] }
      ]
    },
    {
      title: "AI & Analytics",
      items: [
        { id: "forecasting", label: "Demand Forecast", icon: HelpCircle, roles: ["admin", "warehouse_manager"], isAlphaBeta: "BETA" },
        { id: "suppliers", label: "Supplier Intelligence", icon: User, roles: ["admin", "warehouse_manager", "supplier"] }
      ]
    },
    {
      title: "System",
      items: [
        { id: "logs", label: "User Access Audit", icon: ShieldAlert, roles: ["admin"] },
        { id: "architecture", label: "System Blueprint", icon: Database, roles: ["admin"] }
      ]
    }
  ];

  const handleResolve = (id: string) => {
    onResolveAlert(id);
  };

  return (
    <aside className="w-[220px] bg-[#F9FAFB] border-r border-[#E5E7EB] flex flex-col justify-between shrink-0 font-sans z-30 text-gray-700 select-none">
      
      {/* Top Banner Branding */}
      <div>
        <div className="h-16 flex items-center px-5 border-b border-[#E5E7EB]">
          <div className="font-display font-bold text-[#111827] text-[16px] tracking-tight uppercase font-mono">
            SmartNexus <span className="text-blue-600 font-light ml-0.5 italic lowercase">core</span>
          </div>
        </div>
 
        {/* User Card */}
        <div className="p-3 mx-3 my-4 bg-white rounded-xl border border-[#E5E7EB] flex items-center space-x-3 shadow-xs">
          <div className="w-8 h-8 rounded bg-[#F3F4F6] border border-[#E5E7EB] text-gray-900 font-bold flex items-center justify-center text-xs uppercase shrink-0 font-mono">
            {user.name.slice(0, 2)}
          </div>
          <div className="text-left overflow-hidden">
            <span className="font-sans text-[11px] font-bold text-[#111827] block truncate leading-tight">
              {user.name}
            </span>
            <div className="flex items-center mt-1 space-x-1.5">
              <span className="text-[8px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE] font-bold">
                {user.role === "warehouse_manager" ? "MANAGER" : user.role.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Link navigation */}
        <div className="space-y-4">
          {sections.map((section) => {
            const visibleItems = section.items.filter(item => item.roles.includes(user.role));
            if (visibleItems.length === 0) return null;

            return (
              <div key={section.title}>
                <div className="px-5 py-2 text-[9px] uppercase tracking-wider font-extrabold text-[#6B7280]">
                  {section.title}
                </div>
                <nav className="px-2.5 space-y-0.5">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentTab === item.id;
                    return (
                      <button
                      key={item.id}
                      onClick={() => onChangeTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-left text-[12px] cursor-pointer transition-all ${
                        isActive
                          ? "bg-[#3B82F6] text-white font-bold shadow-xs"
                          : "text-[#4B5563] hover:bg-[#F3F4F6] hover:text-[#111827]"
                      }`}
                    >
                        <div className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-[#9CA3AF]"}`} />
                          <span className={isActive ? "font-bold" : "font-semibold"}>{item.label}</span>
                        </div>
                        {item.isAlphaBeta && (
                          <span className={`text-[8px] px-1 rounded font-bold ${isActive ? "bg-white/20 text-white" : "bg-blue-100 text-blue-850"}`}>{item.isAlphaBeta}</span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer controls & alerts panel */}
      <div className="p-3 border-t border-[#E5E7EB] space-y-2">
        
        {/* Dynamic Alerts notification dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotificationMenu(!showNotificationMenu)}
            className="w-full bg-white hover:bg-gray-50 text-[#111827] px-3 py-1.5 rounded-xl text-xs flex items-center justify-between border border-[#E5E7EB] cursor-pointer shadow-xs font-bold"
          >
            <div className="flex items-center space-x-2">
              <Bell className="w-4 h-4 text-blue-600 animate-pulse" />
              <span className="font-bold text-[10px] text-[#374151]">System Warnings</span>
            </div>
            {activeAlerts.length > 0 ? (
              <span className="bg-red-600 text-white text-[9px] font-mono px-1.5 py-0.5 rounded-full font-bold">
                {activeAlerts.length}
              </span>
            ) : (
              <span className="text-[9px] text-[#6B7280] uppercase font-mono font-bold">Clean</span>
            )}
          </button>

          {/* Expanded dropdown absolute stack */}
          {showNotificationMenu && (
            <div className="absolute bottom-12 left-0 right-0 max-h-80 overflow-y-auto bg-white border border-[#E5E7EB] rounded-xl shadow-xl p-3 space-y-2 z-50 text-left scrollbar-thin">
              <div className="flex justify-between items-center pb-2 border-b border-[#E5E7EB] mb-2">
                <span className="text-xs font-bold text-gray-900 uppercase font-mono">Alert Center</span>
                <button 
                  onClick={onRefreshAlerts}
                  className="text-gray-500 hover:text-black cursor-pointer"
                  title="Check telemetry triggers"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {activeAlerts.length === 0 ? (
                <div className="text-center py-4 text-[#6B7280] text-xs">
                  Zero threshold violations triggered.
                </div>
              ) : (
                activeAlerts.map(alt => (
                  <div key={alt.id} className="bg-gray-50 border border-[#E5E7EB] p-2.5 rounded-lg flex flex-col justify-between">
                    <p className="text-[11px] leading-relaxed text-[#374151]">{alt.message}</p>
                    <div className="flex justify-between items-center mt-2 pt-1 border-t border-[#E5E7EB]">
                      <span className="text-[9px] font-mono text-[#6B7280] leading-normal font-bold">
                        {new Date(alt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <button
                        onClick={() => handleResolve(alt.id)}
                        className="text-[10px] font-bold text-red-600 hover:text-red-700 cursor-pointer flex items-center space-x-1"
                      >
                        <CheckCircle className="w-3 h-3 text-red-600" />
                        <span>Acknowledge</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Global Exit */}
        <button
          onClick={onLogout}
          className="w-full hover:bg-red-50 text-red-600 hover:text-red-750 px-3 py-1.5 rounded-xl text-xs flex items-center space-x-3 transition-colors cursor-pointer border border-transparent hover:border-red-100 font-bold"
        >
          <LogOut className="w-4 h-4 shrink-0 text-red-600" />
          <span className="font-bold text-[10px]">Exit Console Node</span>
        </button>
      </div>

    </aside>
  );
}
