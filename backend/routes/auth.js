
const express = require("express");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const mongoose = require("mongoose");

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
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/"
};

const getJwtSecret = () => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is missing from backend .env");
    }

    return process.env.JWT_SECRET;
};

const createToken = (payload) => {
    return jwt.sign(payload, getJwtSecret(), {
        expiresIn: "7d"
    });
};

const sendTokenCookie = (res, token) => {
    res.cookie(COOKIE_NAME, token, cookieOptions);
};

const clearTokenCookie = (res) => {
    res.clearCookie(COOKIE_NAME, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/"
    });
};

// =============================================
// HELPERS
// =============================================

const cleanText = (value) => {
    return typeof value === "string" ? value.trim() : "";
};

const normalizeEmail = (value) => {
    return cleanText(value).toLowerCase();
};

const normalizeMobile = (value) => {
    return cleanText(value).replace(/\D/g, "");
};

const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const isValidMobile = (mobile) => {
    return /^\d{10}$/.test(mobile);
};

const generateCustomerId = () => {
    return `KF${Date.now()}${crypto.randomBytes(2).toString("hex").toUpperCase()}`;
};

const getUserId = (user) => {
    return String(user?._id || user?.id || "");
};

// =============================================
// RESPONSE HELPERS
// =============================================

const userResponse = (user) => {
    return {
        id: getUserId(user),
        _id: user?._id,
        customerId: user?.customerId || "",
        name: user?.name || "",
        email: user?.email || "",
        mobile: user?.mobile || "",
        role: user?.role || "customer",
        authenticated: true,
        isActive: user?.isActive !== false,
        status: user?.status || "active",
        profileImage: user?.profileImage || "",
        memberSince: user?.createdAt || user?.memberSince || null
    };
};

const profileResponse = (user) => {
    return {
        ...userResponse(user),
        address: user?.address || "",
        addresses: Array.isArray(user?.addresses)
            ? user.addresses.map((item) => ({
                _id: item._id ? String(item._id) : undefined,
                address: item.address || "",
                city: item.city || "",
                state: item.state || "",
                pincode: item.pincode || "",
                isDefault: Boolean(item.isDefault)
            }))
            : []
    };
};

// =============================================
// AUTHENTICATION MIDDLEWARE
// =============================================

const protectAuthRoute = async (req, res, next) => {
    try {
        const token = req.cookies?.[COOKIE_NAME];

        if (!token) {
            return res.status(401).json({
                success: false,
                authenticated: false,
                message: "Please login first."
            });
        }

        const decoded = jwt.verify(token, getJwtSecret());

        // FIXED ADMIN ACCOUNT
        if (
            decoded.role === "admin" &&
            decoded.id === "konfiz-master-admin"
        ) {
            req.user = {
                _id: "konfiz-master-admin",
                id: "konfiz-master-admin",
                role: "admin",
                authenticated: true,
                name: process.env.ADMIN_NAME || "KONFiZ Admin",
                email: process.env.ADMIN_EMAIL || ""
            };

            return next();
        }

        const userId = decoded.id || decoded._id;

        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            clearTokenCookie(res);

            return res.status(401).json({
                success: false,
                authenticated: false,
                message: "Invalid login session."
            });
        }

        const user = await User.findById(userId).select("-password");

        if (!user) {
            clearTokenCookie(res);

            return res.status(401).json({
                success: false,
                authenticated: false,
                message: "User account not found."
            });
        }

        if (
            user.isActive === false ||
            user.status === "blocked" ||
            user.status === "inactive"
        ) {
            clearTokenCookie(res);

            return res.status(403).json({
                success: false,
                authenticated: false,
                message: "Your account is inactive or blocked."
            });
        }

        req.user = user;
        next();

    } catch (error) {
        console.error("AUTH MIDDLEWARE ERROR:", error.message);

        clearTokenCookie(res);

        return res.status(401).json({
            success: false,
            authenticated: false,
            message: "Your session has expired. Please login again."
        });
    }
};

// =============================================
// ADMIN CHECK
// =============================================

const requireAdmin = (req, res, next) => {
    if (req.user?.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Admin access required."
        });
    }

    next();
};

// =============================================
// CUSTOMER CHECK
// =============================================

const requireCustomer = (req, res, next) => {
    if (req.user?.role !== "customer") {
        return res.status(403).json({
            success: false,
            message: "Customer access required."
        });
    }

    next();
};

// =============================================
// REGISTER CUSTOMER
// POST /api/auth/register
// =============================================

