/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { 
  FileText, Download, ShieldAlert, Sparkles, Filter, 
  Trash2, ShieldCheck, CheckCircle2, ChevronRight, RefreshCw 
} from "lucide-react";
import { ActivityLog } from "../types.ts";

interface LogsViewProps {
  activities: ActivityLog[];
  onRefresh: () => void;
}

export default function LogsView({ activities, onRefresh }: LogsViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filteredLogs = selectedCategory === "all" 
    ? activities 
    : activities.filter(l => l.category === selectedCategory);

  const reportDownloads = [
    { type: "inventory", label: "Inventory Valuation Audit", desc: "Download total on-hand assets, shelf row coordinates, current safety levels, and batch expiry thresholds." },
    { type: "sales", label: "Sales Velocity History", desc: "Download past 12-month transaction volumes, seasonal records, and overall gross corporate revenues." },
    { type: "suppliers", label: "Supplier SLA Risk Assessment", desc: "Download list of affiliated providers, verified ratings, SLA compliance metrics, and active invoice states." },
    { type: "shipments", label: "Logistics pipeline data", desc: "Download active en-route bill codes, carrier services, origin/target depots, and tracking ETA progress." }
  ];

  const handleDownload = (type: string) => {
    // Standard secure download routing in full-stack Applet
    window.open(`/api/reports/download?type=${type}`, "_blank");
  };

  return (
    <div className="space-y-6 text-left max-w-7xl mx-auto font-sans text-gray-900">
      
      {/* Title section controls mapping */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center bg-white p-5 rounded-2xl border border-[#E5E7EB] gap-4 whitespace-normal shadow-xs">
        <div>
          <h1 className="font-display font-bold text-gray-950 text-[18px] tracking-tight leading-none flex items-center space-x-2 font-mono uppercase">
            <ShieldAlert className="w-5 h-5 text-blue-600 shrink-0" />
            <span>Audit Trail & Enterprise Reports</span>
          </h1>
          <p className="text-[10px] text-gray-500 mt-2 font-mono uppercase tracking-widest font-bold">
            SLA Telemetry • Corporate CSV Downlink logs • Security Access Records
          </p>
        </div>

        <button
          onClick={onRefresh}
          className="bg-white border border-[#E5E7EB] hover:bg-gray-50 active:scale-95 text-blue-600 px-4 py-2 text-xs rounded-xl flex items-center space-x-2 transition-colors cursor-pointer shrink-0 font-mono font-bold shadow-xs"
        >
          <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
          <span>Sync Audit Feed</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Logs Feed: Lists full trace list */}
        <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-5 shadow-xs">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-[#E5E7EB] pb-4 gap-3">
            <div>
              <h3 className="text-xs font-bold font-mono text-gray-500 uppercase tracking-widest">System Activity Trace</h3>
              <p className="text-[11px] text-gray-400 mt-0.5 font-bold">Chronological record of corporate user actions and auto triggers</p>
            </div>

            {/* Filter buttons */}
            <div className="shrink-0 flex items-center space-x-2 font-mono">
              <Filter className="w-3.5 h-3.5 text-gray-400 shrink-0" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-[#F9FAFB] border border-[#E5E7EB] text-gray-900 text-[10px] uppercase font-mono px-2 py-1.5 focus:outline-none rounded focus:border-blue-500 cursor-pointer text-xs font-bold"
              >
                <option value="all">ALL CATEGORIES</option>
                <option value="auth">Security & Auth</option>
                <option value="inventory">Inventory Ledger</option>
                <option value="supplier">Vendor Network</option>
                <option value="shipment">Logistics Routes</option>
              </select>
            </div>
          </div>

          <div className="space-y-3.5 max-h-[460px] overflow-y-auto scrollbar-thin pr-1 pb-1">
            {filteredLogs.length === 0 ? (
              <p className="text-gray-400 text-xs text-center py-20 font-mono font-bold">Zero entries matches active filter bounds.</p>
            ) : (
              filteredLogs.map(log => {
                let catColor = "bg-orange-50 text-orange-850 border border-orange-200 font-bold";
                if (log.category === "auth") catColor = "bg-purple-50 text-purple-800 border border-purple-200 font-bold";
                else if (log.category === "shipment") catColor = "bg-blue-50 text-blue-800 border border-blue-200 font-bold";
                else if (log.category === "forecasting") catColor = "bg-emerald-50 text-emerald-850 border border-emerald-200 font-bold";

                return (
                  <div key={log.id} className="bg-white border border-[#E5E7EB] p-3 rounded-xl flex flex-col sm:flex-row justify-between sm:items-start select-text leading-relaxed whitespace-normal gap-2 text-left hover:bg-gray-50/50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                        <span className="font-sans text-xs font-semibold text-gray-900 block">
                          {log.action}
                        </span>
                        <span className={`text-[8px] font-mono uppercase px-1.5 py-0.5 rounded ${catColor} leading-none`}>
                          {log.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-1 leading-normal font-bold">{log.details}</p>
                    </div>

                    <div className="shrink-0 text-left sm:text-right font-mono text-[9px] text-gray-500 leading-normal font-bold">
                      <span className="text-gray-900 block font-sans font-semibold">👤 {log.userName}</span>
                      <span className="block mt-0.5">{new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <span className="text-[8px] text-gray-400 block mt-0.5">SHA-{log.id.toUpperCase().slice(-5)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Reports Download Center sidebar */}
        <div className="bg-white border border-[#E5E7EB] p-5 rounded-2xl h-fit space-y-4 shadow-xs">
          <div className="flex items-center space-x-2 pb-3 border-b border-[#E5E7EB] mb-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-bold text-gray-950 uppercase font-mono tracking-wider">Corporate Export Center</span>
          </div>

          <div className="space-y-4">
            {reportDownloads.map((report) => (
              <div 
                key={report.type} 
                className="bg-white border border-[#E5E7EB] hover:border-gray-300 rounded-xl p-4 transition-all space-y-3.5 text-left leading-normal"
              >
                <div>
                  <h4 className="text-xs font-bold text-gray-900 font-mono uppercase">{report.label}</h4>
                  <p className="text-[10px] text-gray-550 text-gray-400 mt-1 leading-normal font-bold">
                    {report.desc}
                  </p>
                </div>

                <button
                  onClick={() => handleDownload(report.type)}
                  className="w-full bg-[#3B82F6] hover:bg-blue-700 border border-transparent text-white text-[10px] font-mono font-bold py-2.5 rounded-lg flex items-center justify-center space-x-1.5 cursor-pointer hover:border-transparent transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-white" />
                  <span>Request CSV downlink</span>
                </button>
              </div>
            ))}
          </div>

          <div className="bg-blue-50/50 border border-blue-100 p-3.5 rounded-xl flex items-start space-x-2.5 leading-normal">
            <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
            <p className="text-[10px] text-gray-500 leading-normal font-bold">
              Reports compiled instantly from live caches. SHA-256 signatures are dynamically assigned to download manifests to meet SLA compliance specifications.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
