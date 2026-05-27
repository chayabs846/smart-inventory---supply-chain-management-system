/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Search, Filter, Plus, Edit3, Trash2, Calendar, 
  HelpCircle, AlertTriangle, ArrowUpDown, Tag, Barcode, Eye, CheckCircle, RefreshCw
} from "lucide-react";
import { Product, Warehouse, Supplier } from "../types.ts";
import { apiFetch } from "../lib/api.ts";

interface InventoryViewProps {
  products: Product[];
  warehouses: Warehouse[];
  suppliers: Supplier[];
  onRefresh: () => void;
  userRole: string;
}

// Custom standalone SVG barcode generator to render Code-128 styles based on SKU
function BarcodeSVG({ sku }: { sku: string }) {
  // Simple deterministic visual strip generator using character hashes
  const bars = [];
  let x = 10;
  for (let i = 0; i < sku.length; i++) {
    const charCode = sku.charCodeAt(i);
    // binary representation of character hashes
    const binStr = (charCode % 32).toString(2).padStart(5, '0');
    for (let char of binStr) {
      const width = char === '1' ? 3 : 1;
      bars.push({ x, width });
      x += width + 2;
    }
  }

  return (
    <div className="bg-white p-2.5 rounded-lg border border-slate-200 inline-block">
      <svg width={x + 10} height="50" className="mx-auto select-none">
        {bars.map((bar, idx) => (
          <rect key={idx} x={bar.x} y="5" width={bar.width} height="30" fill="black" />
        ))}
        <text x="50%" y="45" textAnchor="middle" fontSize="9" fontWeight="bold" fontFamily="monospace" fill="black">
          {sku}
        </text>
      </svg>
    </div>
  );
}

// Custom standalone SVG QR Code matrix mock generator based on SKU
function QRMockSVG({ sku }: { sku: string }) {
  const size = 10; // 10x10 grid matrix
  const pixels = [];
  
  // Seed hash generator from SKU to make the matrix pattern deterministic for each SKU
  let hash = 0;
  for (let i = 0; i < sku.length; i++) {
    hash = (hash << 5) - hash + sku.charCodeAt(i);
    hash |= 0;
  }

  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      // Anchors
      const isAnchor = (i < 3 && j < 3) || (i >= size - 3 && j < 3) || (i < 3 && j >= size - 3);
      if (isAnchor) {
        pixels.push({ i, j, fill: true });
      } else {
        const val = Math.abs(Math.sin(hash + i * 14 + j * 93)) > 0.52;
        pixels.push({ i, j, fill: val });
      }
    }
  }

  const pSize = 6; // pixel pixel-size
  return (
    <div className="bg-white p-2.5 rounded-lg border border-slate-200 inline-block">
      <svg width={size * pSize + 10} height={size * pSize + 10} className="mx-auto select-none">
        {pixels.map((p, idx) => (
          <rect 
            key={idx} 
            x={p.j * pSize + 5} 
            y={p.i * pSize + 5} 
            width={pSize - 0.5} 
            height={pSize - 0.5} 
            fill={p.fill ? "black" : "white"} 
          />
        ))}
      </svg>
    </div>
  );
}