router.post("/register", async (req, res) => {
    try {
        const name = cleanText(req.body.name);
        const email = normalizeEmail(req.body.email);
        const mobile = normalizeMobile(req.body.mobile);
        const password = req.body.password;

        if (!name || !email || !mobile || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email, mobile and password."
            });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (!isValidMobile(mobile)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 10-digit mobile number."
            });
        }

        if (String(password).length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const existingUser = await User.findOne({
            $or: [{ email }, { mobile }]
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email or mobile number is already registered."
            });
        }

        // IMPORTANT:
        // Pass plain password.
        // user.js pre-save hook hashes it once.

        const user = await User.create({
            customerId: generateCustomerId(),
            name,
            email,
            mobile,
            password: String(password),
            role: "customer",
            isActive: true,
            status: "active",
            profileImage: "",
            address: "",
            addresses: []
        });

        const token = createToken({
            id: String(user._id),
            role: user.role
        });

        sendTokenCookie(res, token);

        return res.status(201).json({
            success: true,
            message: "Registration successful.",
            user: userResponse(user)
        });

    } catch (error) {
        console.error("REGISTER ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to register. Please try again."
        });
    }
});

// =============================================
// LOGIN ADMIN / CUSTOMER
// POST /api/auth/login
// =============================================

router.post("/login", async (req, res) => {
    try {
        const loginValue = cleanText(
            req.body.email ||
            req.body.mobile ||
            req.body.identifier ||
            req.body.login
        );

        const password = req.body.password;
        const requestedRole = cleanText(req.body.role).toLowerCase();

        if (!loginValue || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter your login details and password."
            });
        }

        // -------------------------------------
        // ADMIN LOGIN
        // -------------------------------------

        const adminEmail = normalizeEmail(process.env.ADMIN_EMAIL);
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (
            requestedRole === "admin" &&
            adminEmail &&
            adminPassword &&
            normalizeEmail(loginValue) === adminEmail &&
            String(password) === String(adminPassword)
        ) {
            const token = createToken({
                id: "konfiz-master-admin",
                role: "admin"
            });

            sendTokenCookie(res, token);

            return res.status(200).json({
                success: true,
                message: "Admin login successful.",
                user: {
                    id: "konfiz-master-admin",
                    _id: "konfiz-master-admin",
                    name: process.env.ADMIN_NAME || "KONFiZ Admin",
                    email: adminEmail,
                    role: "admin",
                    authenticated: true
                }
            });
        }

        // -------------------------------------
        // CUSTOMER LOGIN
        // EMAIL OR MOBILE + PASSWORD
        // -------------------------------------

        if (requestedRole === "admin") {
            return res.status(401).json({
                success: false,
                message: "Invalid admin email or password."
            });
        }

        const isEmail = loginValue.includes("@");

        const searchValue = isEmail
            ? normalizeEmail(loginValue)
            : normalizeMobile(loginValue);

        // IMPORTANT:
        // password has select:false in user.js.
        // Explicitly select it for password comparison.

        const user = await User.findOne(
            isEmail
                ? {
                    email: searchValue,
                    role: "customer"
                }
                : {
                    mobile: searchValue,
                    role: "customer"
                }
        ).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email/mobile or password."
            });
        }

        if (
            user.isActive === false ||
            user.status === "blocked" ||
            user.status === "inactive"
        ) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive or blocked."
            });
        }

        // Compare entered password with stored hash

        const passwordMatches = await user.comparePassword(
            String(password)
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email/mobile or password."
            });
        }

        // CREATE CUSTOMER SESSION

        const token = createToken({
            id: String(user._id),
            role: user.role
        });

        sendTokenCookie(res, token);

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            user: userResponse(user)
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to login. Please try again."
        });
    }
});

// =============================================
// CHECK CURRENT LOGIN
// GET /api/auth/me
// =============================================

router.get("/me", protectAuthRoute, (req, res) => {
    try {
        return res.status(200).json({
            success: true,
            authenticated: true,
            user: req.user.role === "admin"
                ? {
                    id: "konfiz-master-admin",
                    _id: "konfiz-master-admin",
                    name: req.user.name,
                    email: req.user.email,
                    role: "admin",
                    authenticated: true
                }
                : userResponse(req.user)
        });

    } catch (error) {
        console.error("AUTH ME ERROR:", error);

        return res.status(500).json({
            success: false,
            authenticated: false,
            message: "Unable to verify login."
        });
    }
});

// =============================================
// GET CUSTOMER PROFILE
// GET /api/auth/profile
// =============================================

router.get(
    "/profile",
    protectAuthRoute,
    requireCustomer,
    async (req, res) => {
        try {
            const user = await User.findById(req.user._id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Customer profile not found."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Profile fetched successfully.",
                user: profileResponse(user)
            });

        } catch (error) {
            console.error("GET PROFILE ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch customer profile."
            });
        }
    }
);

// =============================================
// UPDATE CUSTOMER PROFILE
// PATCH /api/auth/profile
// =============================================

