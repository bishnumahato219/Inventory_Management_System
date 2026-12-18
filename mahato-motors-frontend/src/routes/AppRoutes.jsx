import { Routes, Route } from "react-router-dom";

// Layout Wrapper
import DashboardLayout from "../layouts/DashboardLayout"; // Fixed: Added missing import
import CustomerLayout from "../layouts/CustomerLayout";
import BookCar from "../pages/customer/BookCar";

// Public Pages
import Home from "../pages/public/Home";
import Login from "../pages/public/Login";
import Register from "../pages/public/Register";
import BookingPage from "../pages/public/BookingPage";
import ForgotPassword from "../pages/public/ForgotPassword";

// Dashboard Pages
import CustomerDashboard from "../pages/customer/CustomerDashboard";
import AdminDashboard from "../pages/admin/AdminDashboard";
import ManagerDashboard from "../pages/manager/ManagerDashboard";
import EmployeeDashboard from "../pages/employee/EmployeeDashboard";
import EmployeeReports from "../pages/employee/EmployeeReports";

// Auth & Utilities
import ProtectedRoute from "../components/auth/ProtectedRoute";
import NotFound from "../pages/NotFound";

// Admin Management
import ManageUsers from "../pages/admin/ManageUsers";
import ManageCars from "../pages/admin/ManageCars";
import ManageBookings from "../pages/admin/ManageBookings";


// Manager Management
import ManageEmployees from "../pages/manager/ManageEmployees";
import ManageSuppliers from "../pages/manager/ManageSuppliers";
import Reports from "../pages/manager/Reports";
import Settings from "../pages/manager/Settings";
import StockManagement from "../pages/manager/StockManagement";

// customer
import MyBookings from "../pages/customer/MyBookings";
import CustomerSettings from "../pages/customer/CustomerSettings";
import Invoice from "../pages/public/Invoice";

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes - No Sidebar */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route
        path="/booking/:carId"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <BookingPage />
          </ProtectedRoute>
        }
      />

      {/* Customer Routes - use CustomerLayout (includes Sidebar) */}
      <Route element={<CustomerLayout />}> 
        <Route path="/customer/dashboard" element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <CustomerDashboard />
          </ProtectedRoute>
        } />
        <Route path="/customer/book-car" element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <BookCar />
          </ProtectedRoute>
        } />
        <Route path="/customer/my-bookings" element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <MyBookings />
          </ProtectedRoute>
        } />
        <Route
          path="/invoice/:id"
          element={
            <ProtectedRoute allowedRoles={["customer", "employee", "manager", "admin"]}>
              <Invoice />
            </ProtectedRoute>
          }
        />
        <Route path="/customer/settings" element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <CustomerSettings />
          </ProtectedRoute>
        } />
      </Route>

      {/* Protected Dashboard Routes - Wrapped in DashboardLayout */}
      <Route element={<DashboardLayout />}>

        {/* Admin Section */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <ManageUsers />
          </ProtectedRoute>
        } />
        <Route path="/admin/cars" element={
          <ProtectedRoute allowedRoles={["admin", "manager"]}>
            <ManageCars />
          </ProtectedRoute>
        } />
        <Route path="/admin/bookings" element={
          <ProtectedRoute allowedRoles={["admin", "manager", "employee"]}>
            <ManageBookings />
          </ProtectedRoute>
        } />

        {/* Manager Section */}
        <Route path="/manager/dashboard" element={
          <ProtectedRoute allowedRoles={["manager"]}>
            <ManagerDashboard />
          </ProtectedRoute>
        } />
        <Route path="/manager/stock" element={
          <ProtectedRoute allowedRoles={["manager", "admin"]}>
            <ManageBookings />
          </ProtectedRoute>
        } />
        <Route path="/manager/employees" element={
          <ProtectedRoute allowedRoles={["manager", "admin"]}>
            <ManageEmployees />
          </ProtectedRoute>
        } />
        <Route path="/manager/suppliers" element={
          <ProtectedRoute allowedRoles={["manager", "admin"]}>
            <ManageSuppliers />
          </ProtectedRoute>
        } />
        <Route path="/manager/reports" element={
          <ProtectedRoute allowedRoles={["manager", "admin"]}>
            <Reports />
          </ProtectedRoute>
        } />
        <Route path="/manager/settings" element={
          <ProtectedRoute allowedRoles={["manager", "admin", "employee"]}>
            <Settings />
          </ProtectedRoute>
        } />
        <Route path="/manager/StockManagement" element={
          <ProtectedRoute allowedRoles={["manager", "admin", "employee"]}>
            <StockManagement />
          </ProtectedRoute>
        } />

        {/* Employee Section */}
        <Route path="/employee/dashboard" element={
          <ProtectedRoute allowedRoles={["employee"]}>
            <EmployeeDashboard />
          </ProtectedRoute>
        } />
        <Route path="/employee/reports" element={
          <ProtectedRoute allowedRoles={["employee", "manager", "admin"]}>
            <EmployeeReports />
          </ProtectedRoute>
        } />
      </Route>

      {/* 404 Always Last */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}