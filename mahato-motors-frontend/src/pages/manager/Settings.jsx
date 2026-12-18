import React, { useState } from "react";
import API from "../../api/axios";
import { User, Shield, Bell, FileText, Save, Key, Mail, Fingerprint } from "lucide-react";

const Settings = () => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const userId = user?._id || user?.id;
  const [activeTab, setActiveTab] = useState("profile");
  const [prefs, setPrefs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("systemPrefs") || '{"lowStockAlerts":true,"autoInvoicing":true}');
    } catch {
      return { lowStockAlerts: true, autoInvoicing: true };
    }
  });
  
  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    currentPassword: "",
    newPassword: "",
  });

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!userId) {
      alert("Session error: Please log in again.");
      return;
    }
    try {
      const res = await API.put(`/users/profile/${userId}`, profileData);
      if (res.data?.user) {
        localStorage.setItem("user", JSON.stringify({ ...user, ...res.data.user }));
      }
      setProfileData((prev) => ({ ...prev, currentPassword: "", newPassword: "" }));
      alert("Profile updated successfully! Security protocols refreshed.");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update profile");
    }
  };

  const togglePref = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    localStorage.setItem("systemPrefs", JSON.stringify(next));
  };

  return (
    <div className="p-4 md:p-0 space-y-6 md:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* 1. HEADER SECTION - Responsive Text and Layout */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 uppercase tracking-tighter leading-none">
            Control <span className="text-orange-600">Center</span>
          </h2>
          <p className="text-slate-500 text-xs md:text-sm font-medium mt-2">Manage professional identity and system preferences.</p>
        </div>
        <div className="bg-orange-50 px-4 py-2 rounded-2xl border border-orange-100 self-start md:self-center">
          <p className="text-[9px] md:text-[10px] font-black text-orange-600 uppercase tracking-widest flex items-center gap-2">
            <Fingerprint size={14} /> Security Status: Active
          </p>
        </div>
      </div>

      {/* 2. TAB NAVIGATION - Scrollable on mobile to prevent wrapping */}
      <div className="flex bg-white p-1.5 md:p-2 rounded-2xl border border-slate-100 shadow-sm w-full md:w-fit gap-2 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab("profile")}
          className={`flex items-center gap-2 px-4 md:px-6 py-2.5 md:py-3 rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all whitespace-nowrap ${
            activeTab === "profile" 
            ? "bg-slate-900 text-white shadow-lg" 
            : "text-slate-400 hover:bg-slate-50"
          }`}
        >
          <User size={14} /> My Profile
        </button>
        {(user.role === "admin" || user.role === "manager") && (
          <button
            onClick={() => setActiveTab("system")}
            className={`flex items-center gap-2 px-4 md:px-6 py-2.5 md:py-3 rounded-xl font-black text-[9px] md:text-[10px] uppercase tracking-widest transition-all whitespace-nowrap ${
              activeTab === "system" 
              ? "bg-slate-900 text-white shadow-lg" 
              : "text-slate-400 hover:bg-slate-50"
            }`}
          >
            <Shield size={14} /> System Operations
          </button>
        )}
      </div>

      {/* 3. TAB CONTENT: PROFILE */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 items-start">
          {/* Main Form */}
          <div className="lg:col-span-2 bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-xl">
            <form onSubmit={handleProfileUpdate} className="space-y-6 md:space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div className="space-y-2">
                  <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Display Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    <input
                      type="text"
                      className="w-full pl-11 pr-4 py-3.5 md:py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all font-bold text-sm"
                      value={profileData.name}
                      onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    <input
                      type="email"
                      disabled
                      className="w-full pl-11 pr-4 py-3.5 md:py-4 bg-slate-100 border border-slate-100 rounded-2xl text-slate-400 cursor-not-allowed font-bold text-sm"
                      value={profileData.email}
                    />
                  </div>
                </div>
              </div>
              
              <div className="pt-4 md:pt-6 border-t border-slate-50">
                <h3 className="text-xs md:text-sm font-black text-slate-800 uppercase tracking-tight mb-4 md:mb-6 flex items-center gap-2">
                  <Key size={18} className="text-orange-500" /> Security Update
                </h3>
                <div className="max-w-md space-y-2">
                  <label className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">New Password</label>
                  <input
                    type="password"
                    value={profileData.newPassword}
                    className="w-full p-3.5 md:p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all font-bold text-sm"
                    placeholder="Leave blank to maintain current"
                    onChange={(e) => setProfileData({...profileData, newPassword: e.target.value})}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 w-full md:w-fit bg-slate-900 hover:bg-orange-600 text-white font-black uppercase tracking-widest text-[10px] md:text-xs px-8 md:px-10 py-4 rounded-2xl transition-all shadow-xl active:scale-95"
              >
                <Save size={18} /> Sync Details
              </button>
            </form>
          </div>

          {/* Role Info Card */}
          <div className="bg-orange-600 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="text-lg md:text-xl font-black uppercase tracking-tighter mb-4">Staff Role</h3>
              <p className="text-orange-100 text-xs md:text-sm font-medium leading-relaxed opacity-80">
                Your account is provisioned as <span className="text-white font-black">"{user.role?.toUpperCase()}"</span>. 
                Access levels are governed by administrative protocol.
              </p>
              <div className="mt-6 md:mt-8 pt-6 md:pt-8 border-t border-white/20">
                <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-white/60">Registered UID</p>
                <p className="text-[10px] font-mono mt-1 opacity-100 break-all">{userId}</p>
              </div>
            </div>
            <Shield className="absolute -bottom-6 -right-6 md:-bottom-10 md:-right-10 text-white opacity-10 w-32 h-32 md:w-44 md:h-44" />
          </div>
        </div>
      )}

      {/* 4. TAB CONTENT: SYSTEM - Optimized Grid for Toggle Cards */}
      {activeTab === "system" && (
        <div className="bg-white p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-xl space-y-8 md:space-y-10">
          <div>
            <h3 className="text-lg md:text-xl font-black text-slate-900 uppercase tracking-tighter mb-2">Automated Operations</h3>
            <p className="text-slate-500 text-xs md:text-sm font-medium">Configure global dealership logic and automation.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            {[
              { key: "lowStockAlerts", label: "Low Stock Alerts", desc: "Notify managers on inventory thresholds.", icon: <Bell size={18} className="text-orange-500"/> },
              { key: "autoInvoicing", label: "Auto-Invoicing", desc: "Generate PDF ledgers upon sale.", icon: <FileText size={18} className="text-blue-500"/> }
            ].map((pref) => (
              <div key={pref.key} className="bg-slate-50 p-5 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 flex items-start justify-between group hover:bg-white hover:border-orange-200 transition-all">
                <div className="flex gap-3 md:gap-4">
                  <div className="bg-white p-2.5 md:p-3 rounded-xl shadow-sm shrink-0">{pref.icon}</div>
                  <div className="min-w-0">
                    <p className="text-[11px] md:text-sm font-black text-slate-800 uppercase tracking-tight truncate">{pref.label}</p>
                    <p className="text-[9px] md:text-[10px] text-slate-400 font-bold uppercase mt-1 leading-tight">{pref.desc}</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer pt-1 shrink-0">
                  <input type="checkbox" checked={!!prefs[pref.key]} onChange={() => togglePref(pref.key)} className="sr-only peer" />
                  <div className="w-10 md:w-11 h-5 md:h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] md:after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 md:after:h-5 after:w-4 md:after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                </label>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;