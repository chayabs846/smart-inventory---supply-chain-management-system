/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ShieldAlert, AlertTriangle, Key, ArrowLeft, RefreshCw } from "lucide-react";

interface SecurityBreachOverlayProps {
  breachInfo: {
    error: string;
    requiredClearance?: string[];
    currentClearance?: string;
    requestedEndpoint?: string;
    requestedMethod?: string;
    code?: string;
  };
  onDismiss: () => void;
}

export default function SecurityBreachOverlay({ breachInfo, onDismiss }: SecurityBreachOverlayProps) {
  const requiredList = breachInfo.requiredClearance || ["admin"];
  const currentRole = breachInfo.currentClearance || "unauthorized";
  const endpoint = breachInfo.requestedEndpoint || "/api/protected";
  const method = breachInfo.requestedMethod || "GET";

  return (
    <div className="fixed inset-0 bg-gray-900/90 flex items-center justify-center p-4 z-[9999] backdrop-blur-md animate-fade-in font-sans">
      <div className="w-full max-w-lg bg-white border-2 border-red-500 rounded-3xl shadow-2xl overflow-hidden text-left text-gray-900 border-red-650">
        
        {/* Banner with Hazard Stripes */}
        <div className="bg-yellow-450 text-black px-6 py-3 flex items-center justify-between border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <TriangleBarStripe />
            <span className="font-mono text-xs font-bold tracking-wider uppercase">NEXUS_CORE SECURITY REJECTED (403 FORBIDDEN)</span>
          </div>
          <span className="text-[10px] font-mono font-bold bg-white/20 px-2 py-0.5 rounded border border-black/10">BLOCK_ID: {breachInfo.code || "RBAC_SHIELD_V4"}</span>
        </div>

        <div className="p-8">
          <div className="flex items-start space-x-4 mb-6">
            <div className="p-3 bg-red-100 rounded-2xl text-red-600 shrink-0 shadow-inner">
              <ShieldAlert className="w-8 h-8 animate-bounce" />
            </div>
            <div>
              <h1 className="font-display font-medium text-lg font-bold text-red-800 tracking-tight text-xl mb-1">
                Access Denied: Claims Level Insufficient
              </h1>
              <p className="text-xs text-gray-500">
                The centralized SmartNexus API gateway intercepted an unauthorized server request. Your active cryptographically mapped token claims do not meet the security policy threshold.
              </p>
            </div>
          </div>

          {/* Ledger Audit Properties Box */}
          <div className="bg-gray-50 border border-[#E5E7EB] rounded-2xl p-5 space-y-3.5 mb-6 font-mono text-xs text-gray-700 leading-relaxed text-left">
            <div className="flex justify-between items-center border-b pb-2 border-gray-200">
              <span className="text-gray-400 font-medium">Violating Transaction</span>
              <span className="font-bold text-[#111827]">
                <span className="bg-red-50 text-red-700 px-1.5 py-0.5 rounded border border-red-200 mr-1.5 font-bold">{method}</span>
                {endpoint}
              </span>
            </div>

            <div className="flex justify-between items-center border-b pb-2 border-gray-200">
              <span className="text-gray-400 font-medium">Your Claim Token Role</span>
              <span className="font-semibold text-gray-600 uppercase bg-gray-200/60 px-2 py-0.5 rounded text-[11px] font-bold">
                {currentRole}
              </span>
            </div>

            <div className="flex justify-between items-center border-b pb-2 border-gray-200">
              <span className="text-gray-400 font-medium">Required Core Level Clearance</span>
              <div className="flex gap-1">
                {requiredList.map(r => (
                  <span key={r} className="font-bold text-emerald-800 uppercase bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[11px]">
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-400 font-medium">Gateway Shield Action</span>
              <span className="text-red-700 font-semibold uppercase flex items-center space-x-1 font-bold">
                <Key className="w-3.5 h-3.5" />
                <span>API Transaction Purged</span>
              </span>
            </div>
          </div>

          {/* Action Footer Button panels */}
          <div className="flex space-x-3">
            <button
              onClick={onDismiss}
              className="w-full bg-[#111827] hover:bg-slate-800 text-white text-xs font-semibold py-3 px-4 rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer transition-all shadow-md shadow-gray-900/10"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Dismiss Warning & Return</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Compact helper to render small yellow-black warning hazard lines
function TriangleBarStripe() {
  return (
    <div className="flex space-x-0.5 items-center">
      <div className="w-1.5 h-3.5 bg-yellow-400 rotate-12 shrink-0" />
      <div className="w-1.5 h-3.5 bg-black rotate-12 shrink-0" />
      <div className="w-1.5 h-3.5 bg-yellow-400 rotate-12 shrink-0" />
    </div>
  );
}
