import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../../api/axios";
import {
  LayoutDashboard,
  CheckCircle,
  Clock,
  TrendingUp,
  Loader2,
  BarChart3,
  BookOpen,
  Warehouse,
  ArrowDownLeft,
  ArrowUpRight,
  Truck,
} from "lucide-react";

export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [empReport, setEmpReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const meRes = await API.get("/auth/me");
        if (meRes.data.role !== "employee") return navigate("/");
        setEmployee(meRes.data);

        const [bookingsRes, reportRes] = await Promise.all([
          API.get("/bookings"),
          API.get(`/reports/employee?year=${new Date().getFullYear()}`).catch(() => ({ data: null })),
        ]);
        setBookings(bookingsRes.data || []);
        setEmpReport(reportRes.data);
      } catch (err) {
        console.error("Dashboard Sync Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 text-orange-500 animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            Syncing Intelligence...
          </p>
        </div>
      </div>
    );
  }

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;
  const deliveredCount = bookings.filter((b) => b.status === "delivered").length;
  const recentBookings = bookings.slice(0, 6);
  const recentActivity = empReport?.recentActivity?.slice(0, 6) || [];

  return (
    <div className="p-4 md:p-0 space-y-6 md:space-y-8 animate-in fade-in duration-500">
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 uppercase tracking-tighter leading-none">
            Operations <span className="text-orange-600">Dashboard</span>
          </h1>
          <p className="text-slate-500 text-xs md:text-sm font-medium">
            Welcome back, <span className="text-slate-900 font-bold">{employee?.name?.split(" ")[0]}</span>. Live bookings, stock actions, and performance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/bookings"
            className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-orange-500 text-slate-800 px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-sm transition-all"
          >
            <BookOpen size={14} /> Manage Bookings
          </Link>
          <Link
            to="/manager/StockManagement"
            className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-orange-500 text-slate-800 px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-sm transition-all"
          >
            <Warehouse size={14} /> Stock Terminal
          </Link>
          <Link
            to="/employee/reports"
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-orange-600 text-white px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg transition-all"
          >
            <BarChart3 size={14} /> Monthly &amp; Yearly Report
          </Link>
        </div>
      </div>

      {/* STATISTICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        <StatCard
          title="Pending Review"
          value={pendingCount}
          icon={<Clock className="text-orange-500" size={22} />}
          desc="Awaiting confirmation"
        />
        <StatCard
          title="Confirmed Ready"
          value={confirmedCount}
          icon={<Truck className="text-blue-500" size={22} />}
          desc="Ready for delivery"
        />
        <StatCard
          title="Total Delivered"
          value={deliveredCount}
          icon={<CheckCircle className="text-green-500" size={22} />}
          desc="Completed dispatches"
        />
        <StatCard
          title="My Yearly Actions"
          value={empReport?.summary?.totalActions || 0}
          icon={<TrendingUp className="text-purple-500" size={22} />}
          desc={`${empReport?.summary?.deliveries || 0} deliveries this year`}
        />
      </div>

      {/* BOOKINGS QUEUE + MY STOCK ACTIVITY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Recent Bookings */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden">
          <div className="p-6 flex items-center justify-between border-b border-slate-50">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <LayoutDashboard size={16} className="text-orange-500" /> Recent Bookings Queue
            </h3>
            <Link to="/admin/bookings" className="text-[10px] font-black uppercase text-orange-600 hover:underline">
              Open All
            </Link>
          </div>
          <div className="p-6 space-y-3">
            {recentBookings.length === 0 ? (
              <p className="py-8 text-center text-xs font-bold uppercase text-slate-400">
                No bookings found.
              </p>
            ) : (
              recentBookings.map((b) => (
                <div key={b._id} className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-800 uppercase truncate">
                      {b.customer?.name || "Customer"}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase truncate">
                      {b.car?.modelName || "Vehicle"} • Advance ₹{(b.advanceAmount || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-[9px] font-black uppercase shrink-0 ${
                      b.status === "delivered"
                        ? "bg-green-100 text-green-700"
                        : b.status === "confirmed"
                        ? "bg-blue-100 text-blue-700"
                        : b.status === "cancelled"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {b.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* My Recent Stock Logs */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden">
          <div className="p-6 flex items-center justify-between border-b border-slate-50">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <BarChart3 size={16} className="text-blue-500" /> My Recent Activity
            </h3>
            <Link to="/employee/reports" className="text-[10px] font-black uppercase text-orange-600 hover:underline">
              Full Report
            </Link>
          </div>
          <div className="p-6 space-y-3">
            {recentActivity.length === 0 ? (
              <p className="py-8 text-center text-xs font-bold uppercase text-slate-400">
                No personal stock movements logged this year yet.
              </p>
            ) : (
              recentActivity.map((item) => (
                <div key={item._id} className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-800 uppercase truncate">
                      {item.modelName} {item.variant ? `(${item.variant})` : ""}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium truncate">
                      {item.reason} • {new Date(item.date).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase shrink-0 ${
                      item.action === "IN" ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {item.action === "IN" ? <ArrowDownLeft size={11} /> : <ArrowUpRight size={11} />}
                    {item.action} ({item.quantity})
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, desc }) {
  return (
    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl group hover:-translate-y-1 transition-all duration-300">
      <div className="flex justify-between items-center mb-4">
        <div className="bg-slate-50 p-3 rounded-2xl group-hover:bg-orange-50 transition-colors">
          {icon}
        </div>
        <p className="text-3xl font-black text-slate-900 tracking-tighter">{value}</p>
      </div>
      <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</h2>
      <p className="text-[11px] text-slate-400 font-medium">{desc}</p>
    </div>
  );
}
