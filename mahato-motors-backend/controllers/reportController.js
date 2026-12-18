const Sale = require("../models/sale.js");
const Car = require("../models/car.js");
const User = require("../models/user.js"); // Added to fulfill dashboard stats
const Booking = require("../models/booking");
const StockLog = require("../models/stockLog");
const Supplier = require("../models/supplier");

// DASHBOARD SUMMARY
exports.dashboardSummary = async (req, res) => {
  try {
    const totalSales = await Sale.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalCars = await Car.countDocuments();

    const revenueResult = await Sale.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$salePrice" }
        }
      }
    ]);

    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Fetching low stock - matched to your frontend error "low stock"
    const lowStockCars = await Car.find({ stock: { $lte: 2 } })
      .select("modelName variant stock");

    // Monthly data for the Chart
    const monthlyRevenue = await Sale.aggregate([
      {
        $group: {
          _id: { $month: "$saleDate" },
          revenue: { $sum: "$salePrice" }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    res.json({
      success: true,
      totalSales,
      totalRevenue,
      totalUsers,
      totalCars,
      lowStock: lowStockCars, // Renamed from lowStockCars to lowStock
      revenue: monthlyRevenue // Providing the array the chart needs
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// MONTHLY SALES REPORT
exports.monthlySalesReport = async (req, res) => {
  try {
    const report = await Sale.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$saleDate" },
            month: { $month: "$saleDate" }
          },
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: "$salePrice" }
        }
      },
      { $sort: { "_id.year": -1, "_id.month": -1 } }
    ]);

    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// BEST SELLING CARS
exports.bestSellingCars = async (req, res) => {
  try {
    const report = await Sale.aggregate([
      { $group: { _id: "$car", soldCount: { $sum: 1 } } },
      { $sort: { soldCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "cars", // Join with Car collection to get names
          localField: "_id",
          foreignField: "_id",
          as: "carDetails"
        }
      },
      { $unwind: "$carDetails" }
    ]);

    res.json(report);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    // 1. Basic Stats (Already working in your dashboard)
    const basicStats = await Booking.aggregate([
      { $match: { status: "delivered" } },
      { $lookup: { from: "cars", localField: "car", foreignField: "_id", as: "carDetails" } },
      { $unwind: "$carDetails" },
      { $group: { _id: null, revenue: { $sum: "$carDetails.onRoadPrice" }, sold: { $sum: 1 } } }
    ]);

    // 2. DATA FOR REVENUE TRENDS (Area Chart)
    const revenueTrend = await Booking.aggregate([
      { $match: { status: "delivered" } },
      { $lookup: { from: "cars", localField: "car", foreignField: "_id", as: "carDetails" } },
      { $unwind: "$carDetails" },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" } },
          amount: { $sum: "$carDetails.onRoadPrice" },
          units: { $sum: 1 }
        }
      },
      { $project: { date: "$_id", amount: 1, units: 1, _id: 0 } },
      { $sort: { date: 1 } }
    ]);

    // 3. DATA FOR SALES BY MODEL (Bar Chart)
    const modelDistribution = await Booking.aggregate([
      { $match: { status: "delivered" } },
      { $lookup: { from: "cars", localField: "car", foreignField: "_id", as: "carDetails" } },
      { $unwind: "$carDetails" },
      {
        $group: {
          _id: "$carDetails.modelName",
          sales: { $sum: 1 },
          revenue: { $sum: "$carDetails.onRoadPrice" }
        }
      },
      { $project: { model: "$_id", sales: 1, revenue: 1, _id: 0 } },
      { $sort: { sales: -1 } }
    ]);

    // 4. FUEL TYPE & BOOKING STATUS BREAKDOWN
    const [
      fuelDistribution,
      bookingStatusAgg,
      totalCars,
      outOfStock,
      stockAgg,
      totalSuppliers,
      recentCars,
      lowStock,
      recentBookings,
      stockHistory
    ] = await Promise.all([
      Booking.aggregate([
        { $match: { status: "delivered" } },
        { $lookup: { from: "cars", localField: "car", foreignField: "_id", as: "carDetails" } },
        { $unwind: "$carDetails" },
        { $group: { _id: "$carDetails.fuelType", value: { $sum: 1 } } },
        { $project: { name: "$_id", value: 1, _id: 0 } }
      ]),
      Booking.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
        { $project: { name: "$_id", value: "$count", _id: 0 } }
      ]),
      Car.countDocuments(),
      Car.countDocuments({ stock: { $lte: 0 } }),
      Car.aggregate([{ $group: { _id: null, units: { $sum: "$stock" }, valuation: { $sum: { $multiply: ["$stock", "$exShowroomPrice"] } } } }]),
      Supplier.countDocuments(),
      Car.find().sort({ createdAt: -1 }).limit(8),
      Car.find({ stock: { $lt: 5 } }).sort({ stock: 1 }),
      Booking.find()
        .populate("customer", "name phone")
        .populate("car", "modelName variant onRoadPrice")
        .sort({ createdAt: -1 })
        .limit(6),
      StockLog.find()
        .populate("performedBy", "name role")
        .populate({ path: "itemId", model: "Car", select: "modelName variant" })
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    const statusCounts = bookingStatusAgg.reduce((acc, item) => {
      acc[item.name] = item.value;
      return acc;
    }, {});

    res.json({
      totalRevenue: basicStats[0]?.revenue || 0,
      totalSales: basicStats[0]?.sold || 0,
      totalCars,
      outOfStock,
      totalStockUnits: stockAgg[0]?.units || 0,
      inventoryValuation: stockAgg[0]?.valuation || 0,
      totalSuppliers,
      pendingBookings: statusCounts.pending || 0,
      confirmedBookings: statusCounts.confirmed || 0,
      cancelledBookings: statusCounts.cancelled || 0,
      recentCars,
      lowStock,
      recentBookings,
      stockHistory,
      fuelDistribution,
      bookingStatusBreakdown: bookingStatusAgg,
      revenueTrend,
      modelDistribution
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// EMPLOYEE MONTHLY & YEARLY REPORT
exports.getEmployeeReport = async (req, res) => {
  try {
    const userId = req.user._id;
    const currentYear = new Date().getFullYear();
    const selectedYear = Number(req.query.year) || currentYear;

    const [deliveredBookings, handledBookingsCount, stockLogs] = await Promise.all([
      Booking.find({ status: "delivered", deliveredBy: userId })
        .populate("car", "modelName variant onRoadPrice")
        .populate("customer", "name")
        .sort({ deliveryDate: -1, updatedAt: -1 }),
      Booking.countDocuments({ handledBy: userId }),
      StockLog.find({ performedBy: userId })
        .populate({ path: "itemId", model: "Car", select: "modelName variant onRoadPrice" })
        .sort({ createdAt: -1 }),
    ]);

    const yearsSet = new Set([currentYear]);
    deliveredBookings.forEach((b) => {
      const d = new Date(b.deliveryDate || b.updatedAt || b.createdAt);
      if (!Number.isNaN(d.getTime())) yearsSet.add(d.getFullYear());
    });
    stockLogs.forEach((log) => {
      const d = new Date(log.createdAt);
      if (!Number.isNaN(d.getTime())) yearsSet.add(d.getFullYear());
    });

    const availableYears = Array.from(yearsSet).sort((a, b) => b - a);

    // Aggregate per-year & per-month buckets
    const yearlyMap = {};
    const ensureYear = (yr) => {
      if (!yearlyMap[yr]) {
        yearlyMap[yr] = {
          year: yr,
          deliveries: 0,
          legacyDeliveries: 0,
          revenue: 0,
          legacyRevenue: 0,
          stockIn: 0,
          stockOut: 0,
          totalActions: 0,
          months: Array.from({ length: 12 }, (_, idx) => ({
            month: MONTH_NAMES[idx],
            monthIndex: idx + 1,
            deliveries: 0,
            legacyDeliveries: 0,
            revenue: 0,
            legacyRevenue: 0,
            stockIn: 0,
            stockOut: 0,
            totalActions: 0,
          })),
        };
      }
      return yearlyMap[yr];
    };

    availableYears.forEach((yr) => ensureYear(yr));

    deliveredBookings.forEach((b) => {
      const d = new Date(b.deliveryDate || b.updatedAt || b.createdAt);
      if (Number.isNaN(d.getTime())) return;
      const yr = d.getFullYear();
      const mo = d.getMonth();
      const price = Number(b.car?.onRoadPrice) || 0;
      const yBucket = ensureYear(yr);
      yBucket.deliveries += 1;
      yBucket.revenue += price;
      yBucket.months[mo].deliveries += 1;
      yBucket.months[mo].revenue += price;
    });

    stockLogs.forEach((log) => {
      const d = new Date(log.createdAt);
      if (Number.isNaN(d.getTime())) return;
      const yr = d.getFullYear();
      const mo = d.getMonth();
      const qty = Number(log.quantity) || 0;
      const yBucket = ensureYear(yr);
      const mBucket = yBucket.months[mo];

      yBucket.totalActions += 1;
      mBucket.totalActions += 1;

      if (log.action === "IN") {
        yBucket.stockIn += qty;
        mBucket.stockIn += qty;
      } else if (log.action === "OUT") {
        yBucket.stockOut += qty;
        mBucket.stockOut += qty;
      }

      if (log.reason === "Car delivered to customer") {
        const price = (Number(log.itemId?.onRoadPrice) || 0) * (qty || 1);
        yBucket.legacyDeliveries += 1;
        yBucket.legacyRevenue += price;
        mBucket.legacyDeliveries += 1;
        mBucket.legacyRevenue += price;
      }
    });

    const finalizeBucket = (bucket) => ({
      deliveries: bucket.deliveries > 0 ? bucket.deliveries : bucket.legacyDeliveries,
      revenue: bucket.deliveries > 0 ? bucket.revenue : bucket.legacyRevenue,
      stockIn: bucket.stockIn,
      stockOut: bucket.stockOut,
      totalActions: bucket.totalActions,
    });

    const yearlyReport = Object.values(yearlyMap)
      .sort((a, b) => a.year - b.year)
      .map((y) => ({
        year: y.year,
        ...finalizeBucket(y),
      }));

    const selectedBucket = ensureYear(selectedYear);
    const monthlyReport = selectedBucket.months.map((m) => ({
      month: m.month,
      monthIndex: m.monthIndex,
      ...finalizeBucket(m),
    }));

    const selectedSummary = monthlyReport.reduce(
      (acc, m) => ({
        deliveries: acc.deliveries + m.deliveries,
        revenue: acc.revenue + m.revenue,
        stockIn: acc.stockIn + m.stockIn,
        stockOut: acc.stockOut + m.stockOut,
        totalActions: acc.totalActions + m.totalActions,
      }),
      { deliveries: 0, revenue: 0, stockIn: 0, stockOut: 0, totalActions: 0 }
    );

    const lifetimeSummary = yearlyReport.reduce(
      (acc, y) => ({
        deliveries: acc.deliveries + y.deliveries,
        revenue: acc.revenue + y.revenue,
        stockIn: acc.stockIn + y.stockIn,
        stockOut: acc.stockOut + y.stockOut,
        totalActions: acc.totalActions + y.totalActions,
      }),
      { deliveries: 0, revenue: 0, stockIn: 0, stockOut: 0, totalActions: 0 }
    );

    const recentActivity = stockLogs
      .filter((log) => new Date(log.createdAt).getFullYear() === selectedYear)
      .slice(0, 15)
      .map((log) => ({
        _id: log._id,
        modelName: log.itemId?.modelName || "Vehicle",
        variant: log.itemId?.variant || "",
        action: log.action,
        quantity: log.quantity,
        reason: log.reason || "Manual Adjustment",
        date: log.createdAt,
      }));

    res.json({
      employee: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
      selectedYear,
      availableYears,
      summary: selectedSummary,
      lifetime: {
        ...lifetimeSummary,
        handledBookings: handledBookingsCount,
      },
      monthlyReport,
      yearlyReport,
      recentActivity,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};