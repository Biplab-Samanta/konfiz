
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

const app = express();

// CORS CONFIGURATION ---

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

// MIDDLEWARE

app.use(express.json({ limit: "30mb" }));

app.use(express.urlencoded({
    extended: true,
    limit: "30mb"
}));

app.use(cookieParser());

// HEALTH CHECK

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

// API ROUTES

app.use("/api", api);
app.use("/api/blogs", blogApi);
app.use("/api/auth", authApi);
app.use("/api/coupons", couponRoutes);
app.use("/api/orders", orderRoutes);

// SERVER START
const PORT = process.env.PORT || 3000;

// Start server immediately
const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`KONFiZ Server running on port ${PORT}`);
    console.log("Health API: /health");
    console.log("Product API: /api");
    console.log("Blog API: /api/blogs");
    console.log("Auth API: /api/auth");
    console.log("Coupon API: /api/coupons");
    console.log("Order API: /api/orders");
});

// Connect MongoDB after server starts
connectDB()
    .then(() => {
        console.log("MongoDB connected successfully");
    })
    .catch((error) => {
        console.error("MongoDB connection failed:", error);
    });

// Graceful shutdown
process.on("SIGTERM", () => {
    server.close(() => {
        console.log("KONFiZ server closed");
        process.exit(0);
    });
});
