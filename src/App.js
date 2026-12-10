
import React, { useState, useEffect } from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    useLocation
} from "react-router-dom";

// CONTEXT IMPORTS

import { CartProvider } from "./context/cartcontext";
import { AuthProvider, useAuth } from "./context/authContext";

// PAGE IMPORTS

import Home from "./pages/home";
import Product from "./pages/product";
import Login from "./pages/admin/login";
import Dashboard from "./pages/admin/dashboard";
import Cart from "./pages/cart";
import Checkout from "./pages/checkout";

import OurStory from "./pages/ourStory";
import WeMakeYouSell from "./pages/weMakeYouSell";
import QuickDelivery from "./pages/QuickDelivery";

import CustomerDashboard from "./pages/customer/CustomerDashboard";
import NotFound from "./pages/NotFound";
import ProductDetails from "./pages/productdetails";
import Blog from "./pages/blog_list";
import BlogDetails from "./pages/blog_details";
import Contact from "./pages/contact-us";
import TermsConditions from "./pages/termsCondition";
<<<<<<< HEAD
import FrontProduct from "./pages/extra/front-product";
import Faq from "./pages/faq.js";
import Franchise from "./pages/franchise.js";
=======
import ComingSoon from "./pages/comingSoon.js";
import Faq from "./pages/faq.js";
>>>>>>> 7fea076005068c1ba4c7eacabe6edef4fcbf3a18

// COMPONENT IMPORTS

import Loader from "./components/loader";
import PrivacyPolicy from "./pages/privacyPolicy";
import ManageOrders from "./pages/admin/order";

// AUTH HELPERS
// =====================================

const isUserAuthenticated = (user) => {
    return Boolean(user) && user.authenticated !== false;
};

const getUserRole = (user) => {
    return String(user?.role || "").trim().toLowerCase();
};

// LOGIN ROUTE PROTECTION
// =====================================

function LoginRoute() {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <Loader />;
    }

    if (isUserAuthenticated(user)) {
        const role = getUserRole(user);

        if (role === "admin") {
            return <Navigate to="/admin/dashboard" replace />;
        }

        if (role === "customer") {
            const requestedPage = location.state?.from;

            const destination =
                typeof requestedPage === "string"
                    ? requestedPage
                    : requestedPage?.pathname
                        ? `${requestedPage.pathname}${requestedPage.search || ""}${requestedPage.hash || ""}`
                        : "/customer/dashboard";

            return <Navigate to={destination} replace />;
        }

        return <Navigate to="/" replace />;
    }

    return <Login />;
}

// GLOBAL ROLE-BASED ROUTE PROTECTION
// =====================================

function ProtectedRoute({ children, allowedRoles = [] }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    // Wait until the backend authentication check finishes
    if (loading) {
        return (
            <div className="auth-loading">
                Checking your session...
            </div>
        );
    }

    // Not logged in
    if (!isUserAuthenticated(user)) {
        return (
            <Navigate
                to="/login"
                state={{ from: location }}
                replace
            />
        );
    }

    // Check user role
    const userRole = getUserRole(user);

    if (!allowedRoles.includes(userRole)) {
        return <Navigate to="/" replace />;
    }

    return children;
}
// APP ROUTES

function AppRoutes() {

    const { user } = useAuth();
    const location = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [location.pathname]);

    // CUSTOMER-SPECIFIC CART IDENTIFICATION

    const cartUserId = isUserAuthenticated(user)
        ? (
            user.customerId ||
            user.id ||
            user._id ||
            null
        )
        : null;

    return (

        <CartProvider customerId={cartUserId}>

            <Routes>

                {/* PUBLIC PAGES */}

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/login"
                    element={<LoginRoute />}
                />

                <Route
                    path="/our-story"
                    element={<OurStory />}
                />

                <Route
                    path="/blog"
                    element={<Blog />}
                />
                <Route
                    path="/blog/:slug"
                    element={<BlogDetails />}
                />

                <Route
                    path="/we-make-you-sell"
                    element={<WeMakeYouSell />}
                />

                <Route
                    path="/quick-delivery"
                    element={<QuickDelivery />}
                />

                <Route
                    path="/products/details/:slug"
                    element={<ProductDetails />}
                />
                <Route path="/shared-orders/:slug" element={<ManageOrders />} />
                <Route path="/contact" element={<Contact />} />

                <Route
                    path="/terms-and-conditions"
                    element={<TermsConditions />}
                />
                <Route
                    path="/privacy-policy"
                    element={<PrivacyPolicy />}
                />
<<<<<<< HEAD
                {/* only advertisement */}
                 <Route
                    path="/our-products"
                    element={<FrontProduct />}
                />
                <Route
                    path="/franchise"
                    element={<Franchise />}
=======
                <Route
                    path="/coming-soon"
                    element={<ComingSoon />}
>>>>>>> 7fea076005068c1ba4c7eacabe6edef4fcbf3a18
                />
                <Route
                    path="/faq"
                    element={<Faq />}
                />

                {/* for guest customer purpose */}
                <Route
                    path="/products"
                    element={<Product />}
                />



                {/* for login after purpose CUSTOMER + ADMIN PAGES*/}
                {/* <Route
                    path="/products"
                    element={
                        <ProtectedRoute
                            allowedRoles={["customer", "admin"]}
                        >
                            <Product />
                        </ProtectedRoute>
                    }
                /> */}

                <Route
                    path="/cart"
                    element={
                        <ProtectedRoute
                            allowedRoles={["customer", "admin"]}
                        >
                            <Cart />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/checkout"
                    element={
                        <ProtectedRoute
                            allowedRoles={["customer", "admin"]}
                        >
                            <Checkout />
                        </ProtectedRoute>
                    }
                />

                {/* CUSTOMER ONLY  */}

                <Route
                    path="/customer/dashboard"
                    element={
                        <ProtectedRoute
                            allowedRoles={["customer"]}
                        >
                            <CustomerDashboard />
                        </ProtectedRoute>
                    }
                />

                {/*   ADMIN ONLY */}

                <Route
                    path="/admin/dashboard"
                    element={
                        <ProtectedRoute
                            allowedRoles={["admin"]}
                        >
                            <Dashboard />
                        </ProtectedRoute>
                    }
                />

                {/* 404 PAGE */}

                <Route
                    path="*"
                    element={<NotFound />}
                />

            </Routes>

        </CartProvider>
    );
}

// GLOBAL LOADER

function GlobalLoader() {
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false);
        }, 1800);
        return () => clearTimeout(timer);
    }, []);
    if (!loading) {
        return null;
    }

    return <Loader />;
}

// MAIN APP

function App() {

    return (
        <AuthProvider>
            <BrowserRouter>
                <GlobalLoader />
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
