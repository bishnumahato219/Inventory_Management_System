import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  Cell,
} from "recharts";
import {
  Car,
  AlertTriangle,
  TrendingUp,
  History,
  IndianRupee,
  ShieldCheck,
  Users,
  BarChart3,
  BookOpen,
  Warehouse,
  Truck,
  ArrowRight,
  Clock,
} from "lucide-react";

const COLORS = ["#f97316", "#3b82f6", "#1e293b", "#10b981", "#8b5cf6"];

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalCars: 0,
    totalStockUnits: 0,
    outOfStockCount: 0,
    totalRevenue: 0,
    totalSales: 0,
    totalUsers: 0,
    totalSuppliers: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    recentCars: [],
    recentBookings: [],
    lowStock: [],
    monthlyRevenue: [],
    modelDistribution: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await API.get("/dashboard/stats");
        setStats((prev) => ({ ...prev, ...res.data }));
      } catch (err) {
        console.error("Dashboard Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 p-4">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-orange-500 border-t-transparent"></div>
          <p className="font-black uppercase tracking-widest text-slate-400 text-[10px] text-center">
            Syncing Executive Intelligence...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-0 space-y-6 md:space-y-8 font-sans">
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl md:text-4xl font-black text-slate-900 uppercase tracking-tighter">
            Admin <span className="text-orange-600">Control</span>
          </h2>
          <p className="text-slate-500 text-sm font-medium mt-1">
            Dealership operations, user access, inventory, and financial trajectory.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100 text-[10px] font-bold text-slate-600 self-start lg:self-center">
          <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse"></span>
          Administrator Access Active
        </div>
      </div>

      {/* QUICK ACCESS SHORTCUTS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Users", to: "/admin/users", icon: <Users size={15} /> },
          { label: "Cars", to: "/admin/cars", icon: <Car size={15} /> },
          { label: "Bookings", to: "/admin/bookings", icon: <BookOpen size={15} /> },
          { label: "Suppliers", to: "/manager/suppliers", icon: <Truck size={15} /> },
          { label: "Stock", to: "/manager/StockManagement", icon: <Warehouse size={15} /> },
          { label: "Reports", to: "/manager/reports", icon: <BarChart3 size={15} /> },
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

      {/* TOP KPI GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        <div className="relative overflow-hidden group bg-slate-900 rounded-[2rem] p-6 text-white shadow-xl">
          <div className="bg-orange-500 w-10 h-10 rounded-xl flex items-center justify-center mb-4 shadow-lg">
            <IndianRupee size={20} />
          </div>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[9px] mb-1">
            Life-Time Revenue
          </p>
          <h3 className="text-2xl md:text-3xl font-black tracking-tight">
            ₹{(stats.totalRevenue || 0).toLocaleString("en-IN")}
          </h3>
          <p className="mt-3 text-slate-300 text-[10px] font-bold uppercase tracking-wider">
            {stats.totalSales} delivered orders
          </p>
        </div>

        <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-md">
          <div className="bg-blue-50 w-10 h-10 rounded-xl flex items-center justify-center mb-4 text-blue-600">
            <Car size={20} />
          </div>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[9px] mb-1">
            Fleet &amp; Stock
          </p>
          <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            {stats.totalCars} <span className="text-xs text-slate-400 uppercase">Models</span>
          </h3>
          <p className="mt-3 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
            {stats.totalStockUnits} units • {stats.outOfStockCount} out of stock
          </p>
        </div>

        <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-md">
          <div className="bg-orange-50 w-10 h-10 rounded-xl flex items-center justify-center mb-4 text-orange-600">
            <Clock size={20} />
          </div>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[9px] mb-1">
            Active Pipeline
          </p>
          <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            {(stats.pendingBookings || 0) + (stats.confirmedBookings || 0)}{" "}
            <span className="text-xs text-slate-400 uppercase">Open</span>
          </h3>
          <p className="mt-3 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
            {stats.pendingBookings} pending • {stats.confirmedBookings} confirmed
          </p>
        </div>

        <div className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-md">
          <div className="bg-purple-50 w-10 h-10 rounded-xl flex items-center justify-center mb-4 text-purple-600">
            <Users size={20} />
          </div>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[9px] mb-1">
            Ecosystem Accounts
          </p>
          <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            {stats.totalUsers} <span className="text-xs text-slate-400 uppercase">Users</span>
          </h3>
          <p className="mt-3 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
            {stats.totalSuppliers} active suppliers
          </p>
        </div>
      </div>

      {/* CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="text-orange-600" size={20} />
            <h3 className="text-md font-black text-slate-800 uppercase tracking-tight">
              Monthly Revenue Trends
            </h3>
          </div>
          <div className="h-60 md:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.monthlyRevenue}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" fontSize={9} fontWeight="bold" axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Revenue"]}
                  contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px rgba(0,0,0,0.1)" }}
                />
                <Area type="monotone" dataKey="amount" stroke="#f97316" fill="url(#colorRev)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <BarChart3 className="text-blue-600" size={20} />
            <h3 className="text-md font-black text-slate-800 uppercase tracking-tight">
              Sales by Model
            </h3>
          </div>
          <div className="h-60 md:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.modelDistribution}>
                <XAxis dataKey="model" fontSize={9} fontWeight="bold" axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: "#f8fafc" }} />
                <Bar dataKey="sales" radius={[6, 6, 0, 0]}>
                  {stats.modelDistribution?.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* RECENT BOOKINGS + INVENTORY LEDGER + STOCK ALERTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        {/* RECENT BOOKINGS */}
        <div className="bg-white rounded-[2rem] p-6 md:p-8 border border-slate-100 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="bg-orange-50 p-2 rounded-lg text-orange-600">
                <BookOpen size={18} />
              </div>
              <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">
                Recent Bookings
              </h3>
            </div>
            <Link to="/admin/bookings" className="text-[10px] font-black uppercase text-orange-600 hover:underline">
              View All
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
                    {b.car?.modelName || "Vehicle"}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase bg-white border border-slate-200 text-slate-700 shrink-0">
                  {b.status}
                </span>
              </div>
            ))}
            {(!stats.recentBookings || stats.recentBookings.length === 0) && (
              <p className="py-8 text-center text-[10px] font-bold uppercase text-slate-400">
                No recent bookings.
              </p>
            )}
          </div>
        </div>

        {/* INVENTORY LEDGER */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-lg overflow-hidden">
          <div className="p-6 md:p-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-slate-900 p-2 rounded-lg text-white">
                <History size={18} />
              </div>
              <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">
                Recent Fleet
              </h3>
            </div>
            <Link to="/admin/cars" className="text-[10px] font-black uppercase text-orange-600 hover:underline">
              Manage
            </Link>
          </div>

          <div className="overflow-x-auto px-6 pb-8">
            <table className="w-full text-left">
              <thead>
                <tr className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                  <th className="pb-3">Model</th>
                  <th className="pb-3 text-center">Stock</th>
                  <th className="pb-3 text-right">On-Road</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentCars.map((car) => (
                  <tr key={car._id} className="border-b border-slate-50 last:border-0">
                    <td className="py-3">
                      <p className="text-xs font-black text-slate-800 uppercase">{car.modelName}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase">{car.variant}</p>
                    </td>
                    <td className="py-3 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[9px] font-black ${
                          car.stock < 5 ? "bg-red-50 text-red-600" : "bg-slate-50 text-slate-600"
                        }`}
                      >
                        {car.stock}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <p className="text-xs font-black text-slate-900">
                        ₹{(car.onRoadPrice || car.exShowroomPrice)?.toLocaleString("en-IN")}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ALERTS SECTION */}
        <div className="bg-white rounded-[2rem] p-6 md:p-8 border border-slate-100 shadow-lg">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-red-50 p-2 rounded-lg text-red-600">
              <AlertTriangle size={18} />
            </div>
            <h3 className="text-base font-black text-slate-800 uppercase tracking-tight">
              Stock Alerts
            </h3>
          </div>
          <div className="space-y-3">
            {stats.lowStock?.map((car) => (
              <div
                key={car._id}
                className="p-4 bg-slate-50 rounded-2xl flex justify-between items-center border border-transparent hover:border-red-100 transition-all"
              >
                <div>
                  <p className="text-[10px] font-black text-slate-800 uppercase">{car.modelName}</p>
                  <p className="text-[8px] text-slate-400 font-bold uppercase">{car.variant}</p>
                </div>
                <div className="text-red-600 font-black text-sm">
                  {car.stock} <span className="text-[8px] uppercase text-slate-400">Left</span>
                </div>
              </div>
            ))}
            {stats.lowStock?.length === 0 && (
              <div className="py-8 text-center">
                <ShieldCheck size={32} className="mx-auto text-green-400 mb-2" />
                <p className="text-[10px] text-slate-400 font-bold uppercase">All levels stable</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
