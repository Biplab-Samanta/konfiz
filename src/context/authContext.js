
import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback
} from "react";

const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);

    // =====================================
    // UPDATE AUTH STATE
    // =====================================

    const updateAuth = useCallback((userData) => {

        if (!userData) {
            setUser(null);
            setIsLoggedIn(false);
            return;
        }

        setUser(userData);
        setIsLoggedIn(true);

    }, []);

    // =====================================
    // CHECK AUTHENTICATED SESSION
    // =====================================

    const checkAuth = useCallback(async () => {

        try {

            const response = await fetch(
                `${API_URL}/auth/me`,
                {
                    method: "GET",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success || !data.user) {
                updateAuth(null);
                return null;
            }

            updateAuth(data.user);

            return data;

        } catch (error) {

            console.error("Authentication check failed:", error);

            updateAuth(null);

            return null;
        }

    }, [updateAuth]);

    // =====================================
    // LOGIN
    // =====================================

  const login = async ({ identifier, password }) => {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                identifier,
                password
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success || !data.user) {
            throw new Error(data.message || "Login failed.");
        }

        // Immediately save the user returned by login API.
        updateAuth(data.user);

        console.log("Login user:", data.user);
        console.log("Login role:", data.user.role);

        // Verify that the backend session cookie is working.
        const session = await checkAuth();

        if (!session?.user) {
            updateAuth(null);

            throw new Error(
                "Login successful, but session verification failed. Please check the backend cookie."
            );
        }

        console.log("Verified session user:", session.user);

        return session;

    } catch (error) {
        console.error("Login error:", error);
        throw error;
    }
};

    // =====================================
    // LOGOUT
    // =====================================

    const logout = async () => {

        try {

            const response = await fetch(
                `${API_URL}/auth/logout`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    }
                }
            );

            if (!response.ok) {
                console.error("Backend logout failed.");
            }

        } catch (error) {

            console.error("Logout error:", error);

        } finally {

            updateAuth(null);

        }
    };

    // =====================================
    // INITIAL AUTHENTICATION CHECK
    // =====================================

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

    // =====================================
    // CONTEXT VALUES
    // =====================================

    const contextValue = {
        user,
        setUser,
        isLoggedIn,
        loading,
        login,
        logout,
        checkAuth,
        updateAuth,

        isAdmin: String(user?.role || "").toLowerCase() === "admin",

        isCustomer: String(user?.role || "").toLowerCase() === "customer",

        isVendor: String(user?.role || "").toLowerCase() === "vendor"
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );

};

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
