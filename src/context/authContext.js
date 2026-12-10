
import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback
} from "react";

// =============================================
// API CONFIGURATION
// =============================================

const API_URL = (
    process.env.REACT_APP_API_URL ||
    (
        process.env.NODE_ENV === "production"
            ? "https://api.konfiz.in/api"
            : "http://localhost:5000/api"
    )
).replace(/\/+$/, "");

const AUTH_API = `${API_URL}/auth`;

const AuthContext = createContext(null);

// =============================================
// AUTH PROVIDER
// =============================================

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);

    // =========================================
    // COMMON RESPONSE HANDLER
    // =========================================

    const parseResponse = async (response) => {

        const responseText = await response.text();

        try {
            return JSON.parse(responseText);
        } catch (error) {

            console.error("Invalid backend response:", {
                url: response.url,
                status: response.status,
                response: responseText.substring(0, 500)
            });

            throw new Error(
                `Backend returned an invalid response (HTTP ${response.status}).`
            );
        }
    };

    // UPDATE AUTH STATE

    const updateAuth = useCallback((userData) => {

        if (!userData) {
            setUser(null);
            setIsLoggedIn(false);
            return;
        }

        setUser(userData);
        setIsLoggedIn(true);

    }, []);

    // CHECK AUTHENTICATED SESSION

    const checkAuth = useCallback(async () => {

        try {

            const response = await fetch(
                `${AUTH_API}/me`,
                {
                    method: "GET",
                    credentials: "include",
                    headers: {
                        Accept: "application/json"
                    }
                }
            );

            const data = await parseResponse(response);

            if (
                !response.ok ||
                !data.success ||
                !data.user
            ) {
                updateAuth(null);
                return null;
            }

            updateAuth(data.user);

            return data;

        } catch (error) {

            console.error(
                "Authentication check failed:",
                error
            );

            updateAuth(null);

            return null;
        }

    }, [updateAuth]);

    // LOGIN

    const login = async ({
        identifier,
        password,
        role = "customer"
    }) => {

        try {

            if (!identifier || !identifier.trim() || !password) {
                throw new Error(
                    "Please enter your login details."
                );
            }

            // Normalize selected role
            const selectedRole = String(role)
                .trim()
                .toLowerCase();

            if (!["admin", "customer", "vendor"].includes(selectedRole)) {
                throw new Error("Invalid login role.");
            }

            const loginURL = `${AUTH_API}/login`;

            console.log("KONFiZ Login API:", loginURL);

            console.log("KONFiZ Login Role:", selectedRole);

            const response = await fetch(
                loginURL,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json"
                    },
                    body: JSON.stringify({
                        identifier: identifier.trim(),
                        password,
                        role: selectedRole
                    })
                }
            );

            const data = await parseResponse(response);

            console.log("Login API result:", {
                status: response.status,
                success: data.success,
                message: data.message,
                hasUser: Boolean(data.user),
                role: data.user?.role
            });

            if (
                !response.ok ||
                !data.success ||
                !data.user
            ) {
                throw new Error(
                    data.message ||
                    "Invalid login credentials."
                );
            }

            // Verify returned role
            if (
                String(data.user.role || "").toLowerCase() !== selectedRole
            ) {
                throw new Error(
                    "The account role does not match the selected login type."
                );
            }

            // Update authenticated user
            updateAuth(data.user);

            // Verify backend cookie session
            const session = await checkAuth();

            if (!session?.user) {

                updateAuth(null);

                throw new Error(
                    "Login successful, but session verification failed. Please check backend cookie configuration."
                );
            }

            console.log(
                "Verified KONFiZ session:",
                session.user
            );

            return session;

        } catch (error) {

            console.error(
                "KONFiZ Login Error:",
                error
            );
            throw error;
        }
    };

    // LOGOUT

    const logout = async () => {
        try {
            const response = await fetch(
                `${AUTH_API}/logout`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        Accept: "application/json"
                    }
                }
            );

            if (!response.ok) {
                console.error(
                    "Backend logout failed:",
                    response.status
                );
            }

        } catch (error) {
            console.error(
                "KONFiZ Logout Error:",
                error
            );

        } finally {
            updateAuth(null);
        }
    };

    // =========================================
    // INITIAL AUTHENTICATION CHECK
    // =========================================

    useEffect(() => {

        let mounted = true;

        const initializeAuth = async () => {

            try {
                await checkAuth();
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        };

        initializeAuth();

        return () => {
            mounted = false;
        };

    }, [checkAuth]);

    // =========================================
    // ROLE CHECKS
    // =========================================

    const role = String(
        user?.role || ""
    ).toLowerCase();

    // =========================================
    // CONTEXT VALUES
    // =========================================

    const contextValue = {

        user,
        setUser,
        isLoggedIn,
        loading,

        login,
        logout,
        checkAuth,
        updateAuth,

        isAdmin: role === "admin",
        isCustomer: role === "customer",
        isVendor: role === "vendor"

    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

// =============================================
// CUSTOM AUTH HOOK
// =============================================

export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
};

export default AuthContext;