export default function InventoryView({ products, warehouses, suppliers, onRefresh, userRole }: InventoryViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedWarehouse, setSelectedWarehouse] = useState("all");
  const [categories, setCategories] = useState<string[]>([]);

  // List of items state
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);

  // Barcode visualization modal states
  const [focusedProduct, setFocusedProduct] = useState<Product | null>(null);

  // Forms modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  
  const [newProdData, setNewProdData] = useState({
    name: "",
    category: "Raw Materials",
    quantity: "",
    costPrice: "",
    sellingPrice: "",
    supplierId: "",
    reorderLevel: "",
    warehouseId: "",
    expiryDate: "",
    batchNumber: "",
    rowPosition: ""
  });

  const [editProdData, setEditProdData] = useState<Partial<Product>>({});

  useEffect(() => {
    // Populate categories dynamically
    const cats = Array.from(new Set(products.map(p => p.category)));
    setCategories(cats);
  }, [products]);

  // Handle client search & filters sync with backend endpoint
  const queryProducts = async () => {
    try {
      const qs = new URLSearchParams({
        q: searchTerm,
        category: selectedCategory,
        warehouseId: selectedWarehouse
      }).toString();

      const res = await apiFetch(`/api/inventory?${qs}`);
      if (res.ok) {
        const data = await res.json();
        setFilteredProducts(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    queryProducts();
  }, [searchTerm, selectedCategory, selectedWarehouse, products]);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newProdData,
          quantity: Number(newProdData.quantity),
          costPrice: Number(newProdData.costPrice),
          sellingPrice: Number(newProdData.sellingPrice),
          reorderLevel: Number(newProdData.reorderLevel),
          supplierId: newProdData.supplierId || (suppliers[0]?.id || "sup-apex"),
          warehouseId: newProdData.warehouseId || (warehouses[0]?.id || "wh-east")
        })
      });

      if (res.ok) {
        setShowAddModal(false);
        onRefresh();
        // Reset form
        setNewProdData({
          name: "",
          category: "Raw Materials",
          quantity: "",
          costPrice: "",
          sellingPrice: "",
          supplierId: "",
          reorderLevel: "",
          warehouseId: "",
          expiryDate: "",
          batchNumber: "",
          rowPosition: ""
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProdData.id) return;
    try {
      const res = await apiFetch(`/api/inventory/${editProdData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editProdData,
          quantity: Number(editProdData.quantity),
          costPrice: Number(editProdData.costPrice),
          sellingPrice: Number(editProdData.sellingPrice),
          reorderLevel: Number(editProdData.reorderLevel)
        })
      });

      if (res.ok) {
        setShowEditModal(false);
        setEditProdData({});
        onRefresh();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Verify complete erasure of SKU entries? Action is irreversible.")) return;
    try {
      const res = await apiFetch(`/api/inventory/${id}`, { method: "DELETE" });
      if (res.ok) {
        onRefresh();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const openEdit = (prod: Product) => {
    setEditProdData(prod);
    setShowEditModal(true);
  };

  return (
    <div className="space-y-4 text-left max-w-7xl mx-auto font-sans text-[#111827]">
      
      {/* Title section controls mapping */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-white p-4 rounded-xl border border-[#E5E7EB] shadow-sm whitespace-normal gap-4">
        <div>
          <h1 className="font-display font-medium text-[#111827] text-xl tracking-tight leading-none font-bold">
            Smart Inventory Console
          </h1>
          <p className="text-[10px] text-[#6B7280] mt-1.5 font-mono uppercase tracking-wider">
            Register SKUs • Expirations • Barcodes
          </p>
        </div>
        
        {userRole !== "staff" && (
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-[#3B82F6] hover:bg-blue-700 active:scale-95 text-white font-bold px-3 py-1.5 text-xs rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register Asset SKU</span>
          </button>
        )}
      </div>

      {/* Control filter blocks */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-gray-50 border border-[#E5E7EB] p-4 rounded-xl shadow-xs">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Product name, or custom SKU barcode..."
            className="w-full bg-white border border-[#E5E7EB] focus:border-[#3B82F6] rounded-xl pl-10 pr-4 py-2 text-gray-900 text-xs focus:outline-none transition-colors"
          />
        </div>

        <div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-white border border-[#E5E7EB] focus:border-[#3B82F6] rounded-xl px-3 py-2 text-gray-900 text-xs focus:outline-none transition-colors cursor-pointer"
          >
            <option value="all">🔍 Show all Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedWarehouse}
            onChange={(e) => setSelectedWarehouse(e.target.value)}
            className="w-full bg-white border border-[#E5E7EB] focus:border-[#3B82F6] rounded-xl px-3 py-2 text-gray-900 text-xs focus:outline-none transition-colors cursor-pointer"
          >
            <option value="all">📍 Show all Warehouse hubs</option>
            {warehouses.map(wh => (
              <option key={wh.id} value={wh.id}>{wh.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Central Interactive Catalog Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-gray-800">
            <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#6B7280] font-mono uppercase text-[10px] tracking-wider font-bold">
              <tr>
                <th className="px-5 py-3 font-bold text-left">Asset SKU & Image</th>
                <th className="px-5 py-3 font-bold text-left">Category</th>
                <th className="px-5 py-3 font-bold text-left">On-Hand Qty</th>
                <th className="px-5 py-3 font-bold text-left">Pricing (Cost/Retail)</th>
                <th className="px-5 py-3 font-bold text-left">Allocation / Row Spot</th>
                <th className="px-5 py-3 font-bold text-left">Regulatory Checks</th>
                <th className="px-5 py-3 font-bold text-right pr-6">Action Parameters</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 font-sans">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-[#6B7280] font-mono">
                    Zero registered SKU match active search queries.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((prod) => {
                  const warehouseObj = warehouses.find(wh => wh.id === prod.warehouseId);
                  const isLowLimit = prod.quantity <= prod.reorderLevel;
                  
                  // Near Expiry checking
                  let isNearExpiry = false;
                  if (prod.expiryDate) {
                    const daysLeft = Math.ceil((new Date(prod.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    if (daysLeft <= 30 && daysLeft > 0) isNearExpiry = true;
                  }

                  return (
                    <tr key={prod.id} className="hover:bg-gray-50/50 transition-colors">
                      
                      {/* SKU Detail */}
                      <td className="px-5 py-3">
                        <div className="flex items-center space-x-3.5 whitespace-nowrap">
                          <img 
                            src={prod.imageUrl} 
                            alt="" 
                            className="w-10 h-10 rounded-lg object-cover border border-[#E5E7EB] shrink-0" 
                          />
                          <div>
                            <span className="font-bold text-[#111827] block max-w-xs truncate">{prod.name}</span>
                            <span className="text-[10px] font-mono text-[#6B7280] block mt-0.5 uppercase tracking-wide">
                              🎫 {prod.sku} • {prod.batchNumber || "UNBATCHED"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Class Category */}
                      <td className="px-5 py-3 whitespace-nowrap font-semibold">
                        <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 border border-gray-200 text-[10px] font-mono uppercase">
                          {prod.category}
                        </span>
                      </td>

                      {/* Quantity */}
                      <td className="px-5 py-3 whitespace-nowrap">
                        <div className="space-y-1.5">
                          <span className={`text-xs font-bold font-mono ${isLowLimit ? "text-red-650" : "text-green-600"}`}>
                            {prod.quantity.toLocaleString()}
                          </span>
                          <span className="text-[9px] text-[#6B7280] block leading-none">
                            Threshold limit: {prod.reorderLevel}
                          </span>
                        </div>
                      </td>

                      {/* Pricing */}
                      <td className="px-5 py-3 whitespace-nowrap font-mono">
                        <div>
                          <span className="text-gray-800 font-semibold block">${prod.costPrice.toFixed(2)} cost</span>
                          <span className="text-gray-500 block mt-0.5">${prod.sellingPrice.toFixed(2)} retail</span>
                        </div>
                      </td>

                      {/* Allocation Site */}
                      <td className="px-5 py-3 whitespace-nowrap">
                        <div className="space-y-0.5">
                          <span className="text-[#111827] font-medium block">{warehouseObj ? warehouseObj.name : prod.warehouseId}</span>
                          <span className="text-[10px] font-mono text-[#6B7280] block uppercase">
                            📍 {prod.rowPosition || "Bulk storage space"}
                          </span>
                        </div>
                      </td>

                      {/* Safety constraints checking status */}
                      <td className="px-5 py-3 whitespace-nowrap">
                        <div className="space-y-1.5">
                          {isLowLimit && (
                            <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-100 text-[10px] leading-tight font-semibold">
                              <AlertTriangle className="w-3 h-3 text-red-650 shrink-0" />
                              <span>Critical Low</span>
                            </span>
                          )}
                          
                          {isNearExpiry && (
                            <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-100 text-[10px] leading-tight block font-semibold">
                              <Calendar className="w-3 h-3 text-amber-600 shrink-0" />
                              <span>Expiring: {prod.expiryDate}</span>
                            </span>
                          )}

                          {!isLowLimit && !isNearExpiry && (
                            <span className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-green-50 text-green-700 border border-green-105 text-[10px] leading-tight font-semibold">
                              <CheckCircle className="w-3 h-3 text-green-600 shrink-0" />
                              <span>SLA Clean</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-3 text-right pr-6 whitespace-nowrap">
                        <div className="inline-flex items-center space-x-1">
                          
                          {/* Visual Barcode Inspector popup button */}
                          <button
                            onClick={() => setFocusedProduct(prod)}
                            className="p-1 px-1.5 hover:bg-indigo-50 border border-transparent hover:border-indigo-150 rounded text-indigo-600 cursor-pointer transition-all"
                            title="Generate Code-128 barcode"
                          >
                            <Barcode className="w-4 h-4" />
                          </button>

                          {userRole !== "staff" && (
                            <>
                              <button
                                onClick={() => openEdit(prod)}
                                className="p-1 px-1.5 hover:bg-blue-50 border border-transparent hover:border-blue-150 rounded text-[#3B82F6] cursor-pointer transition-all"
                                title="Edit specs"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              
                              <button
                                onClick={() => handleDelete(prod.id)}
                                className="p-1 px-1.5 hover:bg-red-50 border border-transparent hover:border-red-150 rounded text-red-650 cursor-pointer transition-all"
                                title="Purge catalog"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}

                        </div>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL SECTION 1: ADD ASSET PRODUCT */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto whitespace-normal">
          <div className="bg-white border border-[#E5E7EB] max-w-lg w-full rounded-2xl shadow-xl p-6.5 text-left relative z-10 space-y-4 text-[#111827]">
            
            <div className="flex justify-between items-center pb-2 border-b border-[#E5E7EB]">
              <h2 className="text-sm font-semibold text-[#111827] uppercase tracking-widest font-mono font-bold">Register Asset Node SKU</h2>
              <button onClick={() => setShowAddModal(false)} className="text-[#6B7280] hover:text-black text-lg cursor-pointer">&times;</button>
            </div>

            <form onSubmit={handleAddSubmit} className="grid grid-cols-2 gap-4">
              
              <div className="col-span-2">
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Product Descriptor Name</label>
                <input
                  type="text"
                  value={newProdData.name}
                  onChange={(e) => setNewProdData({...newProdData, name: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                  placeholder="Eco-Friendly Bio-Polymer Resin (A-Grade)"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Material Group Category</label>
                <select
                  value={newProdData.category}
                  onChange={(e) => setNewProdData({...newProdData, category: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white cursor-pointer font-bold"
                >
                  <option value="Raw Materials font-bold">Raw Materials</option>
                  <option value="Electronics font-bold">Electronics</option>
                  <option value="Hardware font-bold">Hardware</option>
                  <option value="Components font-bold">Components</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Initial Intake Qty</label>
                <input
                  type="number"
                  value={newProdData.quantity}
                  onChange={(e) => setNewProdData({...newProdData, quantity: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                  placeholder="12000"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Unit Procurement Cost ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newProdData.costPrice}
                  onChange={(e) => setNewProdData({...newProdData, costPrice: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                  placeholder="4.50"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Unit Retail Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={newProdData.sellingPrice}
                  onChange={(e) => setNewProdData({...newProdData, sellingPrice: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                  placeholder="8.50"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Intake Warehouse Hub</label>
                <select
                  value={newProdData.warehouseId}
                  onChange={(e) => setNewProdData({...newProdData, warehouseId: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white cursor-pointer"
                >
                  <option value="">-- Choose Allocator --</option>
                  {warehouses.map(wh => (
                    <option key={wh.id} value={wh.id}>{wh.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Associate Vendor Node</label>
                <select
                  value={newProdData.supplierId}
                  onChange={(e) => setNewProdData({...newProdData, supplierId: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white cursor-pointer"
                >
                  <option value="">-- Choose Provider --</option>
                  {suppliers.map(sup => (
                    <option key={sup.id} value={sup.id}>{sup.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Safety Reorder minimum</label>
                <input
                  type="number"
                  value={newProdData.reorderLevel}
                  onChange={(e) => setNewProdData({...newProdData, reorderLevel: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                  placeholder="5000"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Expiration Cutoff Date</label>
                <input
                  type="date"
                  value={newProdData.expiryDate}
                  onChange={(e) => setNewProdData({...newProdData, expiryDate: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white cursor-pointer font-mono font-bold"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Row shelf position</label>
                <input
                  type="text"
                  value={newProdData.rowPosition}
                  onChange={(e) => setNewProdData({...newProdData, rowPosition: e.target.value})}
                  className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                  placeholder="Aisle 3, Shelf D"
                />
              </div>

              <div className="col-span-2 flex space-x-3 pt-2 justify-end border-t border-[#E5E7EB] mt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-[#E5E7EB] text-[#6B7280] hover:bg-gray-50 text-xs rounded-xl cursor-pointer font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#3B82F6] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-sm font-bold animate-none"
                >
                  Commit Catalog SKU
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL SECTION 2: EDIT ASSET PRODUCT */}
      {showEditModal && editProdData.id && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto whitespace-normal">
          <div className="bg-white border border-[#E5E7EB] max-w-md w-full rounded-2xl shadow-xl p-6 text-left relative z-10 space-y-4 text-[#111827]">
            
            <div className="flex justify-between items-center pb-2 border-b border-[#E5E7EB]">
              <h2 className="text-sm font-semibold text-[#111827] uppercase tracking-widest font-mono font-bold">Modify SKU Specs</h2>
              <button onClick={() => { setShowEditModal(false); setEditProdData({}); }} className="text-[#6B7280] hover:text-black text-lg cursor-pointer">&times;</button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              
              <div>
                <label className="text-[10px] font-mono text-[#6B7280] uppercase block mb-1 font-bold">Asset Name</label>
                <input 
                  type="text" 
                  value={editProdData.name} 
                  disabled
                  className="w-full bg-gray-100 border border-[#E5E7EB] text-gray-500 text-xs rounded-xl p-3 font-medium select-none" 
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Operational Quantity</label>
                  <input
                    type="number"
                    value={editProdData.quantity}
                    onChange={(e) => setEditProdData({...editProdData, quantity: e.target.value})}
                    className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Safety minimum level</label>
                  <input
                    type="number"
                    value={editProdData.reorderLevel}
                    onChange={(e) => setEditProdData({...editProdData, reorderLevel: e.target.value})}
                    className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Procurement Cost ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editProdData.costPrice}
                    onChange={(e) => setEditProdData({...editProdData, costPrice: e.target.value})}
                    className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-[#6B7280] uppercase mb-1 font-bold">Selling Retail Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editProdData.sellingPrice}
                    onChange={(e) => setEditProdData({...editProdData, sellingPrice: e.target.value})}
                    className="w-full bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl p-3 focus:outline-none focus:border-[#3B82F6] focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-2 justify-end border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => { setShowEditModal(false); setEditProdData({}); }}
                  className="px-4 py-2 border border-[#E5E7EB] text-[#6B7280] hover:bg-gray-50 text-xs rounded-xl cursor-pointer font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#3B82F6] hover:bg-blue-700 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-sm font-bold"
                >
                  Save Modifications
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* DISPATCH BARCODE VISUAL INSPECTOR MODAL */}
      {focusedProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 whitespace-normal text-[#111827]">
          <div className="bg-white border border-[#E5E7EB] max-w-sm w-full rounded-2xl shadow-xl p-6 text-center relative z-10 space-y-4">
            
            <div className="flex justify-between items-center pb-2 border-b border-[#E5E7EB] mb-2">
              <h2 className="text-xs font-semibold text-[#111827] uppercase tracking-widest font-mono font-bold">Visual Identification</h2>
              <button onClick={() => setFocusedProduct(null)} className="text-[#6B7280] hover:text-black text-lg cursor-pointer">&times;</button>
            </div>

            <div className="text-left space-y-3 pb-2 border-b border-[#E5E7EB]/60">
              <p className="text-sm font-bold text-gray-900">{focusedProduct.name}</p>
              <div className="grid grid-cols-2 gap-x-2 text-[10px] font-mono text-[#6B7280] leading-normal font-bold">
                <span>Class: {focusedProduct.category}</span>
                <span>Batch: {focusedProduct.batchNumber || "UNBATCHED"}</span>
                <span>Qty Held: {focusedProduct.quantity.toLocaleString()}</span>
                <span>Grid: {focusedProduct.rowPosition || "Aisle G"}</span>
              </div>
            </div>

            {/* Render deterministic dynamic Barcode (Code-128) & QR */}
            <div className="space-y-4 py-3 flex flex-col items-center">
              <div>
                <p className="text-[9px] font-mono text-[#6B7280] uppercase mb-2 font-bold">Code-128 Barcode symbology</p>
                <BarcodeSVG sku={focusedProduct.sku} />
              </div>

              <div>
                <p className="text-[9px] font-mono text-[#6B7280] uppercase mb-2 font-bold">Compact Matrix QR Code</p>
                <QRMockSVG sku={focusedProduct.sku} />
              </div>
            </div>

            <button
              onClick={() => setFocusedProduct(null)}
              className="w-full bg-[#3B82F6] hover:bg-blue-705 text-white text-xs font-bold py-2 rounded-xl transition-all cursor-pointer shadow-sm"
            >
              Close Asset Inspector
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
