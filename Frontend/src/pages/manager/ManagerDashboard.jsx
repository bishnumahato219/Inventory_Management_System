import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import {
  TrendingUp,
  Car,
  AlertTriangle,
  IndianRupee,
  Layers,
  BarChart3,
  BookOpen,
  Warehouse,
  Truck,
  ArrowRight,
  Clock,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";

const ManagerDashboard = () => {
  const [stats, setStats] = useState({
    totalSales: 0,
    totalRevenue: 0,
    totalCars: 0,
    totalStockUnits: 0,
    inventoryValuation: 0,
    totalSuppliers: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    lowStock: [],
    recentBookings: [],
    revenueTrend: [],
    modelDistribution: [],
  });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async (showLoader = false) => {
    try {
      if (showLoader) setLoading(true);
      const res = await API.get("/reports/dashboard");
      setStats((prev) => ({ ...prev, ...res.data }));
    } catch (err) {
      console.error("Dashboard Load Error:", err);
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData(true);
    const interval = setInterval(() => fetchDashboardData(false), 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-orange-500 border-t-transparent"></div>
          <p className="font-black uppercase tracking-widest text-slate-400 text-[10px] md:text-xs text-center px-4">
            Syncing Mahato Motors Analytics...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-0 space-y-6 md:space-y-8 font-sans overflow-x-hidden">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 uppercase tracking-tighter">
            Executive <span className="text-orange-600">Summary</span>
          </h2>
          <p className="text-slate-500 text-xs md:text-base font-medium mt-1">
            Real-time dealership performance, pipeline, and stock health.
          </p>
        </div>
        <div className="flex self-start md:self-center items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100 text-[9px] md:text-xs font-black uppercase tracking-widest text-slate-600">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
          Live System Status
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: "Manage Cars", to: "/admin/cars", icon: <Car size={15} /> },
          { label: "Bookings", to: "/manager/stock", icon: <BookOpen size={15} /> },
          { label: "Stock Terminal", to: "/manager/StockManagement", icon: <Warehouse size={15} /> },
          { label: "Suppliers", to: "/manager/suppliers", icon: <Truck size={15} /> },
          { label: "Full Reports", to: "/manager/reports", icon: <BarChart3 size={15} /> },
        ].map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex items-center justify-between bg-white hover:bg-slate-900 hover:text-white text-slate-700 px-4 py-3 rounded-2xl border border-slate-100 shadow-sm text-[10px] font-black uppercase tracking-widest transition-all"
          >
            <span className="flex items-center gap-2">
              {item.icon} {item.label}
            </span>
            <ArrowRight size={13} />
          </Link>
        ))}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        <div className="relative overflow-hidden bg-slate-900 rounded-[2rem] p-6 text-white shadow-2xl">
          <div className="bg-orange-500 w-10 h-10 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-orange-500/20">
            <IndianRupee size={20} />
          </div>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[9px] mb-1">
            Total Revenue
          </p>
          <h3 className="text-2xl md:text-3xl font-black tracking-tight">
            ₹{(stats.totalRevenue || 0).toLocaleString("en-IN")}
          </h3>
          <p className="mt-3 text-slate-300 text-[10px] font-bold uppercase tracking-wider">
            {stats.totalSales} vehicles delivered
          </p>
        </div>

        <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-xl shadow-slate-200/40">
          <div className="bg-blue-50 w-10 h-10 rounded-xl flex items-center justify-center mb-4 text-blue-600">
            <Car size={20} />
          </div>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[9px] mb-1">
            Fleet &amp; Stock
          </p>
          <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            {stats.totalStockUnits} <span className="text-xs text-slate-400 font-medium">Units</span>
          </h3>
          <p className="mt-3 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
            {stats.totalCars} variants • ₹{(stats.inventoryValuation || 0).toLocaleString("en-IN")}
          </p>
        </div>

        <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-xl shadow-slate-200/40">
          <div className="bg-orange-50 w-10 h-10 rounded-xl flex items-center justify-center mb-4 text-orange-600">
            <Clock size={20} />
          </div>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[9px] mb-1">
            Booking Queue
          </p>
          <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            {(stats.pendingBookings || 0) + (stats.confirmedBookings || 0)}{" "}
            <span className="text-xs text-slate-400 font-medium">Active</span>
          </h3>
          <p className="mt-3 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
            {stats.pendingBookings} pending • {stats.confirmedBookings} confirmed
          </p>
        </div>

        <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-xl shadow-slate-200/40">
          <div className="bg-green-50 w-10 h-10 rounded-xl flex items-center justify-center mb-4 text-green-600">
            <Layers size={20} />
          </div>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[9px] mb-1">
            Vendor Network
          </p>
          <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            {stats.totalSuppliers} <span className="text-xs text-slate-400 font-medium">Suppliers</span>
          </h3>
          <p className="mt-3 text-red-500 text-[10px] font-bold uppercase tracking-wider">
            {stats.lowStock?.length || 0} low stock alerts
          </p>
        </div>
      </div>

      {/* Visual Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="text-orange-600" size={20} />
            <h3 className="text-base md:text-lg font-black text-slate-800 uppercase tracking-tight">
              Revenue Trends
            </h3>
          </div>
          <div className="h-60 md:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.revenueTrend}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" fontSize={9} fontWeight="bold" axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  formatter={(val) => [`₹${Number(val).toLocaleString("en-IN")}`, "Revenue"]}
                  contentStyle={{ borderRadius: "16px", border: "none", boxShadow: "0 10px 15px rgba(0,0,0,0.1)" }}
                />
                <Area type="monotone" dataKey="amount" stroke="#f97316" fillOpacity={1} fill="url(#colorRev)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="text-blue-600" size={20} />
            <h3 className="text-base md:text-lg font-black text-slate-800 uppercase tracking-tight">
              Sales by Model
            </h3>
          </div>
          <div className="h-60 md:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.modelDistribution}>
                <XAxis dataKey="model" fontSize={9} fontWeight="bold" axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "#f8fafc" }} />
                <Bar dataKey="sales" radius={[8, 8, 0, 0]}>
                  {stats.modelDistribution?.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "#1e293b" : "#3b82f6"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Bookings + Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Recent Bookings */}
        <div className="bg-white rounded-[2rem] p-6 md:p-8 border border-slate-100 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-orange-50 p-2 rounded-xl text-orange-600">
                <BookOpen size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">
                  Recent Bookings
                </h3>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                  Latest customer reservations
                </p>
              </div>
            </div>
            <Link to="/manager/stock" className="text-[10px] font-black uppercase text-orange-600 hover:underline">
              Manage Queue
            </Link>
          </div>
          <div className="space-y-3">
            {stats.recentBookings?.map((b) => (
              <div key={b._id} className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-black text-slate-800 uppercase truncate">
                    {b.customer?.name || "Customer"}
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase truncate">
                    {b.car?.modelName || "Vehicle"} {b.car?.variant ? `• ${b.car.variant}` : ""}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase bg-white border border-slate-200 text-slate-700 shrink-0">
                  {b.status}
                </span>
              </div>
            ))}
            {(!stats.recentBookings || stats.recentBookings.length === 0) && (
              <p className="py-10 text-center text-slate-400 font-bold text-xs uppercase">
                No recent bookings found.
              </p>
            )}
          </div>
        </div>

        {/* Low Stock Alerts Section */}
        <div className="bg-white rounded-[2rem] p-6 md:p-8 border border-slate-100 shadow-xl">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-red-100 p-2 rounded-xl text-red-600">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">
                  Inventory Warnings
                </h3>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                  Stock levels below threshold
                </p>
              </div>
            </div>
            <span className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-red-100">
              {stats.lowStock?.length || 0} Alerts
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {stats.lowStock?.map((car) => (
              <div
                key={car._id}
                className="p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-red-100 transition-all group"
              >
                <p className="text-xs font-black text-slate-800 uppercase line-clamp-1 group-hover:text-red-600 transition-colors">
                  {car.modelName}
                </p>
                <p className="text-[9px] font-bold text-slate-400 uppercase">{car.variant}</p>
                <div className="flex items-end justify-between mt-2">
                  <span className="text-xl font-black text-red-600">{car.stock}</span>
                  <span className="text-[9px] text-slate-400 font-bold uppercase">In Stock</span>
                </div>
              </div>
            ))}
            {(!stats.lowStock || stats.lowStock.length === 0) && (
              <div className="col-span-full py-10 text-center text-slate-400 font-bold text-xs uppercase italic tracking-widest">
                All inventory levels are currently healthy.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManagerDashboard;
