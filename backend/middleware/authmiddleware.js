
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
    try {
        const token = req.cookies?.konfizToken;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Please login first."
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // MASTER ADMIN
        if (
            decoded.id === "konfiz-master-admin" &&
            decoded.role === "admin"
        ) {
            req.user = {
                id: "konfiz-master-admin",
                name: process.env.ADMIN_NAME || "KONFiZ Admin",
                email: process.env.ADMIN_EMAIL || "",
                mobile: process.env.ADMIN_MOBILE || "",
                role: "admin"
            };

            return next();
        }

        // CUSTOMER
        const user = await User.findById(decoded.id);

        if (!user || user.status !== "active") {
            return res.status(401).json({
                success: false,
                message: "User not found or inactive."
            });
        }

        if (user.role !== decoded.role) {
            return res.status(401).json({
                success: false,
                message: "Invalid session."
            });
        }

        req.user = user;
        return next();

    } catch (error) {
        console.error("Auth middleware error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Session expired. Please login again."
        });
    }
};

// ADMIN ONLY
const adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Admin access required."
        });
    }

    next();
};

module.exports = {
    protect,
    adminOnly
};
