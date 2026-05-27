/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ShieldAlert, KeyRound, UserPlus, HelpCircle, ArrowRight, Layers, LogIn } from "lucide-react";
import { User, Session } from "../types.ts";
import { apiFetch } from "../lib/api.ts";

interface AuthViewProps {
  onLoginSuccess: (session: Session) => void;
}

export default function AuthView({ onLoginSuccess }: AuthViewProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register" | "forgot">("login");
  
  // Login states
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Register states
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState<string>("staff");
  const [regSuccess, setRegSuccess] = useState(false);
  const [regError, setRegError] = useState("");

  // Forgot password state
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState(false);

  const demoAccounts = [
    { label: "Admin Account", email: "admin@supply.com", pass: "admin123", role: "ADMIN" },
    { label: "Warehouse Mgr", email: "manager@supply.com", pass: "manager123", role: "MANAGER" },
    { label: "Apex Supplier", email: "supplier@supply.com", pass: "supplier123", role: "SUPPLIER" },
    { label: "Logistics Staff", email: "staff@supply.com", pass: "staff123", role: "STAFF" }
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setLoginError("Please enter both email and password.");
      return;
    }

    setLoginError("");
    setLoginLoading(true);

    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Login credentials unauthorized");
      } else {
        onLoginSuccess(data);
      }
    } catch (err) {
      setLoginError("Endpoint connection refused. Check server configuration.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPassword) {
      setRegError("Please fill out all registration inputs.");
      return;
    }

    setRegError("");
    try {
      const res = await apiFetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          role: regRole
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setRegError(data.error || "Failed to submit partner credentials.");
      } else {
        setRegSuccess(true);
        setLoginEmail(regEmail);
        setLoginPassword(regPassword);
        setTimeout(() => {
          setActiveTab("login");
          setRegSuccess(false);
          setRegName("");
          setRegEmail("");
          setRegPassword("");
        }, 2200);
      }
    } catch (err) {
      setRegError("Register pipeline network error.");
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;

    try {
      await apiFetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail })
      });
      setForgotSuccess(true);
      setTimeout(() => {
        setActiveTab("login");
        setForgotSuccess(false);
        setForgotEmail("");
      }, 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const loadDemo = (email: string, pass: string) => {
    setLoginEmail(email);
    setLoginPassword(pass);
    setLoginError("");
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      {/* Decorative ambient gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#3B82F6]/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#3B82F6]/10 rounded-full blur-[120px]" />

      <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-2xl shadow-xl p-8 relative z-10 text-[#111827]">
        
        {/* App Branding */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-14 h-14 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-center mb-3 shadow-inner">
            <Layers className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="font-display font-medium text-2xl text-[#111827] tracking-tight">
            SmartNexus <span className="text-blue-600 font-light italic">Core</span>
          </h1>
          <p className="text-xs text-[#6B7280] mt-1 uppercase tracking-widest font-mono">
            Smart Logistics & AI forecasting
          </p>
        </div>

        {/* Tab Selection */}
        {activeTab !== "forgot" && (
          <div className="grid grid-cols-2 bg-gray-100 p-1 rounded-xl mb-6 border border-[#E5E7EB]">
            <button
              onClick={() => { setActiveTab("login"); setLoginError(""); }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all duration-300 ${
                activeTab === "login"
                  ? "bg-[#3B82F6] text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              Sign In Node
            </button>
            <button
              onClick={() => { setActiveTab("register"); setRegError(""); }}
              className={`py-2 text-xs font-semibold rounded-lg transition-all duration-300 ${
                activeTab === "register"
                  ? "bg-[#3B82F6] text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              Request Access
            </button>
          </div>
        )}

        {/* SECTION 1: LOGIN */}
        {activeTab === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-[#6B7280] uppercase mb-1.5 font-bold">
                Corporate Email Address
              </label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="example@supply.com"
                className="w-full bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#3B82F6] focus:bg-white rounded-xl px-4 py-2.5 text-[#111827] text-sm focus:outline-none transition-colors"
                required
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-mono text-[#6B7280] uppercase font-bold">
                  Secret Key
                </label>
                <button
                  type="button"
                  onClick={() => setActiveTab("forgot")}
                  className="text-xs text-[#3B82F6] hover:underline font-semibold"
                >
                  Recovery
                </button>
              </div>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#3B82F6] focus:bg-white rounded-xl px-4 py-2.5 text-[#111827] text-sm focus:outline-none transition-colors"
                required
              />
            </div>

            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-xs flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-red-650 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full bg-[#3B82F6] hover:bg-blue-700 disabled:opacity-55 text-white text-sm font-semibold py-2.5 rounded-xl flex items-center justify-center space-x-1 transition-all cursor-pointer shadow-md shadow-blue-500/10"
            >
              <span>{loginLoading ? "Authenticating Session..." : "Establish Secure Session"}</span>
              <LogIn className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* SECTION 2: REGISTER */}
        {activeTab === "register" && (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-[#6B7280] uppercase mb-1.5 font-bold">
                Full Legal Name
              </label>
              <input
                type="text"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Sarah Jenkins"
                className="w-full bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#3B82F6] focus:bg-white rounded-xl px-4 py-2.5 text-[#111827] text-sm focus:outline-none transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#6B7280] uppercase mb-1.5 font-bold">
                Corporate Email Address
              </label>
              <input
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="sjenkins@supply.com"
                className="w-full bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#3B82F6] focus:bg-white rounded-xl px-4 py-2.5 text-[#111827] text-sm focus:outline-none transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#6B7280] uppercase mb-1.5 font-bold">
                Permanent Key
              </label>
              <input
                type="password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Create password"
                className="w-full bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#3B82F6] focus:bg-white rounded-xl px-4 py-2.5 text-[#111827] text-sm focus:outline-none transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#6B7280] uppercase mb-1.5 font-bold">
                Assigned Operational Role
              </label>
              <select
                value={regRole}
                onChange={(e) => setRegRole(e.target.value)}
                className="w-full bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#3B82F6] focus:bg-white rounded-xl px-4 py-2.5 text-[#111827] text-sm focus:outline-none transition-colors cursor-pointer"
              >
                <option value="staff">Logistics Operations Staff</option>
                <option value="warehouse_manager">Warehouse Manager</option>
                <option value="supplier">Affiliated Supplier Node</option>
              </select>
            </div>

            {regError && (
              <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl text-xs flex items-center space-x-2">
                <ShieldAlert className="w-4 h-4 text-red-650 shrink-0" />
                <span>{regError}</span>
              </div>
            )}

            {regSuccess && (
              <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl text-xs flex items-center space-x-2">
                <KeyRound className="w-4 h-4 text-green-600 shrink-0" />
                <span>Registration accepted! Logging you in...</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#3B82F6] hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-xl flex items-center justify-center space-x-1 transition-all cursor-pointer shadow-md shadow-blue-500/10"
            >
              <span>Submit Registration</span>
              <UserPlus className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* SECTION 3: FORGOT PASSWORD */}
        {activeTab === "forgot" && (
          <form onSubmit={handleForgot} className="space-y-4">
            <div className="mb-4 text-left">
              <h2 className="text-[#111827] text-sm font-bold mb-1">Recover Node Key</h2>
              <p className="text-xs text-[#6B7280]">
                Enter your security email address. The console dispatcher will transmit secure OTP overrides instantly.
              </p>
            </div>

            <div>
              <label className="block text-xs font-mono text-[#6B7280] uppercase mb-1.5 font-bold">
                Registered Email Address
              </label>
              <input
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="example@supply.com"
                className="w-full bg-[#F9FAFB] border border-[#E5E7EB] focus:border-[#3B82F6] focus:bg-white rounded-xl px-4 py-2.5 text-[#111827] text-sm focus:outline-none transition-colors"
                required
              />
            </div>

            {forgotSuccess && (
              <div className="bg-green-55 border border-green-200 text-green-800 px-4 py-3 rounded-xl text-xs flex items-center space-x-2">
                <HelpCircle className="w-4 h-4 text-green-600 shrink-0" />
                <span>Simulated link sent. Returning to home...</span>
              </div>
            )}

            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab("login")}
                className="w-1/2 border border-[#E5E7EB] hover:bg-gray-100 text-[#6B7280] text-xs py-2 rounded-xl transition-all cursor-pointer font-semibold"
              >
                Abort
              </button>
              <button
                type="submit"
                className="w-1/2 bg-[#3B82F6] hover:bg-blue-700 text-white text-xs font-semibold py-2 rounded-xl transition-all cursor-pointer shadow-sm"
              >
                Transmit Link
              </button>
            </div>
          </form>
        )}

        {/* Quick Demo Shortcuts */}
        {activeTab === "login" && (
          <div className="mt-6 pt-5 border-t border-[#E5E7EB]">
            <p className="text-xs font-mono text-[#6B7280] uppercase tracking-widest text-center mb-3 font-bold">
              Enterprise Simulation Nodes
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-left">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => loadDemo(account.email, account.pass)}
                  className="bg-[#F9FAFB] hover:bg-gray-200 active:bg-gray-250 border border-[#E5E7EB] px-3.5 py-2.5 rounded-xl transition-all text-left flex flex-col justify-between group cursor-pointer"
                >
                  <span className="text-xs font-bold text-gray-800 group-hover:text-[#3B82F6] transition-colors">
                    {account.label}
                  </span>
                  <div className="flex justify-between items-center mt-1.5">
                    <span className="text-[10px] font-mono text-gray-500 tracking-tight">
                      {account.role}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#3B82F6] group-hover:translate-x-0.5 transition-all" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
