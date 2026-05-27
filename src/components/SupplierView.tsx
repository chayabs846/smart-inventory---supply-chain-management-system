/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Users, Plus, Mail, Phone, MapPin, 
  Trash2, ShieldCheck, DollarSign, Award, ThumbsUp, RefreshCw 
} from "lucide-react";
import { Supplier } from "../types.ts";
import { apiFetch } from "../lib/api.ts";

interface SupplierViewProps {
  suppliers: Supplier[];
  onRefresh: () => void;
  userRole: string;
}

export default function SupplierView({ suppliers, onRefresh, userRole }: SupplierViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    contact: "",
    address: "",
    category: "Raw Materials",
    rating: "4.5"
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch("/api/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowAddModal(false);
        onRefresh();
        setFormData({
          name: "",
          email: "",
          contact: "",
          address: "",
          category: "Raw Materials",
          rating: "4.5"
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePaymentStatus = async (id: string, current: string) => {
    if (userRole === "supplier") return; // Suppliers cannot toggle their own payment status (role-based security!)
    
    // Rotate safe statuses
    const states: ("paid" | "pending" | "overdue")[] = ["paid", "pending", "overdue"];
    const currentIdx = states.indexOf(current as any);
    const nextStatus = states[(currentIdx + 1) % states.length];

    try {
      const res = await apiFetch(`/api/suppliers/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: nextStatus })
      });
      if (res.ok) {
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 text-left max-w-7xl mx-auto font-sans text-gray-900">
      
      {/* Title section controls mapping */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-white p-5 rounded-2xl border border-[#E5E7EB] gap-4 whitespace-normal shadow-xs">
        <div>
          <h1 className="font-display font-bold text-gray-950 text-[18px] tracking-tight leading-none uppercase font-mono">
            Supplier & Partnerships Hub
          </h1>
          <p className="text-[10px] text-gray-500 mt-2 font-mono uppercase tracking-widest font-bold">
            SLA performance scoring • Procurement Pipelines • Vendor Risk audits
          </p>
        </div>

        {userRole !== "supplier" && userRole !== "staff" && (
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-[#3B82F6] hover:bg-blue-700 active:scale-95 text-white font-bold px-4 py-2 text-xs rounded-xl flex items-center space-x-2 transition-all cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4 text-white" />
            <span className="font-bold">Affiliate New Partner</span>
          </button>
        )}
      </div>

      {/* Aggregate metrics header cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Metric A */}
        <div className="bg-white border border-[#E5E7EB] p-4.5 rounded-2xl flex items-center justify-between shadow-xs">
          <div>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold">Affiliated Nodes</p>
            <h3 className="text-xl font-bold font-mono text-gray-900 mt-1.5">{suppliers.length} active</h3>
          </div>
          <div className="p-3 bg-purple-50 border border-purple-200 text-purple-600 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Metric B */}
        <div className="bg-white border border-[#E5E7EB] p-4.5 rounded-2xl flex items-center justify-between shadow-xs">
          <div>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold">Average SLA composite</p>
            <h3 className="text-xl font-bold font-mono text-emerald-600 mt-1.5">
              {Math.round(suppliers.reduce((a, b) => a + b.performanceScore, 0) / (suppliers.length || 1))}%
            </h3>
          </div>
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
        </div>

        {/* Metric C */}
        <div className="bg-white border border-[#E5E7EB] p-4.5 rounded-2xl flex items-center justify-between shadow-xs">
          <div>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold">Critical Payment risk</p>
            <h3 className="text-xl font-bold font-mono text-red-650 mt-1 text-red-605 text-red-600">
              {suppliers.filter(s => s.paymentStatus === "overdue").length} overdue
            </h3>
          </div>
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Grid listing suppliers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {suppliers.map((sup) => {
          
          let statColor = "bg-emerald-50 text-emerald-700 border border-emerald-250 font-bold";
          if (sup.paymentStatus === "pending") statColor = "bg-amber-50 text-amber-700 border border-amber-250 font-bold";
          if (sup.paymentStatus === "overdue") statColor = "bg-red-50 text-red-700 border border-red-250 font-bold";

          // Rating stars visual array
          const stars = [];
          for (let i = 1; i <= 5; i++) {
            stars.push(
              <span key={i} className={`text-sm ${i <= Math.round(sup.rating) ? "text-amber-500" : "text-gray-300"}`}>
                ★
              </span>
            );
          }

          return (
            <div key={sup.id} className="bg-white border border-[#E5E7EB] rounded-2xl p-6 flex flex-col justify-between space-y-4 relative whitespace-normal shadow-xs text-[#111827]">
              
              {/* Card top */}
              <div className="flex justify-between items-start">
                <div className="space-y-1 pr-4 truncate flex-1 leading-tight text-left">
                  <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded bg-gray-50 text-gray-600 border border-[#E5E7EB] max-w-max font-bold">
                    {sup.category}
                  </span>
                  <h3 className="text-sm font-semibold text-gray-900 mt-2 truncate leading-tight">
                    {sup.name}
                  </h3>
                  <div className="flex items-center space-x-1 mt-1">
                    {stars}
                    <span className="text-[10px] font-mono font-bold text-gray-500 ml-1">({sup.rating.toFixed(1)})</span>
                  </div>
                </div>

                <div className="shrink-0 text-right space-y-1 font-mono">
                  <span className="text-[8px] uppercase tracking-wider text-gray-500 font-bold block">performance score</span>
                  <span className="text-base font-bold text-gray-950 block">{sup.performanceScore}%</span>
                </div>
              </div>

              {/* Slider meter for performance score details */}
              <div className="space-y-1.5">
                <div className="w-full bg-[#F3F4F6] rounded-full h-1.5 overflow-hidden border border-[#E5E7EB]">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${
                      sup.performanceScore >= 90 ? "bg-emerald-500" : (sup.performanceScore >= 75 ? "bg-amber-500" : "bg-red-500")
                    }`} 
                    style={{ width: `${sup.performanceScore}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[9px] font-mono text-gray-550 font-bold">
                  <span>SLA Minimum: 75%</span>
                  <span>Composite Assessment Score</span>
                </div>
              </div>

              {/* Central attributes listing */}
              <div className="bg-[#F9FAFB] rounded-xl border border-[#E5E7EB] p-4 text-[11px] space-y-2 text-[#374151] font-mono leading-relaxed">
                <div className="flex items-center space-x-2">
                  <Mail className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
                  <span className="truncate font-semibold">{sup.email}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
                  <span className="font-semibold">{sup.contact}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-3.5 h-3.5 text-[#6B7280] shrink-0" />
                  <span className="truncate font-semibold">{sup.address}</span>
                </div>
              </div>

              {/* Action nodes bottom */}
              <div className="flex justify-between items-center pt-3 border-t border-[#E5E7EB]">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-gray-500 uppercase block leading-none font-semibold">Financial Status</span>
                  
                  {userRole !== "supplier" && userRole !== "staff" ? (
                    <button
                      onClick={() => handleTogglePaymentStatus(sup.id, sup.paymentStatus)}
                      className={`px-2 py-1 rounded text-[10px] font-bold font-mono uppercase border cursor-pointer select-none transition-colors ${statColor}`}
                      title="Toggle billing state"
                    >
                      💳 {sup.paymentStatus}
                    </button>
                  ) : (
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase border ${statColor}`}>
                      💳 {sup.paymentStatus}
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-2 text-xs text-[#6B7280]">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span className="font-bold">Verified Node</span>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* MODAL SECTION: REGISTER NEW SUPPLIER PARTNER */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 whitespace-normal">
          <div className="bg-white border border-[#E5E7EB] max-w-sm w-full rounded-2xl shadow-xl p-6.5 text-left relative z-10 space-y-4 text-[#111827]">
            
            <div className="flex justify-between items-center pb-2 border-b border-[#E5E7EB] mb-2">
              <h2 className="text-sm font-semibold text-[#111827] uppercase tracking-widest font-mono font-bold">Affiliate Vendor Node</h2>
              <button onClick={() => setShowAddModal(false)} className="text-[#6B7280] hover:text-black text-lg cursor-pointer">&times;</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              
              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Company Registered Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                  placeholder="Apex Polymers & Resins Ltd"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Supplier Class Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white cursor-pointer font-bold"
                >
                  <option value="Raw Materials">Raw Materials</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Hardware">Hardware</option>
                  <option value="Components">Components</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Corporate Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                  placeholder="orders@apexpolymers.com"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Corporate Contact Number</label>
                <input
                  type="text"
                  value={formData.contact}
                  onChange={(e) => setFormData({...formData, contact: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                  placeholder="+1 (555) 234-5678"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Business Physical Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                  placeholder="Houston, TX"
                  required
                />
              </div>

              <div className="flex space-x-3 pt-2 justify-end border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-[#E5E7EB] text-[#6B7280] hover:bg-gray-50 text-xs rounded-xl cursor-pointer font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#3B82F6] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer font-bold"
                >
                  Affiliate Vendor
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