router.patch(
    "/profile",
    protectAuthRoute,
    requireCustomer,
    async (req, res) => {
        try {
            const user = await User.findById(req.user._id);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Customer profile not found."
                });
            }

            const name = cleanText(req.body.name);
            const email = normalizeEmail(req.body.email);
            const mobile = normalizeMobile(req.body.mobile);

            if (!name || !email || !mobile) {
                return res.status(400).json({
                    success: false,
                    message: "Name, email and mobile are required."
                });
            }

            if (!isValidEmail(email)) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid email address."
                });
            }

            if (!isValidMobile(mobile)) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid 10-digit mobile number."
                });
            }

            // CHECK DUPLICATE EMAIL / MOBILE

            const duplicateUser = await User.findOne({
                _id: { $ne: user._id },
                $or: [{ email }, { mobile }]
            });

            if (duplicateUser) {
                return res.status(409).json({
                    success: false,
                    message: "Email or mobile number is already used by another account."
                });
            }

            // PROFILE IMAGE

            if (req.body.profileImage !== undefined) {
                const profileImage = req.body.profileImage;

                if (
                    typeof profileImage !== "string" ||
                    (
                        profileImage &&
                        !/^data:image\/(jpeg|jpg|png|webp|gif);base64,/i.test(profileImage)
                    )
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid profile image."
                    });
                }

                if (profileImage.length > 3 * 1024 * 1024) {
                    return res.status(400).json({
                        success: false,
                        message: "Profile image is too large."
                    });
                }

                user.profileImage = profileImage;
            }

            // SAVED ADDRESSES

            if (req.body.addresses !== undefined) {
                if (!Array.isArray(req.body.addresses)) {
                    return res.status(400).json({
                        success: false,
                        message: "Addresses must be an array."
                    });
                }

                if (req.body.addresses.length > 4) {
                    return res.status(400).json({
                        success: false,
                        message: "You can save a maximum of 4 addresses."
                    });
                }

                const addresses = req.body.addresses.map((item) => {
                    const address = cleanText(item.address);
                    const city = cleanText(item.city);
                    const state = cleanText(item.state);
                    const pincode = cleanText(item.pincode);

                    if (!address || !city || !state || !pincode) {
                        throw new Error(
                            "Please complete address, city, state and pincode for every saved address."
                        );
                    }

                    if (!/^\d{6}$/.test(pincode)) {
                        throw new Error(
                            "Pincode must contain exactly 6 digits."
                        );
                    }

                    const formattedAddress = {
                        address,
                        city,
                        state,
                        pincode,
                        isDefault: Boolean(item.isDefault)
                    };

                    // PRESERVE EXISTING ADDRESS IDs

                    if (
                        item._id &&
                        mongoose.Types.ObjectId.isValid(item._id)
                    ) {
                        formattedAddress._id = item._id;
                    }

                    return formattedAddress;
                });

                if (addresses.length > 0) {
                    const defaultCount = addresses.filter(
                        (item) => item.isDefault
                    ).length;

                    if (defaultCount === 0) {
                        addresses[0].isDefault = true;

                    } else if (defaultCount > 1) {
                        let foundDefault = false;

                        addresses.forEach((item) => {
                            if (item.isDefault && !foundDefault) {
                                foundDefault = true;
                            } else {
                                item.isDefault = false;
                            }
                        });
                    }
                }

                user.addresses = addresses;

                const defaultAddress = addresses.find(
                    (item) => item.isDefault
                );

                // KEEP OLD ADDRESS FIELD SYNCHRONIZED

                user.address = defaultAddress
                    ? [
                        defaultAddress.address,
                        defaultAddress.city,
                        defaultAddress.state,
                        defaultAddress.pincode
                    ].filter(Boolean).join(", ")
                    : "";
            }

            // SUPPORT OLD SINGLE ADDRESS FORM

            if (req.body.address !== undefined) {
                user.address = cleanText(req.body.address);
            }

            user.name = name;
            user.email = email;
            user.mobile = mobile;

            await user.save();

            return res.status(200).json({
                success: true,
                message: "Profile updated successfully.",
                user: profileResponse(user)
            });

        } catch (error) {
            console.error("UPDATE PROFILE ERROR:", error);

            return res.status(400).json({
                success: false,
                message: error.message || "Unable to update profile."
            });
        }
    }
);

// GET ALL CUSTOMERS
// GET /api/auth/customers
// ADMIN ONLY

router.get(
    "/customers",
    protectAuthRoute,
    requireAdmin,
    async (req, res) => {
        try {
            const customers = await User.find({
                role: "customer"
            })
                .select("-password")
                .sort({ createdAt: -1 });

            return res.status(200).json({
                success: true,
                count: customers.length,
                customers: customers.map(userResponse)
            });

        } catch (error) {
            console.error("GET CUSTOMERS ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to fetch customers."
            });
        }
    }
);

// LOGOUT
// POST /api/auth/logout

router.post("/logout", (req, res) => {
    clearTokenCookie(res);

    return res.status(200).json({
        success: true,
        message: "Logged out successfully."
    });
});

// EXPORT ROUTER

router.protectAuthRoute = protectAuthRoute;
router.requireAdmin = requireAdmin;
router.requireCustomer = requireCustomer;

module.exports = router;
