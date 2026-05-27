/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { 
  HelpCircle, Sparkles, TrendingUp, HelpCircle as InfoIcon,
  ShoppingBag, ShieldAlert, FileText, CheckCircle2, ChevronRight, RefreshCw, BarChart3
} from "lucide-react";
import { 
  ResponsiveContainer, ComposedChart, Line, Area, XAxis, YAxis, 
  Tooltip, Legend, CartesianGrid 
} from "recharts";
import { Product } from "../types.ts";
import { apiFetch } from "../lib/api.ts";

interface ForecastData {
  sku: string;
  productName: string;
  historicalSales: { month: string; quantitySold: number }[];
  predictedSales: { month: string; quantitySold: number }[];
  aiRecommendations: string;
  confidenceScore: number;
  overstockRisk: "High" | "Medium" | "Low";
  understockRisk: "High" | "Medium" | "Low";
  suggestedReorderQty: number;
}

interface ForecastViewProps {
  products: Product[];
  onTriggerReplenishment: (sku: string, qty: number) => void;
}

// Simple and highly secure custom helper to parse Markdown string blocks into high-contrast paragraphs/bullets
function InlineMarkdownRenderer({ text }: { text: string }) {
  if (!text) return null;
  const lines = text.split("\n");

  return (
    <div className="space-y-3 font-sans text-xs leading-relaxed text-gray-700">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-2" />;

        // Headers
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={idx} className="font-display font-bold text-gray-950 text-sm mt-4 mb-2 flex items-center space-x-2 font-mono uppercase">
              <span className="w-1.5 h-3 bg-[#3B82F6] rounded" />
              <span>{trimmed.replace("### ", "")}</span>
            </h4>
          );
        }
        if (trimmed.startsWith("#### ")) {
          return (
            <h5 key={idx} className="font-sans font-semibold text-blue-700 text-xs mt-3 mb-1 font-mono uppercase">
              {trimmed.replace("#### ", "")}
            </h5>
          );
        }
        
        // Bullet Lists
        if (trimmed.startsWith("- **") || trimmed.startsWith("* **")) {
          const content = trimmed.substring(2);
          const boldPartEnd = content.indexOf(":**");
          if (boldPartEnd !== -1) {
            const boldPart = content.substring(2, boldPartEnd);
            const regularPart = content.substring(boldPartEnd + 3);
            return (
              <div key={idx} className="pl-4 relative flex items-start space-x-2 my-1">
                <span className="text-[#3B82F6] font-mono shrink-0 select-none font-bold">•</span>
                <p>
                  <strong className="text-gray-950 font-bold">{boldPart}:</strong>
                  <span className="text-gray-600">{regularPart}</span>
                </p>
              </div>
            );
          }
        }
        
        // General Bullet list
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={idx} className="pl-4 relative flex items-start space-x-2 my-1">
              <span className="text-[#3B82F6] font-mono shrink-0 select-none font-bold">•</span>
              <span className="text-gray-600">{trimmed.substring(2)}</span>
            </div>
          );
        }

        // Default Paragraph
        return (
          <p key={idx} className="text-gray-600">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

export default function ForecastView({ products, onTriggerReplenishment }: ForecastViewProps) {
  const [selectedSku, setSelectedSku] = useState("");
  const [forecast, setForecast] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [autoPOSuccess, setAutoPOSuccess] = useState(false);

  useEffect(() => {
    if (products.length > 0 && !selectedSku) {
      setSelectedSku(products[0].sku);
    }
  }, [products]);

  const fetchForecast = async (sku: string) => {
    if (!sku) return;
    setLoading(true);
    setError("");
    setAutoPOSuccess(false);
    
    try {
      const res = await apiFetch(`/api/forecast/${sku}`);
      if (res.ok) {
        const data = await res.json();
        setForecast(data);
      } else {
        const errData = await res.json();
        setError(errData.error || "Failed to parse model predictive values.");
      }
    } catch (e) {
      setError("Endpoint connection lost. Model microservice unavailable.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast(selectedSku);
  }, [selectedSku]);

  // Merge historic records and futuristic forecasts into one single Recharts stream
  const getChartData = () => {
    if (!forecast) return [];
    
    const hist = forecast.historicalSales.map(h => ({
      name: h.month.slice(5), // show month part e.g. "06"
      "Historical Sales": h.quantitySold,
      "Predictive Demand": null
    }));

    // Insert the transition bridge point
    const lastHist = hist[hist.length - 1];

    const pred = forecast.predictedSales.map((p, idx) => ({
      name: p.month.slice(5),
      "Historical Sales": idx === 0 ? lastHist["Historical Sales"] : null, // link visual lines
      "Predictive Demand": p.quantitySold
    }));

    return [...hist, ...pred];
  };

  const handlePOTrigger = () => {
    if (!forecast) return;
    onTriggerReplenishment(forecast.sku, forecast.suggestedReorderQty || 500);
    setAutoPOSuccess(true);
    setTimeout(() => {
      setAutoPOSuccess(false);
    }, 4500);
  };

  const selectedProduct = products.find(p => p.sku === selectedSku);

  return (
    <div className="space-y-6 text-left max-w-7xl mx-auto font-sans text-gray-900">
      
      {/* Title section controls mapping */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-white p-5 rounded-2xl border border-[#E5E7EB] whitespace-normal gap-4 shadow-xs">
        <div>
          <h1 className="font-display font-bold text-gray-950 text-[18px] tracking-tight leading-none flex items-center space-x-2 font-mono uppercase">
            <Sparkles className="w-5 h-5 text-blue-600 shrink-0 animate-pulse" />
            <span>AI Demand Forecast Lab</span>
          </h1>
          <p className="text-[10px] text-gray-500 mt-2 font-mono uppercase tracking-widest font-bold">
            Predictive Cycles • Linear Seasonality • Gemini SCM Consultant
          </p>
        </div>

        {/* Dropdown selectors */}
        <div className="shrink-0">
          <select
            value={selectedSku}
            onChange={(e) => setSelectedSku(e.target.value)}
            className="bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-xs rounded-xl px-4 py-2.5 focus:outline-none focus:border-blue-500 cursor-pointer min-w-48 font-mono font-bold"
          >
            {products.map(p => (
              <option key={p.sku} value={p.sku}>{p.sku} ({p.name.slice(0, 18)}...)</option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="bg-white border border-[#E5E7EB] p-12 rounded-2xl flex flex-col items-center justify-center space-y-3.5 shadow-xs">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
          <p className="text-gray-500 font-mono text-[10px] uppercase tracking-widest font-bold">
            Processing Seasonality Matrices & Querying SCM Consultant...
          </p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-5 rounded-2xl flex items-center space-x-2.5 shadow-xs">
          <ShieldAlert className="w-5 h-5 shrink-0 text-red-600" />
          <span className="text-xs font-semibold">{error}</span>
        </div>
      )}

      {!loading && !error && forecast && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Visual Forecasting Chart Line */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Chart Card */}
            <div className="bg-white border border-[#E5E7EB] p-5 rounded-2xl shadow-xs">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-gray-500">Continuous Demand Waveform Projections</h3>
                  <p className="text-[11px] text-gray-400 mt-0.5 font-bold">Historical (Past 12m) vs Predictive Seasonal (Next 3m) sales</p>
                </div>
                <div className="flex items-center space-x-4 text-[10px] font-mono text-gray-400 font-bold uppercase">
                  <div className="flex items-center">
                    <span className="w-2.5 h-0.5 bg-emerald-500 mr-1.5" />
                    <span>Historical</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-2.5 h-0.5 border-t-2 border-dashed border-blue-500 mr-1.5" />
                    <span>Predictive Demand</span>
                  </div>
                </div>
              </div>

              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={getChartData()} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="#F3F4F6" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={10} fontStyle="font-mono" axisLine={false} tickLine={false} />
                    <YAxis stroke="#9CA3AF" fontSize={10} fontStyle="font-mono" axisLine={false} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB', borderRadius: '12px', fontSize: '11px', color: '#111827' }}
                    />
                    <Area type="monotone" dataKey="Historical Sales" stroke="#10F981 bg-emerald-500" strokeWidth={2.5} fillOpacity={0.06} fill="#10B981" />
                    <Line type="monotone" dataKey="Predictive Demand" stroke="#3B82F6" strokeWidth={2.5} strokeDasharray="5 5" dot={{ r: 4, stroke: '#3B82F6', strokeWidth: 2 }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Product specifics recap details */}
            {selectedProduct && (
              <div className="bg-white border border-[#E5E7EB] p-4.5 rounded-xl grid grid-cols-2 lg:grid-cols-4 gap-4 shadow-xs">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono text-gray-500 block font-bold">On-Hand Stock</span>
                  <span className="text-sm font-bold font-mono text-gray-900">{selectedProduct.quantity.toLocaleString()} units</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono text-gray-500 block font-bold">Current safety reserve</span>
                  <span className="text-sm font-bold font-mono text-gray-900">{selectedProduct.reorderLevel.toLocaleString()} units</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono text-gray-500 block font-bold">Capital Bind Cost</span>
                  <span className="text-sm font-bold font-mono text-gray-950">${(selectedProduct.quantity * selectedProduct.costPrice).toLocaleString()} USD</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-mono text-gray-500 block font-bold">Assigned Shelf placement</span>
                  <span className="text-sm font-bold font-mono text-emerald-700 truncate block">{selectedProduct.rowPosition || "Aisle G"}</span>
                </div>
              </div>
            )}

            {/* Smart purchase orders generator quick actions panel */}
            <div className="bg-white border border-[#E5E7EB] p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
              <div className="max-w-md">
                <h3 className="text-xs font-bold font-mono uppercase tracking-widest text-[#111827]">Rapid Inbound Replenishment Generator</h3>
                <p className="text-[11px] text-gray-500 mt-1 leading-normal font-bold">
                  Predictive models suggest issuing a purchase order for <strong className="text-blue-600 font-semibold">{forecast.suggestedReorderQty || 500} units</strong> to safeguard safety buffers from upcoming Q3 demand curves.
                </p>
              </div>

              <div className="shrink-0 text-right">
                {autoPOSuccess ? (
                  <div className="px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center space-x-1.5 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Inbound PO Dispatched</span>
                  </div>
                ) : (
                  <button
                    onClick={handlePOTrigger}
                    disabled={forecast.suggestedReorderQty === 0}
                    className="bg-[#3B82F6] hover:bg-blue-700 disabled:bg-gray-150 disabled:text-gray-400 disabled:border-transparent border border-transparent text-white font-bold px-4.5 py-2.5 text-xs rounded-xl flex items-center space-x-2 transition-all cursor-pointer shadow-sm disabled:cursor-not-allowed"
                  >
                    <ShoppingBag className="w-4 h-4 text-white" />
                    <span>Generate Automatic PO ({forecast.suggestedReorderQty} units)</span>
                  </button>
                )}
              </div>
            </div>

          </div>

          {/* SCM Advisor & Risk score ratios block */}
          <div className="space-y-6 lg:col-span-1">
            
            {/* Metric Panel A: Accuracy Risks indicators */}
            <div className="bg-white border border-[#E5E7EB] p-5 rounded-2xl space-y-4 shadow-xs">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest font-mono">SCM Risk Indicators</h3>
              
              <div className="grid grid-cols-2 gap-3.5">
                
                <div className="bg-gray-50 p-3 rounded-xl border border-[#E5E7EB] flex flex-col justify-between">
                  <span className="text-[9px] font-mono uppercase text-gray-500 font-bold">Overstock risk</span>
                  <div className="flex justify-between items-center mt-2">
                    <span className={`text-xs font-bold uppercase ${forecast.overstockRisk === "High" ? "text-red-650 text-red-600" : "text-emerald-700"}`}>
                      {forecast.overstockRisk}
                    </span>
                    <ShieldAlert className={`w-4 h-4 ${forecast.overstockRisk === "High" ? "text-red-600" : "text-emerald-600"}`} />
                  </div>
                </div>

                <div className="bg-gray-50 p-3 rounded-xl border border-[#E5E7EB] flex flex-col justify-between">
                  <span className="text-[9px] font-mono uppercase text-gray-500 font-bold">Stockout Risk</span>
                  <div className="flex justify-between items-center mt-2">
                    <span className={`text-xs font-bold uppercase ${forecast.understockRisk === "High" ? "text-red-605 text-red-600" : "text-emerald-700"}`}>
                      {forecast.understockRisk}
                    </span>
                    <ShieldAlert className={`w-4 h-4 ${forecast.understockRisk === "High" ? "text-red-600" : "text-emerald-600"}`} />
                  </div>
                </div>

              </div>

              <div className="bg-gray-50 border border-[#E5E7EB] p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase text-gray-500 block font-bold">SLA Safety Score</span>
                  <p className="text-[11px] text-[#4B5563] mt-1 leading-snug font-bold">Mathematical confidence of the seasonal forecast trend line</p>
                </div>
                <div className="text-right ml-2 shrink-0">
                  <span className="text-2xl font-bold font-mono text-[#3B82F6] block">{forecast.confidenceScore}%</span>
                  <span className="text-[8px] uppercase tracking-wider font-mono text-gray-450 font-bold block text-gray-400">r² variance</span>
                </div>
              </div>
            </div>

            {/* SCM Advisor Panel B: Gemini Report Integration rendering */}
            <div className="bg-white border border-[#E5E7EB] p-5 rounded-2xl space-y-4 shadow-xs">
              <div className="flex items-center space-x-2 pb-3 border-b border-[#E5E7EB]">
                <Sparkles className="w-4 h-4 text-[#3B82F6] animate-pulse" />
                <span className="text-xs font-bold text-gray-900 uppercase font-mono tracking-wider">Gemini SCM AI Recommendations</span>
              </div>

              {/* Secure parsing with markdown output */}
              <div className="max-h-96 overflow-y-auto scrollbar-thin pr-1 pb-1">
                <InlineMarkdownRenderer text={forecast.aiRecommendations} />
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
