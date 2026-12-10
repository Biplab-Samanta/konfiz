
import React, { useState } from "react";
import "../../style/login.css";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/authContext";

import { AUTH_API } from "../../config/api.js";

// Other existing imports...

const API_URL = String(AUTH_API || "").replace(/\/+$/, "");

const getAuthEndpoint = (path) => {
    if (/\/api\/auth$/i.test(API_URL)) {
        return `${API_URL}/${path}`;
    }

    if (/\/api$/i.test(API_URL)) {
        return `${API_URL}/auth/${path}`;
    }

    return `${API_URL}/api/auth/${path}`;
};

function Login() {
    const { login, checkAuth } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Login type
    const [activeTab, setActiveTab] = useState("customer");
    const [isRegister, setIsRegister] = useState(false);

    // Login form
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");

    // Registration form
    const [registerData, setRegisterData] = useState({
        name: "",
        mobile: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // =========================================
    // COMMON HELPERS
    // =========================================

    const resetMessages = () => {
        setMessage("");
        setError("");
    };

    const handleRegisterChange = (e) => {
        const { name, value } = e.target;

        setRegisterData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // =========================================
    // REDIRECT AFTER LOGIN
    // =========================================

    const redirectUser = (user) => {
        if (!user) {
            setError("Unable to verify your account. Please login again.");
            return;
        }

        const role = String(user.role || "").toLowerCase();

        if (role === "admin") {
            navigate("/admin/dashboard", { replace: true });
            return;
        }

        if (role === "customer") {
            const requestedPath = location.state?.from?.pathname;

            navigate(requestedPath || "/products", {
                replace: true
            });
            return;
        }

        if (role === "vendor") {
            navigate("/vendor/dashboard", { replace: true });
            return;
        }

        setError("Your account has an invalid user role.");
    };

    // =========================================
    // CUSTOMER / ADMIN LOGIN
    // =========================================


    const handleLogin = async (e) => {
        e.preventDefault();
        resetMessages();

        if (!identifier.trim() || !password) {
            setError("Please enter your login details.");
            return;
        }

        if (activeTab === "vendor") {
            setError("Vendor login will be available in a future update.");
            return;
        }

        if (
            activeTab === "admin" &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier.trim())
        ) {
            setError("Please enter a valid admin email address.");
            return;
        }

        try {
            setLoading(true);

            // Send selected role to backend
            const response = await login({
                identifier: identifier.trim(),
                password,
                role: activeTab
            });

            let authenticatedUser = response?.user || response;

            if (!authenticatedUser?.role) {
                const session = await checkAuth();
                authenticatedUser = session?.user || session;
            }

            if (!authenticatedUser?.role) {
                throw new Error(
                    "Login successful, but account verification failed."
                );
            }

            const actualRole = String(
                authenticatedUser.role
            ).toLowerCase();

            if (activeTab === "admin" && actualRole !== "admin") {
                throw new Error(
                    "This account is not authorized for admin login."
                );
            }

            if (activeTab === "customer" && actualRole !== "customer") {
                throw new Error(
                    "Please use the correct login type for this account."
                );
            }

            redirectUser(authenticatedUser);

        } catch (err) {
            setError(
                err.message || "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };


    // =========================================
    // CUSTOMER REGISTRATION
    // =========================================


    const handleRegister = async (e) => {
        e.preventDefault();
        resetMessages();

        const {
            name,
            mobile,
            email,
            password,
            confirmPassword
        } = registerData;

        // Validation
        if (
            !name.trim() ||
            !mobile.trim() ||
            !email.trim() ||
            !password ||
            !confirmPassword
        ) {
            setError("Please fill in all registration fields.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
            setError("Enter a valid 10-digit mobile number.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            setError("Enter a valid email address.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const registerURL = getAuthEndpoint("register");

            console.log("KONFiZ Registration API:", registerURL);

            const response = await fetch(registerURL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    name: name.trim(),
                    mobile: mobile.trim(),
                    email: email.trim().toLowerCase(),
                    password
                })
            });

            // Read response safely
            const responseText = await response.text();

            let data;

            try {
                data = JSON.parse(responseText);
            } catch (parseError) {
                console.error("Registration API returned non-JSON:", {
                    url: response.url,
                    status: response.status,
                    response: responseText.substring(0, 500)
                });

                throw new Error(
                    `Backend returned an invalid response (HTTP ${response.status}). Check your API URL and Hostinger backend routing.`
                );
            }

            console.log("Registration response:", data);

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Customer registration failed."
                );
            }

            // Registration successful
            setMessage(
                data.message ||
                "Registration successful! Your account has been created."
            );

            setRegisterData({
                name: "",
                mobile: "",
                email: "",
                password: "",
                confirmPassword: ""
            });

            setIsRegister(false);
            setActiveTab("customer");

            // Synchronize authentication session
            await checkAuth();

        } catch (err) {
            console.error("KONFiZ Registration Error:", err);

            setError(
                err.message || "Unable to register. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };


    // =========================================
    // UI
    // =========================================

    return (
        <div className="login-container">

            <div className="login-box">

                <div className="login-header">
                    <h2>KONFiZ</h2>
                    <p>ICE CREAM & HAPPINESS</p>
                    <h3>
                        {isRegister
                            ? "Create Your Account"
                            : "Welcome Back"}
                    </h3>
                </div>

                {/* LOGIN TYPE TABS */}

                {!isRegister && (
                    <div className="login-tabs">

                        <button
                            type="button"
                            className={
                                activeTab === "admin" ? "active" : ""
                            }
                            onClick={() => {
                                setActiveTab("admin");
                                resetMessages();
                            }}
                        >
                            Admin
                        </button>

                        <button
                            type="button"
                            className={
                                activeTab === "customer" ? "active" : ""
                            }
                            onClick={() => {
                                setActiveTab("customer");
                                resetMessages();
                            }}
                        >
                            Customer
                        </button>

                        <button
                            type="button"
                            className={
                                activeTab === "vendor" ? "active" : ""
                            }
                            onClick={() => {
                                setActiveTab("vendor");
                                resetMessages();
                            }}
                        >
                            Vendor
                        </button>

                    </div>
                )}

                {/* SUCCESS MESSAGE */}

                {message && (
                    <div className="success-message">
                        {message}
                    </div>
                )}

                {/* ERROR MESSAGE */}

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                {/* VENDOR PLACEHOLDER */}

                {activeTab === "vendor" && !isRegister && (
                    <div className="vendor-notice">
                        <h3>Vendor Login</h3>
                        <p>
                            Vendor registration and login will be
                            available in the next phase.
                        </p>
                    </div>
                )}

                {/* CUSTOMER REGISTRATION */}

                {isRegister && (
                    <form onSubmit={handleRegister}>

                        <h3>Customer Registration</h3>

                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your full name"
                                value={registerData.name}
                                onChange={handleRegisterChange}
                                autoComplete="name"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Mobile Number</label>
                            <input
                                type="tel"
                                name="mobile"
                                placeholder="Enter 10-digit mobile number"
                                value={registerData.mobile}
                                onChange={handleRegisterChange}
                                maxLength={10}
                                autoComplete="tel"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={registerData.email}
                                onChange={handleRegisterChange}
                                autoComplete="email"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="Create password"
                                value={registerData.password}
                                onChange={handleRegisterChange}
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Confirm Password</label>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="confirmPassword"
                                placeholder="Confirm password"
                                value={registerData.confirmPassword}
                                onChange={handleRegisterChange}
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        <div className="show-password">
                            <label>
                                <input
                                    type="checkbox"
                                    checked={showPassword}
                                    onChange={(e) =>
                                        setShowPassword(e.target.checked)
                                    }
                                />
                                Show Password
                            </label>
                        </div>

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Creating Account..."
                                : "REGISTER"}
                        </button>

                        <p className="login-switch">
                            Already have an account?{" "}
                            <button
                                type="button"
                                onClick={() => {
                                    setIsRegister(false);
                                    resetMessages();
                                }}
                            >
                                Login
                            </button>
                        </p>

                    </form>
                )}

                {/* ADMIN / CUSTOMER LOGIN */}

                {!isRegister && activeTab !== "vendor" && (
                    <form onSubmit={handleLogin}>

                        <h3>
                            {activeTab === "admin"
                                ? "Admin Login"
                                : "Customer Login"}
                        </h3>

                        <div className="form-group">
                            <label>
                                {activeTab === "admin"
                                    ? "Admin Email"
                                    : "Mobile Number or Email"}
                            </label>

                            <input
                                type="text"
                                placeholder={
                                    activeTab === "admin"
                                        ? "Enter admin email"
                                        : "Enter mobile number or email"
                                }
                                value={identifier}
                                onChange={(e) =>
                                    setIdentifier(e.target.value)
                                }
                                autoComplete="username"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Password</label>

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                autoComplete="current-password"
                                required
                            />
                        </div>

                        <div className="show-password">
                            <label>
                                <input
                                    type="checkbox"
                                    checked={showPassword}
                                    onChange={(e) =>
                                        setShowPassword(e.target.checked)
                                    }
                                />
                                Show Password
                            </label>
                        </div>

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={loading}
                        >
                            {loading
                                ? "Please Wait..."
                                : "LOGIN"}
                        </button>

                        {activeTab === "customer" && (
                            <p className="login-switch">
                                Don't have an account?{" "}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsRegister(true);
                                        resetMessages();
                                    }}
                                >
                                    Register Now
                                </button>
                            </p>
                        )}

                    </form>
                )}

            </div>

        </div>
    );
}

export default Login;
