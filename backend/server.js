
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const connectDB = require("./db");

const api = require("./api");
const blogApi = require("./blog-api.js");
const authApi = require("./routes/auth");
const couponRoutes = require("./routes/coupon");
const orderRoutes = require("./routes/order");

const app = express();

// =====================================
// MIDDLEWARE
// =====================================

app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true
}));

app.use(express.json({ limit: "30mb" }));

app.use(express.urlencoded({
    extended: true,
    limit: "30mb"
}));

app.use(cookieParser());

// =====================================
// API ROUTES
// =====================================

app.use("/api", api);

app.use("/api/blogs", blogApi);

app.use("/api/auth", authApi);

app.use("/api/coupons", couponRoutes);

app.use("/api/orders", orderRoutes);

// =====================================
// SERVER START
// =====================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log("KONFiZ Server running on port " + PORT);
            console.log("Product API: http://localhost:" + PORT + "/api");
            console.log("Blog API: http://localhost:" + PORT + "/api/blogs");
            console.log("Auth API: http://localhost:" + PORT + "/api/auth");
            console.log("Coupon API: http://localhost:" + PORT + "/api/coupons");
            console.log("Order API: http://localhost:" + PORT + "/api/orders");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
