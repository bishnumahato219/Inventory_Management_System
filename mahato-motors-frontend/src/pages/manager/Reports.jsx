import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  ShieldAlert,
  TrendingUp,
  Car,
  IndianRupee,
  BarChart3,
  Download,
  Printer,
  RefreshCw,
  Layers,
  AlertTriangle,
  History,
  ArrowDownLeft,
  ArrowUpRight,
  PieChart as PieIcon,
} from "lucide-react";

const CHART_COLORS = ["#f97316", "#1e293b", "#3b82f6", "#10b981", "#8b5cf6"];

export default function ADReports() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await API.get("/reports/dashboard");
      setData(res.data);
    } catch (err) {
      setError(
        err.response?.status === 403
          ? "Administrative Access Denied: Verify Role Permissions."
          : "Network Error: Unable to fetch audit data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ["Metric", "Value"],
      ["Total Revenue (INR)", data.totalRevenue || 0],
      ["Delivered Sales", data.totalSales || 0],
      ["Total Models", data.totalCars || 0],
      ["Total Stock Units", data.totalStockUnits || 0],
      ["Inventory Valuation (INR)", data.inventoryValuation || 0],
      ["Out of Stock Models", data.outOfStock || 0],
      ["Pending Bookings", data.pendingBookings || 0],
      ["Confirmed Bookings", data.confirmedBookings || 0],
      [],
      ["Model", "Units Sold", "Revenue (INR)"],
      ...(data.modelDistribution || []).map((m) => [m.model, m.sales, m.revenue || 0]),
      [],
      ["Low Stock Model", "Variant", "Remaining Stock"],
      ...(data.lowStock || []).map((c) => [c.modelName, c.variant, c.stock]),
    ];

    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `mahato-motors-report-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center font-black text-slate-300 uppercase tracking-widest text-[10px] md:text-xs animate-pulse">
        Initialising Audit Sequence...
      </div>
    );
  }

  const bookingBreakdown = data?.bookingStatusBreakdown || [];
  const fuelBreakdown = data?.fuelDistribution || [];
  const modelDist = data?.modelDistribution || [];
  const lowStock = data?.lowStock || [];
  const stockHistory = data?.stockHistory || [];

  return (
    <div className="p-4 md:p-0 space-y-6 md:space-y-8 animate-in fade-in duration-700">
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 uppercase tracking-tighter">
            System <span className="text-orange-600">Reports &amp; Audit</span>
          </h1>
          <p className="text-slate-500 text-xs md:text-sm font-medium mt-1">
            Comprehensive revenue, sales performance, inventory valuation, and stock movement audit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            onClick={fetchAnalytics}
            className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 hover:border-orange-500 px-4 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-sm transition-all"
          >
            <RefreshCw size={14} /> Refresh
          </button>
          <button
            onClick={exportCsv}
            className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 hover:bg-orange-50 hover:text-orange-600 px-4 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-sm transition-all"
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-slate-900 hover:bg-orange-600 text-white px-5 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg transition-all"
          >
            <Printer size={14} /> Print
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 px-6 py-4 rounded-2xl border border-red-100 flex items-center gap-3 font-bold text-xs uppercase tracking-widest">
          <ShieldAlert size={16} className="shrink-0" /> {error}
        </div>
      )}

      {/* KPI TILES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        <ReportTile
          label="Delivered Revenue"
          value={`₹${(data?.totalRevenue || 0).toLocaleString("en-IN")}`}
          sub={`${data?.totalSales || 0} completed deliveries`}
          icon={<IndianRupee size={20} className="text-green-600" />}
          accent="bg-green-50"
        />
        <ReportTile
          label="Inventory Valuation"
          value={`₹${(data?.inventoryValuation || 0).toLocaleString("en-IN")}`}
          sub={`${data?.totalStockUnits || 0} units across ${data?.totalCars || 0} models`}
          icon={<Car size={20} className="text-blue-600" />}
          accent="bg-blue-50"
        />
        <ReportTile
          label="Booking Pipeline"
          value={(data?.pendingBookings || 0) + (data?.confirmedBookings || 0)}
          sub={`${data?.pendingBookings || 0} pending • ${data?.confirmedBookings || 0} confirmed`}
          icon={<Layers size={20} className="text-orange-600" />}
          accent="bg-orange-50"
        />
        <ReportTile
          label="Stock Alerts"
          value={lowStock.length}
          sub={`${data?.outOfStock || 0} out of stock`}
          icon={<AlertTriangle size={20} className="text-red-600" />}
          accent="bg-red-50"
        />
      </div>

      {/* SECTION TABS */}
      <div className="flex bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm w-full md:w-fit gap-1 overflow-x-auto no-print">
        {[
          { id: "overview", label: "Charts & Breakdown" },
          { id: "models", label: "Model Performance & Low Stock" },
          { id: "ledger", label: "Stock Audit Ledger" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? "bg-slate-900 text-white shadow"
                : "text-slate-400 hover:text-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="space-y-6 md:space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {/* Revenue Trend */}
            <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl">
              <h3 className="text-xs md:text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                <TrendingUp size={18} className="text-orange-600" /> Revenue Trend (Delivered)
              </h3>
              <div className="h-64 md:h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data?.revenueTrend || []}>
                    <defs>
                      <linearGradient id="repRevGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: "bold" }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9 }} />
                    <Tooltip
                      formatter={(val) => [`₹${Number(val).toLocaleString("en-IN")}`, "Revenue"]}
                      contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px rgba(0,0,0,0.1)" }}
                    />
                    <Area type="monotone" dataKey="amount" stroke="#f97316" fill="url(#repRevGrad)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Sales by Model */}
            <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl">
              <h3 className="text-xs md:text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                <BarChart3 size={18} className="text-blue-600" /> Sales by Model
              </h3>
              <div className="h-64 md:h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={modelDist}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="model" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: "bold" }} />
                    <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 9 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 15px rgba(0,0,0,0.1)" }}
                    />
                    <Bar dataKey="sales" name="Units Sold" radius={[8, 8, 0, 0]}>
                      {modelDist.map((_, index) => (
                        <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Fuel Type & Booking Status Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl">
              <h3 className="text-xs md:text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                <PieIcon size={18} className="text-purple-600" /> Booking Status Breakdown
              </h3>
              {bookingBreakdown.length === 0 ? (
                <p className="py-16 text-center text-xs font-bold uppercase text-slate-400">No bookings recorded yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={bookingBreakdown} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={4}>
                          {bookingBreakdown.map((_, idx) => (
                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-3">
                    {bookingBreakdown.map((item, idx) => (
                      <div key={item.name} className="flex items-center justify-between bg-slate-50 px-4 py-3 rounded-2xl">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
                          <span className="text-xs font-black uppercase text-slate-700">{item.name}</span>
                        </div>
                        <span className="text-sm font-black text-slate-900">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl">
              <h3 className="text-xs md:text-sm font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                <PieIcon size={18} className="text-green-600" /> Delivered Sales by Fuel Type
              </h3>
              {fuelBreakdown.length === 0 ? (
                <p className="py-16 text-center text-xs font-bold uppercase text-slate-400">No delivered sales recorded yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={fuelBreakdown} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={4}>
                          {fuelBreakdown.map((_, idx) => (
                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-3">
                    {fuelBreakdown.map((item, idx) => (
                      <div key={item.name} className="flex items-center justify-between bg-slate-50 px-4 py-3 rounded-2xl">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }} />
                          <span className="text-xs font-black uppercase text-slate-700">{item.name}</span>
                        </div>
                        <span className="text-sm font-black text-slate-900">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "models" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          {/* Best Selling Models */}
          <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl space-y-5">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <TrendingUp size={18} className="text-orange-600" /> Top Selling Models
            </h3>
            {modelDist.length === 0 ? (
              <p className="py-10 text-center text-xs font-bold uppercase text-slate-400">No delivered sales data available.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                      <th className="pb-3">Model</th>
                      <th className="pb-3 text-center">Units Sold</th>
                      <th className="pb-3 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {modelDist.map((m) => (
                      <tr key={m.model}>
                        <td className="py-3.5 text-xs font-black text-slate-800 uppercase">{m.model}</td>
                        <td className="py-3.5 text-center text-sm font-black text-slate-900">{m.sales}</td>
                        <td className="py-3.5 text-right text-sm font-black text-orange-600">
                          ₹{(m.revenue || 0).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Low Stock & Out-of-Stock Alerts */}
          <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl space-y-5">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <AlertTriangle size={18} className="text-red-600" /> Low Stock Watchlist (&lt; 5 Units)
            </h3>
            {lowStock.length === 0 ? (
              <p className="py-10 text-center text-xs font-bold uppercase text-slate-400">All inventory levels are healthy.</p>
            ) : (
              <div className="space-y-3">
                {lowStock.map((car) => (
                  <div key={car._id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                    <div>
                      <p className="text-xs font-black text-slate-900 uppercase">{car.modelName}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">{car.variant} • {car.fuelType}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                      car.stock <= 0 ? "bg-red-100 text-red-700" : "bg-orange-100 text-orange-700"
                    }`}>
                      {car.stock <= 0 ? "Out of Stock" : `${car.stock} Left`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "ledger" && (
        <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <History size={18} className="text-slate-800" /> Recent Stock Audit Trail
            </h3>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Latest {stockHistory.length} Events
            </span>
          </div>

          {stockHistory.length === 0 ? (
            <p className="py-10 text-center text-xs font-bold uppercase text-slate-400">No stock audit records found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[560px]">
                <thead>
                  <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                    <th className="pb-4">Vehicle</th>
                    <th className="pb-4">Flow</th>
                    <th className="pb-4">Qty</th>
                    <th className="pb-4">Reason</th>
                    <th className="pb-4">Staff</th>
                    <th className="pb-4 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {stockHistory.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 text-xs font-black text-slate-800 uppercase">
                        {log.itemId?.modelName || "Vehicle"}
                        {log.itemId?.variant ? ` (${log.itemId.variant})` : ""}
                      </td>
                      <td className="py-3.5">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                          log.action === "IN" ? "bg-green-50 text-green-600" : "bg-orange-50 text-orange-600"
                        }`}>
                          {log.action === "IN" ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3.5 text-sm font-black text-slate-900">{log.quantity}</td>
                      <td className="py-3.5 text-xs font-medium text-slate-500">{log.reason || "—"}</td>
                      <td className="py-3.5 text-xs font-bold text-slate-700 uppercase">
                        {log.performedBy?.name || "System"}
                      </td>
                      <td className="py-3.5 text-right text-xs text-slate-400 font-medium">
                        {log.createdAt ? new Date(log.createdAt).toLocaleDateString("en-IN") : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ReportTile({ label, value, sub, icon, accent }) {
  return (
    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 truncate">
          {label}
        </p>
        <p className="text-xl md:text-2xl font-black text-slate-900 leading-none truncate">
          {value}
        </p>
        {sub && (
          <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 truncate">{sub}</p>
        )}
      </div>
      <div className={`${accent || "bg-slate-50"} p-3 rounded-2xl shrink-0`}>
        {icon}
      </div>
    </div>
  );
}
