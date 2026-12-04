
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/user.js");

const router = express.Router();

// =============================================
// CONFIGURATION
// =============================================

const COOKIE_NAME = "konfizToken";

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000
};

if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing from .env");
}

// =============================================
// CUSTOMER ID
// =============================================

const generateCustomerId = () => {
    return "KF" + crypto.randomBytes(4)
        .toString("hex")
        .toUpperCase();
};

// =============================================
// JWT TOKEN
// =============================================

const createToken = (user) => {
    return jwt.sign(
        {
            id: user._id
                ? user._id.toString()
                : user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// =============================================
// COOKIE HELPERS
// =============================================

const setAuthCookie = (res, token) => {
    res.cookie(COOKIE_NAME, token, cookieOptions);
};

const clearAuthCookie = (res) => {
    const { maxAge, ...options } = cookieOptions;
    res.clearCookie(COOKIE_NAME, options);
};

// =============================================
// SAFE USER RESPONSE
// =============================================

const userResponse = (user) => ({
    id: user._id
        ? user._id.toString()
        : user.id,
    customerId: user.customerId || null,
    name: user.name,
    email: user.email,
    mobile: user.mobile || "",
    role: user.role
});

// =============================================
// AUTHENTICATION MIDDLEWARE
// =============================================

const protectAuthRoute = async (req, res, next) => {
    try {
        const token = req.cookies?.[COOKIE_NAME];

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

        // -------------------------------------
        // ADMIN SESSION
        // -------------------------------------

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

        // -------------------------------------
        // CUSTOMER SESSION
        // -------------------------------------

        const user = await User.findById(decoded.id);

        if (!user) {
            clearAuthCookie(res);

            return res.status(401).json({
                success: false,
                message: "User account not found."
            });
        }

        if (user.status !== "active") {
            clearAuthCookie(res);

            return res.status(403).json({
                success: false,
                message: "Your account is inactive or blocked."
            });
        }

        if (user.role !== decoded.role) {
            clearAuthCookie(res);

            return res.status(401).json({
                success: false,
                message: "Invalid login session."
            });
        }

        req.user = user;
        next();

    } catch (error) {
        console.error("Auth verification error:", error.message);

        clearAuthCookie(res);

        return res.status(401).json({
            success: false,
            message: "Session expired. Please login again."
        });
    }
};

// =============================================
// CUSTOMER REGISTRATION
// POST /api/auth/register
// =============================================

router.post("/register", async (req, res) => {
    try {
        const { name, email, mobile, password } = req.body;

        if (
            !name?.trim() ||
            !email?.trim() ||
            !mobile?.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedMobile = String(mobile).trim();

        if (normalizedName.length < 2) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid name."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email."
            });
        }

        if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit mobile number."
            });
        }

        if (String(password).length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters."
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { email: normalizedEmail },
                { mobile: normalizedMobile }
            ]
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email or mobile number already registered."
            });
        }

        // Hash password here.
        // User.js must NOT hash it again.

        const user = await User.create({
            customerId: generateCustomerId(),
            name: normalizedName,
            email: normalizedEmail,
            mobile: normalizedMobile,
            password: password,
            role: "customer",
            status: "active"
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful. Please login.",
            user: userResponse(user)
        });

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Account details already exist."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Registration failed."
        });
    }
});

// =============================================
// LOGIN
// ADMIN + CUSTOMER
// POST /api/auth/login
// =============================================

router.post("/login", async (req, res) => {
    try {
        const { identifier, password } = req.body;

        if (!identifier?.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: "Enter your login ID and password."
            });
        }

        const value = identifier.trim();

        // -------------------------------------
        // ADMIN LOGIN
        // -------------------------------------

        const adminEmail = (
            process.env.ADMIN_EMAIL || ""
        ).trim().toLowerCase();

        const adminPassword = process.env.ADMIN_PASSWORD || "";
        const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH || "";

        if (adminEmail && value.toLowerCase() === adminEmail) {
            let validPassword = false;

            if (adminPasswordHash) {
                validPassword = await bcrypt.compare(
                    password,
                    adminPasswordHash
                );
            } else if (adminPassword) {
                validPassword = password === adminPassword;
            }

            if (!validPassword) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid admin credentials."
                });
            }

            const admin = {
                id: "konfiz-master-admin",
                customerId: null,
                name: process.env.ADMIN_NAME || "KONFiZ Admin",
                email: adminEmail,
                mobile: process.env.ADMIN_MOBILE || "",
                role: "admin"
            };

            setAuthCookie(res, createToken(admin));

            return res.status(200).json({
                success: true,
                message: "Admin login successful.",
                user: admin
            });
        }

        // -------------------------------------
        // CUSTOMER LOGIN
        // EMAIL / MOBILE / CUSTOMER ID
        // -------------------------------------

        let searchQuery;

        if (value.includes("@")) {
            searchQuery = {
                email: value.toLowerCase(),
                role: "customer"
            };
        } else if (/^KF/i.test(value)) {
            searchQuery = {
                customerId: value.toUpperCase(),
                role: "customer"
            };
        } else {
            searchQuery = {
                mobile: value,
                role: "customer"
            };
        }

        const user = await User.findOne(searchQuery)
            .select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid login credentials."
            });
        }

        if (user.status !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive or blocked."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid login credentials."
            });
        }

        setAuthCookie(res, createToken(user));

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            user: userResponse(user)
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed."
        });
    }
});

