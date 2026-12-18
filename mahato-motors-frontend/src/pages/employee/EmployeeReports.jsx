import React, { useEffect, useState } from "react";
import API from "../../api/axios";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Calendar,
  TrendingUp,
  BarChart3,
  Truck,
  IndianRupee,
  Warehouse,
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Loader2,
  Printer,
} from "lucide-react";

export default function EmployeeReports() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [report, setReport] = useState(null);
  const [activeView, setActiveView] = useState("monthly");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEmployeeReport = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await API.get(`/reports/employee?year=${selectedYear}`);
        setReport(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load employee report.");
      } finally {
        setLoading(false);
      }
    };

    fetchEmployeeReport();
  }, [selectedYear]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 text-orange-500 animate-spin" />
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            Compiling Performance Report...
          </p>
        </div>
      </div>
    );
  }

  const summary = report?.summary || {
    deliveries: 0,
    revenue: 0,
    stockIn: 0,
    stockOut: 0,
    totalActions: 0,
  };
  const lifetime = report?.lifetime || {
    deliveries: 0,
    revenue: 0,
    stockIn: 0,
    stockOut: 0,
    totalActions: 0,
  };
  const monthlyReport = report?.monthlyReport || [];
  const yearlyReport = report?.yearlyReport || [];
  const availableYears = report?.availableYears?.length
    ? report.availableYears
    : [currentYear];
  const recentActivity = report?.recentActivity || [];

  return (
    <div className="p-4 md:p-0 space-y-6 md:space-y-10 animate-in fade-in duration-500">
      {/* HEADER & CONTROLS */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 uppercase tracking-tighter leading-none">
            Performance <span className="text-orange-600">Reports</span>
          </h1>
          <p className="text-slate-500 text-xs md:text-sm font-medium mt-2">
            Monthly &amp; yearly activity summary for{" "}
            <span className="text-slate-900 font-bold">
              {report?.employee?.name || "Employee"}
            </span>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 shadow-sm">
            <Calendar size={16} className="text-orange-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Year
            </span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="bg-transparent font-black text-sm text-slate-800 outline-none cursor-pointer"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 bg-slate-900 hover:bg-orange-600 text-white px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg transition-all active:scale-95"
          >
            <Printer size={15} /> Print Report
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 px-6 py-4 rounded-2xl border border-red-100 text-xs font-black uppercase tracking-widest">
          {error}
        </div>
      )}

      {/* KPI SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        <KpiCard
          title={`${selectedYear} Deliveries`}
          value={summary.deliveries}
          sub={`Lifetime: ${lifetime.deliveries} units`}
          icon={<Truck size={20} className="text-orange-600" />}
          accent="bg-orange-50"
        />
        <KpiCard
          title={`${selectedYear} Revenue Handled`}
          value={`₹${summary.revenue.toLocaleString("en-IN")}`}
          sub={`Lifetime: ₹${lifetime.revenue.toLocaleString("en-IN")}`}
          icon={<IndianRupee size={20} className="text-green-600" />}
          accent="bg-green-50"
        />
        <KpiCard
          title={`${selectedYear} Stock Handled`}
          value={`${summary.stockIn + summary.stockOut}`}
          sub={`IN: ${summary.stockIn} • OUT: ${summary.stockOut}`}
          icon={<Warehouse size={20} className="text-blue-600" />}
          accent="bg-blue-50"
        />
        <KpiCard
          title={`${selectedYear} Logged Actions`}
          value={summary.totalActions}
          sub={`Lifetime: ${lifetime.totalActions} actions`}
          icon={<Activity size={20} className="text-purple-600" />}
          accent="bg-purple-50"
        />
      </div>

      {/* CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
        {/* Monthly Chart */}
        <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="text-orange-600" size={20} />
              <h3 className="text-sm md:text-base font-black text-slate-800 uppercase tracking-tight">
                Monthly Performance ({selectedYear})
              </h3>
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Deliveries &amp; Actions
            </span>
          </div>
          <div className="h-64 md:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyReport}>
                <defs>
                  <linearGradient id="empRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="month"
                  fontSize={10}
                  fontWeight="bold"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis allowDecimals={false} fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "14px",
                    border: "none",
                    boxShadow: "0 10px 15px rgba(0,0,0,0.1)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="deliveries"
                  name="Deliveries"
                  stroke="#f97316"
                  fill="url(#empRevGrad)"
                  strokeWidth={3}
                />
                <Area
                  type="monotone"
                  dataKey="totalActions"
                  name="Stock Actions"
                  stroke="#1e293b"
                  fillOpacity={0}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Yearly Comparison Chart */}
        <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <BarChart3 className="text-blue-600" size={20} />
              <h3 className="text-sm md:text-base font-black text-slate-800 uppercase tracking-tight">
                Yearly Comparison
              </h3>
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              All Years
            </span>
          </div>
          <div className="h-64 md:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearlyReport}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="year"
                  fontSize={10}
                  fontWeight="bold"
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis allowDecimals={false} fontSize={10} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "14px",
                    border: "none",
                    boxShadow: "0 10px 15px rgba(0,0,0,0.1)",
                  }}
                />
                <Bar
                  dataKey="deliveries"
                  name="Deliveries"
                  fill="#f97316"
                  radius={[8, 8, 0, 0]}
                />
                <Bar
                  dataKey="totalActions"
                  name="Stock Actions"
                  fill="#1e293b"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* TABBED TABLES: MONTHLY vs YEARLY */}
      <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit gap-1">
            <button
              onClick={() => setActiveView("monthly")}
              className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeView === "monthly"
                  ? "bg-slate-900 text-white shadow"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Monthly Breakdown ({selectedYear})
            </button>
            <button
              onClick={() => setActiveView("yearly")}
              className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeView === "yearly"
                  ? "bg-slate-900 text-white shadow"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Yearly Summary
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[560px]">
            <thead>
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                <th className="pb-4">{activeView === "monthly" ? "Month" : "Year"}</th>
                <th className="pb-4 text-center">Deliveries</th>
                <th className="pb-4 text-center">Stock In</th>
                <th className="pb-4 text-center">Stock Out</th>
                <th className="pb-4 text-center">Actions</th>
                <th className="pb-4 text-right">Revenue Handled</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(activeView === "monthly" ? monthlyReport : yearlyReport).map((row) => (
                <tr
                  key={activeView === "monthly" ? row.month : row.year}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="py-4 font-black text-xs text-slate-800 uppercase">
                    {activeView === "monthly" ? `${row.month} ${selectedYear}` : row.year}
                  </td>
                  <td className="py-4 text-center font-bold text-sm text-slate-800">
                    {row.deliveries}
                  </td>
                  <td className="py-4 text-center font-bold text-sm text-green-600">
                    {row.stockIn}
                  </td>
                  <td className="py-4 text-center font-bold text-sm text-orange-600">
                    {row.stockOut}
                  </td>
                  <td className="py-4 text-center font-bold text-sm text-slate-600">
                    {row.totalActions}
                  </td>
                  <td className="py-4 text-right font-black text-sm text-slate-900">
                    ₹{(row.revenue || 0).toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECENT ACTIVITY FOR SELECTED YEAR */}
      <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm md:text-base font-black text-slate-900 uppercase tracking-tight">
            Recent Activity ({selectedYear})
          </h3>
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            {recentActivity.length} Records
          </span>
        </div>

        {recentActivity.length === 0 ? (
          <p className="py-8 text-center text-xs font-bold uppercase tracking-widest text-slate-400">
            No logged activity found for {selectedYear}.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[520px]">
              <thead>
                <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                  <th className="pb-4">Vehicle</th>
                  <th className="pb-4">Action</th>
                  <th className="pb-4">Qty</th>
                  <th className="pb-4">Reason</th>
                  <th className="pb-4 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentActivity.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 font-black text-xs text-slate-800 uppercase">
                      {item.modelName}
                      {item.variant ? ` (${item.variant})` : ""}
                    </td>
                    <td className="py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                          item.action === "IN"
                            ? "bg-green-50 text-green-600"
                            : "bg-orange-50 text-orange-600"
                        }`}
                      >
                        {item.action === "IN" ? (
                          <ArrowDownLeft size={12} />
                        ) : (
                          <ArrowUpRight size={12} />
                        )}
                        {item.action}
                      </span>
                    </td>
                    <td className="py-4 font-black text-sm text-slate-900">{item.quantity}</td>
                    <td className="py-4 text-xs font-medium text-slate-500">{item.reason}</td>
                    <td className="py-4 text-right text-xs font-medium text-slate-400">
                      {new Date(item.date).toLocaleDateString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({ title, value, sub, icon, accent }) {
  return (
    <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-lg flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
          {title}
        </p>
        <p className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight truncate">
          {value}
        </p>
        <p className="text-[10px] font-bold text-slate-400 uppercase mt-2 truncate">{sub}</p>
      </div>
      <div className={`${accent} p-3 rounded-2xl shrink-0`}>{icon}</div>
    </div>
  );
}
