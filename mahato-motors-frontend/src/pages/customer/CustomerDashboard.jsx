import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../../api/axios";
import {
  User,
  Mail,
  Phone,
  Clock,
  CheckCircle,
  ShieldCheck,
  Car,
  IndianRupee,
  FileText,
  Settings,
  ArrowRight,
} from "lucide-react";

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const meRes = await API.get("/auth/me");
        if (meRes.data.role !== "customer") return navigate("/");
        setCustomer(meRes.data);

        const res = await API.get("/bookings");
        const filtered = res.data.filter(
          (b) => (b.customer?._id || b.customer) === meRes.data._id
        );
        setBookings(filtered);
      } catch (err) {
        console.error("Sync Error:", err);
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
          <div className="h-10 w-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            Syncing Hub...
          </p>
        </div>
      </div>
    );
  }

  const activeCount = bookings.filter(
    (b) => b.status === "pending" || b.status === "confirmed"
  ).length;
  const deliveredCount = bookings.filter((b) => b.status === "delivered").length;
  const totalAdvance = bookings
    .filter((b) => b.status !== "cancelled")
    .reduce((sum, b) => sum + (Number(b.advanceAmount) || 0), 0);

  return (
    <div className="p-4 md:p-0 space-y-6 md:space-y-8 animate-in fade-in duration-500">
      {/* HEADER & QUICK ACTIONS */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 uppercase tracking-tighter leading-none">
            Customer <span className="text-orange-600">Hub</span>
          </h1>
          <p className="text-slate-400 text-[10px] md:text-xs font-bold uppercase tracking-[0.2em]">
            Welcome to your dealership portal
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/customer/book-car"
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-orange-600 text-white px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg transition-all"
          >
            <Car size={15} /> Explore Fleet <ArrowRight size={13} />
          </Link>
          <Link
            to="/customer/my-bookings"
            className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-orange-500 text-slate-800 px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-sm transition-all"
          >
            My Bookings
          </Link>
          <Link
            to="/customer/settings"
            className="inline-flex items-center gap-2 bg-white border border-slate-200 hover:border-orange-500 text-slate-800 px-4 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-sm transition-all"
          >
            <Settings size={14} /> Settings
          </Link>
        </div>
      </div>

      {/* PROFILE + KPI STATS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        {/* IDENTITY PROFILE */}
        <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl relative overflow-hidden group">
          <div className="flex items-center gap-2 mb-6 relative z-10">
            <ShieldCheck size={16} className="text-orange-500" />
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Identity Profile
            </h2>
          </div>

          <div className="space-y-5 relative z-10">
            <ProfileRow icon={<User size={18} />} label="Full Name" value={customer?.name} />
            <ProfileRow icon={<Mail size={18} />} label="Email Address" value={customer?.email} />
            <ProfileRow
              icon={<Phone size={18} />}
              label="Contact"
              value={customer?.phone || "Not Provided"}
            />
          </div>

          <User
            className="absolute -top-4 -right-4 p-8 opacity-5 group-hover:scale-110 transition-transform hidden sm:block"
            size={140}
          />
        </div>

        {/* STATS GRID */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
          <StatBox
            icon={<Clock className="text-orange-500" size={22} />}
            title="Total Reservations"
            value={bookings.length}
            desc={`${activeCount} active in queue`}
          />
          <StatBox
            icon={<CheckCircle className="text-green-500" size={22} />}
            title="Fleet Deliveries"
            value={deliveredCount}
            desc="Successfully dispatched units"
          />
          <div className="sm:col-span-2 bg-slate-900 text-white p-6 md:p-8 rounded-[2rem] shadow-xl flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                Active Advance Commitments
              </p>
              <p className="text-2xl md:text-4xl font-black tracking-tight">
                ₹{totalAdvance.toLocaleString("en-IN")}
              </p>
              <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">
                Excluding cancelled reservations
              </p>
            </div>
            <div className="bg-orange-600 p-4 rounded-2xl shrink-0">
              <IndianRupee size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* RECENT RESERVATIONS */}
      <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-slate-100 shadow-xl space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
            Recent Reservations
          </h3>
          <Link to="/customer/my-bookings" className="text-[10px] font-black uppercase text-orange-600 hover:underline">
            View All ({bookings.length})
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              You have no reservations yet.
            </p>
            <Link
              to="/customer/book-car"
              className="inline-flex items-center gap-2 bg-orange-600 text-white px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest"
            >
              Browse Cars
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.slice(0, 4).map((b) => (
              <div
                key={b._id}
                className="p-5 bg-slate-50 rounded-2xl flex items-center justify-between gap-4 border border-slate-100"
              >
                <div className="min-w-0">
                  <p className="text-sm font-black text-slate-900 uppercase truncate">
                    {b.car?.modelName || "Vehicle"}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">
                    Advance ₹{(b.advanceAmount || 0).toLocaleString("en-IN")} •{" "}
                    {new Date(b.createdAt).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                      b.status === "delivered"
                        ? "bg-green-100 text-green-700"
                        : b.status === "cancelled"
                        ? "bg-red-100 text-red-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {b.status}
                  </span>
                  {b.status === "delivered" && (
                    <Link
                      to={`/invoice/${b._id}`}
                      className="p-2 bg-white text-green-600 rounded-xl border border-green-100 hover:bg-green-600 hover:text-white transition-all"
                      title="View Invoice"
                    >
                      <FileText size={14} />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const ProfileRow = ({ icon, label, value }) => (
  <div className="flex items-center gap-4">
    <div className="bg-slate-50 p-3 rounded-2xl text-slate-400 group-hover:bg-orange-50 transition-colors">
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
        {label}
      </p>
      <p className="text-sm font-black text-slate-800 truncate">{value}</p>
    </div>
  </div>
);

const StatBox = ({ icon, title, value, desc }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-xl flex justify-between items-center group hover:-translate-y-1 transition-all">
    <div className="min-w-0">
      <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
        {title}
      </h2>
      <p className="text-3xl md:text-4xl font-black text-slate-900 mb-1">{value}</p>
      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight truncate">{desc}</p>
    </div>
    <div className="bg-slate-50 p-4 rounded-2xl group-hover:bg-orange-50 transition-colors">
      {icon}
    </div>
  </div>
);
