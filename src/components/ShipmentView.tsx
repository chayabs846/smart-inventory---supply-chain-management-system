/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Truck, ArrowRight, Layers, Navigation, Plus, MapPin, 
  Map, Calendar, Navigation2, RefreshCw, CheckCircle2, ShieldAlert 
} from "lucide-react";
import { Shipment, Warehouse, Product, Supplier } from "../types.ts";
import { apiFetch } from "../lib/api.ts";

interface ShipmentViewProps {
  shipments: Shipment[];
  warehouses: Warehouse[];
  products: Product[];
  suppliers: Supplier[];
  onRefresh: () => void;
  userRole: string;
}

export default function ShipmentView({ 
  shipments, 
  warehouses, 
  products, 
  suppliers, 
  onRefresh, 
  userRole 
}: ShipmentViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [simulationLoading, setSimulationLoading] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    sku: "",
    quantity: "",
    warehouseId: "",
    supplierId: "",
    origin: "",
    destination: "",
    carrier: "Apex Rail Express",
    estimatedDelivery: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.sku || !formData.quantity || !formData.warehouseId) return;

    try {
      const res = await apiFetch("/api/shipments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          supplierId: formData.supplierId || (suppliers[0]?.id || "sup-apex")
        })
      });

      if (res.ok) {
        setShowAddModal(false);
        onRefresh();
        setFormData({
          sku: "",
          quantity: "",
          warehouseId: "",
          supplierId: "",
          origin: "",
          destination: "",
          carrier: "Apex Rail Express",
          estimatedDelivery: ""
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Triggers backend simulation advancing coordinates, progress, and automatic inventory intake
  const handleSimulateTransit = async () => {
    setSimulationLoading(true);
    try {
      const res = await apiFetch("/api/shipments/transit-data-simulation", {
        method: "POST"
      });
      if (res.ok) {
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSimulationLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const res = await apiFetch(`/api/shipments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // SVG dimensions for custom layout map
  const w = 680;
  const h = 260;

  // Real-world USA city mappings to SVG local coordinate spaces
  const cityCoordinates: { [key: string]: { x: number, y: number, color: string } } = {
    "Seattle, WA": { x: 70, y: 40, color: "#38bdf8" },
    "San Jose, CA": { x: 50, y: 130, color: "#38bdf8" },
    "Oakland, CA": { x: 55, y: 120, color: "#10b981" }, // Wh Node
    "Dallas, TX": { x: 310, y: 215, color: "#10b981" },  // Wh Node
    "Columbus, OH": { x: 540, y: 110, color: "#38bdf8" },
    "Newark, NJ": { x: 620, y: 95, color: "#10b981" }    // Wh Node
  };

  return (
    <div className="space-y-6 text-left max-w-7xl mx-auto font-sans text-gray-900">
      
      {/* Title section controls mapping */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-white p-5 rounded-2xl border border-[#E5E7EB] gap-4 whitespace-normal shadow-xs">
        <div>
          <h1 className="font-display font-bold text-gray-950 text-[18px] tracking-tight leading-none uppercase font-mono">
            Transit Pipeline & Route Monitoring
          </h1>
          <p className="text-[10px] text-gray-500 mt-2 font-mono uppercase tracking-widest font-bold">
            Real-time coordinates • Outbound Scheduling • Auto Receipt Intake
          </p>
        </div>

        <div className="flex items-center space-x-3 shrink-0 flex-wrap gap-y-2">
          {/* Accelerator simulation control */}
          <button
            onClick={handleSimulateTransit}
            disabled={simulationLoading || shipments.filter(s => s.status !== "Delivered").length === 0}
            className="bg-white border border-[#E5E7EB] hover:bg-gray-50 active:scale-95 disabled:opacity-40 disabled:scale-100 disabled:cursor-not-allowed font-mono text-[11px] font-bold text-blue-600 px-4 py-2 rounded-xl flex items-center space-x-2 transition-all cursor-pointer shadow-xs"
            title="Increase coordinates transit percent"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${simulationLoading ? "animate-spin" : ""}`} />
            <span>{simulationLoading ? "Syncing Grid..." : "Advance SCM Run (+Progress)"}</span>
          </button>

          {userRole !== "supplier" && userRole !== "staff" && (
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-[#3B82F6] hover:bg-blue-700 active:scale-95 text-white font-bold px-4 py-2 text-xs rounded-xl flex items-center space-x-2 transition-all cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4 text-white" />
              <span className="font-bold">Schedule Outbound Cargo</span>
            </button>
          )}
        </div>
      </div>

      {/* SCM GPS TRANSIT MAP VISUALIZER */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 overflow-hidden shadow-xs">
        <div className="mb-4 text-left">
          <h3 className="text-xs font-bold uppercase tracking-widest font-mono text-gray-500 flex items-center space-x-2">
            <Navigation className="w-4 h-4 text-blue-600" />
            <span>Interactive Route Monitor Grid (Coast-to-Coast)</span>
          </h3>
          <p className="text-[11px] text-gray-400 mt-1 leading-normal font-bold">
            Visual representations of active cargo coordinates crossing logistics lines. Oakland (WH-WEST), Dallas (WH-CENT), Newark (WH-EAST) indicated in <strong className="text-emerald-600 font-semibold">Green</strong>.
          </p>
        </div>

        {/* Map Canvas */}
        <div className="w-full bg-[#FAFAFA] rounded-xl relative p-3 border border-[#E5E7EB] overflow-x-auto">
          <svg width={w} height={h} className="mx-auto block select-none bg-transparent">
            {/* Grid references lines */}
            {[...Array(6)].map((_, idx) => (
              <line key={`x-${idx}`} x1={idx * 110 + 20} y1="0" x2={idx * 110 + 20} y2={h} stroke="#E5E7EB" strokeWidth="0.5" strokeDasharray="3 3" />
            ))}
            {[...Array(3)].map((_, idx) => (
              <line key={`y-${idx}`} x1="0" y1={idx * 80 + 35} x2={w} y2={idx * 80 + 35} stroke="#E5E7EB" strokeWidth="0.5" strokeDasharray="3 3" />
            ))}

            {/* Glowing route line curves */}
            {shipments.map((s) => {
              if (s.status === "Delivered" || s.status === "Processing") return null;

              // Extract coordinates matching city terms
              let originCity = s.origin.split(" ")[0]; // e.g. "Seattle"
              if (s.origin.includes("San Jose")) originCity = "San Jose";
              if (s.origin.includes("Columbus")) originCity = "Columbus";

              let targetCity = "Newark, NJ";
              if (s.warehouseId === "wh-west") targetCity = "Oakland, CA";
              if (s.warehouseId === "wh-central") targetCity = "Dallas, TX";

              const startNode = Object.keys(cityCoordinates).find(k => k.includes(originCity));
              const endNode = targetCity;

              if (startNode && endNode) {
                const p1 = cityCoordinates[startNode];
                const p2 = cityCoordinates[endNode];
                
                // Draw curve
                const controlX = (p1.x + p2.x) / 2;
                const controlY = Math.min(p1.y, p2.y) - 30; // arc upwards
                const d = `M ${p1.x} ${p1.y} Q ${controlX} ${controlY} ${p2.x} ${p2.y}`;

                // Calculate current animated vehicle coordinate matching pathProgress
                const progressFactor = s.pathProgress / 100;
                
                // Quadratic bezier approximation formula for placing coordinates along arc
                const cx = (1 - progressFactor) * (1 - progressFactor) * p1.x + 2 * (1 - progressFactor) * progressFactor * controlX + progressFactor * progressFactor * p2.x;
                const cy = (1 - progressFactor) * (1 - progressFactor) * p1.y + 2 * (1 - progressFactor) * progressFactor * controlY + progressFactor * progressFactor * p2.y;

                let vehicleColor = "#2563EB"; // standard blue
                if (s.status === "Delayed") vehicleColor = "#DC2626"; // red warning

                return (
                  <g key={`route-${s.id}`}>
                    {/* Background line curve */}
                    <path d={d} stroke="#E5E7EB" strokeWidth="2.5" fill="none" />
                    <path d={d} stroke={vehicleColor} strokeWidth="1.5" strokeDasharray="3 3" fill="none" opacity="0.65" />

                    {/* Animated moving vehicle dot */}
                    <circle cx={cx} cy={cy} r="6.5" fill={vehicleColor} className="pulse-glow" />
                    <circle cx={cx} cy={cy} r="3" fill="#FFFFFF" />
                    <text x={cx} y={cy - 12} fontSize="8" fontWeight="bold" fontFamily="monospace" fill={vehicleColor} textAnchor="middle">
                      {s.trackingNumber.slice(4)}
                    </text>
                  </g>
                );
              }
              return null;
            })}

            {/* Render Static city terminal dots */}
            {Object.keys(cityCoordinates).map((cName) => {
              const node = cityCoordinates[cName];
              return (
                <g key={cName}>
                  <circle cx={node.x} cy={node.y} r="8" fill={node.color} opacity="0.2" />
                  <circle cx={node.x} cy={node.y} r="4.5" fill={node.color} stroke="#FFFFFF" strokeWidth="1.5" />
                  <text x={node.x} y={node.y + 14} fontSize="9" fontWeight="bold" fill="#4B5563" textAnchor="middle" fontFamily="sans-serif">
                    {cName.split(",")[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Shipments pipeline logs */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-gray-700">
            <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-gray-500 font-mono uppercase text-[9px] tracking-wider font-bold">
              <tr>
                <th className="px-6 py-4 font-bold text-left">Tracking Manifest ID</th>
                <th className="px-6 py-4 font-bold text-left">SKU/Cargo Detail</th>
                <th className="px-6 py-4 font-bold text-left">Route Allocation</th>
                <th className="px-6 py-4 font-bold text-left">Volume</th>
                <th className="px-6 py-4 font-bold text-left">Carrier Logistics</th>
                <th className="px-6 py-4 font-bold text-left">Transit status progression</th>
                {userRole !== "staff" && (
                  <th className="px-6 py-4 font-bold text-right">Operational Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] font-sans">
              {shipments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-400 font-mono font-bold">
                    Zero scheduled movements en route.
                  </td>
                </tr>
              ) : (
                shipments.map((s) => {
                  let progressColor = "bg-blue-600";
                  let statusBadge = "bg-blue-50 text-blue-800 border border-blue-200 font-bold";

                  if (s.status === "Delivered") {
                    progressColor = "bg-emerald-500";
                    statusBadge = "bg-emerald-50 text-emerald-850 border border-emerald-200 font-bold";
                  } else if (s.status === "Delayed") {
                    progressColor = "bg-red-500";
                    statusBadge = "bg-red-50 text-red-800 border border-red-200 font-bold";
                  } else if (s.status === "Processing" || s.status === "Packed") {
                    progressColor = "bg-purple-550 bg-purple-600";
                    statusBadge = "bg-purple-50 text-purple-800 border border-purple-200 font-bold";
                  }

                  const matchedProduct = products.find(p => p.sku === s.sku);

                  return (
                    <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                      
                      {/* Tracking number */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2.5">
                          <Truck className="w-4 h-4 text-gray-400 shrink-0" />
                          <div>
                            <span className="font-mono font-bold text-gray-900 block text-[11px] uppercase tracking-wide">
                              {s.trackingNumber}
                            </span>
                            <span className="text-[9px] font-mono text-gray-500 block uppercase font-bold">
                              ETA Limit: {s.estimatedDelivery}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Cargo detail */}
                      <td className="px-6 py-4">
                        <span className="font-semibold text-gray-950 block max-w-xs truncate leading-normal">
                          {matchedProduct ? matchedProduct.name : s.sku}
                        </span>
                        <span className="text-[10px] font-mono text-gray-500 uppercase tracking-tight block mt-0.5 font-bold">
                          {s.sku}
                        </span>
                      </td>

                      {/* Route Map description */}
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-1.5 whitespace-nowrap text-[11px] font-bold text-gray-600">
                          <span>{s.origin.split(" ")[0]}</span>
                          <ArrowRight className="w-3 h-3 text-[#6B7280]" />
                          <span>{s.destination.split(" ")[0]}</span>
                        </div>
                      </td>

                      {/* Quantity volume */}
                      <td className="px-6 py-4 whitespace-nowrap font-mono">
                        <span className="text-gray-900 font-bold font-mono">
                          {s.quantity.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-gray-500 font-bold"> units</span>
                      </td>

                      {/* Carrier Service */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="bg-[#F9FAFB] px-2 py-0.5 border border-[#E5E7EB] rounded font-mono text-[9px] text-[#4B5563] uppercase font-bold">
                          {s.carrier}
                        </span>
                      </td>

                      {/* Progress meter and badge */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1.5 min-w-36 text-left">
                          <div className="flex justify-between items-center">
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono uppercase ${statusBadge}`}>
                              {s.status}
                            </span>
                            <span className="text-[9px] font-mono text-gray-500 font-bold">{s.pathProgress}%</span>
                          </div>

                          <div className="w-full bg-gray-100 rounded-full h-1 border border-[#E5E7EB]">
                            <div 
                              className={`h-full rounded-full transition-all duration-700 ${progressColor}`} 
                              style={{ width: `${s.pathProgress}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Manual coordinator controls (admin/supplier role permission actions) */}
                      {userRole !== "staff" && (
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="inline-flex space-x-1">
                            {s.status !== "Delivered" && (
                              <>
                                <button
                                  onClick={() => handleUpdateStatus(s.id, "Delivered")}
                                  className="px-2 py-1 bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-[#1E40AF] text-[10px] font-bold rounded-lg cursor-pointer"
                                  title="Deliver cargo & replenish inventory"
                                >
                                  Intake Received
                                </button>
                                
                                {s.status !== "Delayed" && (
                                  <button
                                    onClick={() => handleUpdateStatus(s.id, "Delayed")}
                                    className="px-2 py-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-[10px] font-bold rounded-lg cursor-pointer"
                                    title="Flag shipment delayed"
                                  >
                                    Delay Cargo
                                  </button>
                                )}
                              </>
                            )}

                            {s.status === "Delivered" && (
                              <span className="inline-flex items-center space-x-1 text-[10px] text-gray-450 font-bold font-mono uppercase">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span className="text-emerald-700">INTAKE PASS</span>
                              </span>
                            )}
                          </div>
                        </td>
                      )}

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL SECTION: SCHEDULE OUTBOUND CARGO */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 whitespace-normal">
          <div className="bg-white border border-[#E5E7EB] max-w-sm w-full rounded-2xl shadow-xl p-6 text-left relative z-10 space-y-4 text-[#111827]">
            
            <div className="flex justify-between items-center pb-2 border-b border-[#E5E7EB] mb-2">
              <h2 className="text-sm font-semibold text-[#111827] uppercase tracking-widest font-mono font-bold">Dispatch Outbound Cargo</h2>
              <button onClick={() => setShowAddModal(false)} className="text-[#6B7280] hover:text-black text-lg cursor-pointer">&times;</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              
              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Select Product SKU</label>
                <select
                  value={formData.sku}
                  onChange={(e) => setFormData({...formData, sku: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white cursor-pointer font-bold"
                  required
                >
                  <option value="">-- Choose Line SKU --</option>
                  {products.map(p => (
                    <option key={p.sku} value={p.sku}>{p.sku} ({p.name.slice(0, 18)}...)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Cargo volume Units</label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white font-mono"
                  placeholder="500"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Target Intake Warehouse Hub</label>
                <select
                  value={formData.warehouseId}
                  onChange={(e) => setFormData({...formData, warehouseId: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white cursor-pointer font-bold"
                  required
                >
                  <option value="">-- Choose Intake Node --</option>
                  {warehouses.map(wh => (
                    <option key={wh.id} value={wh.id}>{wh.name} ({wh.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Cargo Origin City</label>
                <input
                  type="text"
                  value={formData.origin}
                  onChange={(e) => setFormData({...formData, origin: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                  placeholder="San Jose Factory"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Target Destination Hub City</label>
                <input
                  type="text"
                  value={formData.destination}
                  onChange={(e) => setFormData({...formData, destination: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                  placeholder="Oakland Logistics Gateway"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Outbound Carrier Line</label>
                <select
                  value={formData.carrier}
                  onChange={(e) => setFormData({...formData, carrier: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white cursor-pointer font-bold"
                >
                  <option value="Apex Rail Express">Apex Rail Express</option>
                  <option value="PrimeTech Carriers">PrimeTech Carriers</option>
                  <option value="Global Ocean Cargo">Global Ocean Cargo</option>
                  <option value="Interstate Ground Freight">Interstate Ground Freight</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Estimated ETA delivery calendar</label>
                <input
                  type="date"
                  value={formData.estimatedDelivery}
                  onChange={(e) => setFormData({...formData, estimatedDelivery: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white font-mono"
                  required
                />
              </div>

              <div className="flex space-x-3 pt-2 justify-end border-t border-[#E5E7EB] mt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-[#E5E7EB] text-[#6B7280] hover:bg-gray-50 text-xs rounded-xl cursor-pointer font-bold"
                >
                  Abort Shipment
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#3B82F6] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer font-bold"
                >
                  Dispatch Bill of Lading
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
