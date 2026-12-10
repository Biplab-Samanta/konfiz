
import React from "react";
import {
    User,
    ShoppingBag,
    Heart,
    LogOut,
    X
} from "lucide-react";

import "../../../style/customer/sidebar.css";
import { useAuth } from "../../../context/authContext";

const CustomerSidebar = ({
    activeTab,
    setActiveTab,
    sidebarOpen,
    setSidebarOpen,
    onLogout
}) => {
    const { user } = useAuth();

    const customerName =
        user?.name ||
        user?.customer?.name ||
        "Customer";

    const menuItems = [
        {
            id: "profile",
            label: "My Profile",
            icon: User
        },
        {
            id: "orders",
            label: "My Orders",
            icon: ShoppingBag
        },
        {
            id: "wishlist",
            label: "My Wishlist",
            icon: Heart
        }
    ];

    const handleTabClick = (tabId) => {
        setActiveTab(tabId);
        setSidebarOpen(false);
    };

    return (
        <>
            {/* MOBILE SIDEBAR OVERLAY */}
            {sidebarOpen && (
                <div
                    className="customer-sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* CUSTOMER SIDEBAR */}
            <aside
                className={`customer-sidebar ${
                    sidebarOpen ? "sidebar-open" : ""
                }`}
            >
                {/* CUSTOMER INFORMATION */}
                <div className="customer-sidebar-user">

                    <button
                        type="button"
                        className="customer-sidebar-close"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close sidebar"
                    >
                        <X size={21} />
                    </button>

                    <div className="customer-sidebar-avatar">
                        {customerName.charAt(0).toUpperCase()}
                    </div>

                    <div className="customer-sidebar-user-info">
                        <strong>{customerName}</strong>
                        <span>Customer Account</span>
                    </div>

                </div>

                {/* NAVIGATION */}
                <nav className="customer-sidebar-nav">

                    <p className="customer-sidebar-label">
                        MY ACCOUNT
                    </p>

                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                className={`customer-sidebar-link ${
                                    activeTab === item.id ? "active" : ""
                                }`}
                                onClick={() => handleTabClick(item.id)}
                            >
                                <Icon size={19} strokeWidth={1.8} />
                                <span>{item.label}</span>
                            </button>
                        );
                    })}

                </nav>

                {/* SIDEBAR FOOTER */}
                <div className="customer-sidebar-footer">

                    <button
                        type="button"
                        className="customer-sidebar-logout"
                        onClick={onLogout}
                    >
                        <LogOut size={19} />
                        <span>Logout</span>
                    </button>

                    <p>
                        © {new Date().getFullYear()} KONFiZ
                    </p>

                </div>
            </aside>
        </>
    );
};

export default CustomerSidebar;
