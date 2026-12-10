
import React, { useState } from "react";
import { useAuth } from "../../context/authContext";

import Navbar from "../../components/navber";
import CustomerSidebar from "./customer-components/CustomerSidebar";
import Profile from "./customer-components/profile";
import Orders from "./customer-components/customerOrder";
import CustomerWishlist from "./customer-components/customerWishlist";


import "../../style/customer/CustomerDashboard.css";

const CustomerDashboard = () => {
    const { user, logout } = useAuth();

    const [activeTab, setActiveTab] = useState("profile");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const customerName =
        user?.name ||
        user?.fullName ||
        "Customer";


    const handleSaveProfile = async (updatedData) => {
        const response = await fetch(
            "   ",
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify(updatedData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Profile update failed.");
        }

        // Update the logged-in user in AuthContext here
        // using your existing context update method.

        return data;
    };

    return (
        <div className="customer-dashboard-page">

            {/* MAIN WEBSITE NAVBAR */}
            <Navbar />

            <div className="customer-dashboard-layout">

                {/* SIDEBAR */}
                <CustomerSidebar
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    sidebarOpen={sidebarOpen}
                    setSidebarOpen={setSidebarOpen}
                    customerName={customerName}
                    onLogout={logout}
                />

                {/* DASHBOARD MAIN AREA */}
                <main className="customer-dashboard-main">

                    {/* HEADER
                    <header className="customer-dashboard-header">                      
                        <div className="customer-dashboard-header-left">
                            <div>
                                <h1>My Dashboard</h1>
                                <p>Welcome back, {customerName}!</p>
                            </div>
                        </div>
                        <div className="customer-dashboard-header-right">
                            <span className="customer-dashboard-user-name">
                                {customerName}
                            </span>
                            <div className="customer-dashboard-header-avatar">
                                {customerName.charAt(0).toUpperCase()}
                            </div>                            
                        </div>
                    </header> */}

                    {/* TAB CONTENT WILL BE ADDED HERE LATER */}
                    <section className="customer-dashboard-content">

                        <button
                            type="button"
                            className="customer-dashboard-menu-btn"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open sidebar"
                        > Menu

                        </button>
                        {/* profile tab content  */}
                        {activeTab === "profile" && (
                            <Profile
                                user={user}
                                onSave={handleSaveProfile}
                            />
                        )}

                        {activeTab === "orders" && <Orders />}
                        {activeTab === "wishlist" && <CustomerWishlist />}


                    </section>

                    {/* FOOTER */}
                    <footer className="customer-dashboard-footer">
                        <p>
                            © {new Date().getFullYear()} KONFiZ.
                            All rights reserved.
                        </p>
                        <span>ICE CREAM & HAPPINESS</span>
                    </footer>

                </main>

            </div>

        </div>
    );
};

export default CustomerDashboard;