// =============================================
// CURRENT LOGGED-IN USER
// GET /api/auth/me
// =============================================

router.get("/me", protectAuthRoute, (req, res) => {
    return res.status(200).json({
        success: true,
        user: userResponse(req.user)
    });
});


// =============================================
// GET CUSTOMER PROFILE
// GET /api/auth/profile
// =============================================

router.get("/profile", protectAuthRoute, async (req, res) => {
    try {
        if (req.user.role !== "customer") {
            return res.status(403).json({
                success: false,
                message: "Customer access required."
            });
        }

        const user = await User.findById(req.user._id).select(
            "customerId name email mobile address profileImage role createdAt"
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Customer profile not found."
            });
        }

        return res.status(200).json({
            success: true,
            user: {
                id: user._id.toString(),
                customerId: user.customerId,
                name: user.name,
                email: user.email,
                mobile: user.mobile || "",
                address: user.address || "",
                profileImage: user.profileImage || "",
                role: user.role,
                createdAt: user.createdAt
            }
        });

    } catch (error) {
        console.error("Get profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to load customer profile."
        });
    }
});


// =============================================
// UPDATE CUSTOMER PROFILE
// PATCH /api/auth/profile
// =============================================

router.patch("/profile", protectAuthRoute, async (req, res) => {
    try {
        if (req.user.role !== "customer") {
            return res.status(403).json({
                success: false,
                message: "Customer access required."
            });
        }

        const { name, email, mobile, address, profileImage } = req.body;

        if (!name?.trim() || !email?.trim() || !mobile?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name, email and mobile are required."
            });
        }

        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedMobile = mobile.replace(/\D/g, "");

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email."
            });
        }

        if (!/^[6-9]\d{9}$/.test(normalizedMobile)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit mobile number."
            });
        }

        if (normalizedName.length < 2 || normalizedName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Name must contain between 2 and 100 characters."
            });
        }

        if (typeof address !== "string" || address.length > 500) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid address."
            });
        }

        if (
            profileImage !== undefined &&
            typeof profileImage !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid profile image."
            });
        }

        if (profileImage && profileImage.length > 3 * 1024 * 1024) {
            return res.status(400).json({
                success: false,
                message: "Profile image is too large."
            });
        }

        // Check whether another customer already uses this email/mobile.
        const duplicateUser = await User.findOne({
            _id: { $ne: req.user._id },
            role: "customer",
            $or: [
                { email: normalizedEmail },
                { mobile: normalizedMobile }
            ]
        });

        if (duplicateUser) {
            return res.status(409).json({
                success: false,
                message: "Email or mobile number is already registered."
            });
        }

        const updateData = {
            name: normalizedName,
            email: normalizedEmail,
            mobile: normalizedMobile,
            address: address.trim()
        };

        if (profileImage !== undefined) {
            updateData.profileImage = profileImage;
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updateData },
            {
                new: true,
                runValidators: true
            }
        ).select(
            "customerId name email mobile address profileImage role createdAt"
        );

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "Customer not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            user: {
                id: updatedUser._id.toString(),
                customerId: updatedUser.customerId,
                name: updatedUser.name,
                email: updatedUser.email,
                mobile: updatedUser.mobile || "",
                address: updatedUser.address || "",
                profileImage: updatedUser.profileImage || "",
                role: updatedUser.role,
                createdAt: updatedUser.createdAt
            }
        });

    } catch (error) {
        console.error("Update profile error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email or mobile number already exists."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to update customer profile."
        });
    }
});
// =============================================
// GET ALL REGISTERED CUSTOMERS
// GET /api/auth/customers
// ADMIN ONLY
// =============================================

router.get("/customers", protectAuthRoute, async (req, res) => {
    try {
        // Only admin can access customer records
        if (req.user?.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required."
            });
        }

        // Fetch only customers from MongoDB users collection
        const customers = await User.find({
            role: "customer"
        })
            .select(
                "customerId name email mobile address profileImage status createdAt"
            )
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            total: customers.length,
            customers
        });

    } catch (error) {
        console.error("Fetch customers error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch customers."
        });
    }
});
// =============================================
// LOGOUT
// POST /api/auth/logout
// =============================================

router.post("/logout", (req, res) => {
    clearAuthCookie(res);

    return res.status(200).json({
        success: true,
        message: "Logout successful."
    });
});

module.exports = router;
