
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const connectDB = require("./db");

const api = require("./api");
const blogApi = require("./blog-api");
const authApi = require("./routes/auth");
const couponRoutes = require("./routes/coupon");
const orderRoutes = require("./routes/order");
const franchiseRoutes = require("./routes/franchise");
const categoryRoutes = require("./routes/categoryRoutes.js"); // NEW
const path = require("path");

const app = express();

// =============================================
// CORS CONFIGURATION
// =============================================

const allowedOrigins = [
    "http://localhost:3000",
    "https://konfiz.in",
    "https://www.konfiz.in"
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
}));

// =============================================
// MIDDLEWARE
// =============================================

app.use(express.json({
    limit: "100mb"
}));

app.use(express.urlencoded({
    extended: true,
    limit: "100mb"
}));

app.use(cookieParser());

// =============================================
// SERVE PRODUCT IMAGES
// =============================================

app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// =============================================
// HEALTH CHECK
// =============================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "KONFiZ API is running"
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "KONFiZ server is healthy"
    });
});

// =============================================
// API ROUTES
// =============================================

app.use("/api", api);

app.use("/api/blogs", blogApi);

app.use("/api/auth", authApi);

app.use("/api/coupons", couponRoutes);

app.use("/api/orders", orderRoutes);

app.use("/api/franchise", franchiseRoutes);

// CATEGORY API
app.use("/api/categories", categoryRoutes);

// =============================================
// GLOBAL ERROR HANDLER
// =============================================

app.use((err, req, res, next) => {
    console.error("KONFiZ API Error:", err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(err.status || 500).json({
        success: false,
        message: err.message || "Internal server error"
    });
});

// =============================================
// SERVER START
// =============================================

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, "0.0.0.0", () => {
    console.log("------------------------------------");
    console.log("KONFiZ Server Started");
    console.log("------------------------------------");

    console.log(`Server running on port: ${PORT}`);

    console.log("Health API: /health");
    console.log("Product API: /api");
    console.log("Blog API: /api/blogs");
    console.log("Auth API: /api/auth");
    console.log("Coupon API: /api/coupons");
    console.log("Order API: /api/orders");
    console.log("Franchise API: /api/franchise");
    console.log("Category API: /api/categories");

    console.log("------------------------------------");
});

// =============================================
// MONGODB CONNECTION
// =============================================

connectDB()
    .then(() => {
        console.log("MongoDB connected successfully");
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error);
    });

// =============================================
// GRACEFUL SHUTDOWN
// =============================================

process.on("SIGTERM", () => {
    server.close(() => {
        console.log("KONFiZ server closed");
        process.exit(0);
    });
});

process.on("SIGINT", () => {
    server.close(() => {
        console.log("KONFiZ server stopped");
        process.exit(0);
    });
});

module.exports = app;
