
import React, { useState, useEffect, useMemo } from "react";
import "../../style/cupon-code.css";

const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const initialForm = {
    code: "",
    name: "",
    type: "Launch",
    discountType: "percentage",
    discountValue: "",
    minimumOrderValue: 0,
    maximumDiscount: "",
    startDate: "",
    expiryDate: "",
    maximumUsage: "",
    usagePerCustomer: 1,
    influencerName: "",
    location: "",
    customerName: "",
    customerId: "",
    description: "",
    status: "active"
};

function Coupon() {
    const [coupons, setCoupons] = useState([]);
    const [formData, setFormData] = useState(initialForm);

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState("all");
    const [filterStatus, setFilterStatus] = useState("all");

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    // =====================================
    // AUTH HEADERS
    // =====================================

    const getHeaders = () => {
        const token = localStorage.getItem("token");

        return {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        };
    };

    // =====================================
    // FETCH COUPONS
    // =====================================

    const fetchCoupons = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API_URL}/coupons`, {
                headers: getHeaders(),
                credentials: "include"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load coupons");
            }

            setCoupons(Array.isArray(data) ? data : data.coupons || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    // =====================================
    // HANDLE FORM INPUT
    // =====================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // =====================================
    // RESET FORM
    // =====================================

    const resetForm = () => {
        setFormData(initialForm);
        setEditingId(null);
        setShowForm(false);
    };

    // =====================================
    // CREATE / UPDATE COUPON
    // =====================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            const payload = {
                ...formData,
                code: formData.code.trim().toUpperCase(),
                discountValue: Number(formData.discountValue),
                minimumOrderValue: Number(formData.minimumOrderValue || 0),
                maximumDiscount: formData.maximumDiscount
                    ? Number(formData.maximumDiscount)
                    : null,
                maximumUsage: formData.maximumUsage
                    ? Number(formData.maximumUsage)
                    : null,
                usagePerCustomer: Number(formData.usagePerCustomer || 1)
            };

            const url = editingId
                ? `${API_URL}/coupons/${editingId}`
                : `${API_URL}/coupons`;

            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                headers: getHeaders(),
                credentials: "include",
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to save coupon");
            }

            alert(editingId
                ? "Coupon updated successfully!"
                : "Coupon created successfully!"
            );

            resetForm();
            fetchCoupons();

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // =====================================
    // EDIT COUPON
    // =====================================

    const handleEdit = (coupon) => {
        setEditingId(coupon._id);

        setFormData({
            ...initialForm,
            ...coupon,
            startDate: coupon.startDate
                ? new Date(coupon.startDate).toISOString().slice(0, 10)
                : "",
            expiryDate: coupon.expiryDate
                ? new Date(coupon.expiryDate).toISOString().slice(0, 10)
                : ""
        });

        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // =====================================
    // TOGGLE STATUS
    // =====================================

    const toggleStatus = async (coupon) => {
        try {
            const response = await fetch(
                `${API_URL}/coupons/${coupon._id}/status`,
                {
                    method: "PATCH",
                    headers: getHeaders(),
                    credentials: "include",
                    body: JSON.stringify({
                        status: coupon.status === "active"
                            ? "inactive"
                            : "active"
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Status update failed");
            }

            fetchCoupons();
        } catch (err) {
            alert(err.message);
        }
    };

    // =====================================
    // DELETE COUPON
    // =====================================

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this coupon?")) {
            return;
        }

        try {
            const response = await fetch(`${API_URL}/coupons/${id}`, {
                method: "DELETE",
                headers: getHeaders(),
                credentials: "include"
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Delete failed");
            }

            fetchCoupons();
        } catch (err) {
            alert(err.message);
        }
    };

    // =====================================
    // FILTER COUPONS
    // =====================================

    const filteredCoupons = useMemo(() => {
        return coupons.filter(coupon => {
            const query = search.toLowerCase();

            const matchesSearch = [
                coupon.code,
                coupon.name,
                coupon.type,
                coupon.influencerName,
                coupon.location,
                coupon.customerName,
                coupon.customerId
            ].some(value =>
                String(value || "").toLowerCase().includes(query)
            );

            const matchesType =
                filterType === "all" || coupon.type === filterType;

            const matchesStatus =
                filterStatus === "all" || coupon.status === filterStatus;

            return matchesSearch && matchesType && matchesStatus;
        });
    }, [coupons, search, filterType, filterStatus]);

    // =====================================
    // SUMMARY
    // =====================================

    const totalCoupons = coupons.length;

    const activeCoupons = coupons.filter(
        coupon => coupon.status === "active"
    ).length;

    const totalRedemptions = coupons.reduce(
        (sum, coupon) => sum + Number(coupon.usedCount || 0), 0
    );

    const totalBusiness = coupons.reduce(
        (sum, coupon) => sum + Number(coupon.totalBusiness || 0), 0
    );

    // =====================================
    // DOWNLOAD CSV
    // =====================================

    const downloadCSV = () => {
        const headers = [
            "Coupon Code",
            "Name",
            "Type",
            "Discount Type",
            "Discount Value",
            "Influencer",
            "Location",
            "Customer",
            "Status",
            "Used Count",
            "Total Business"
        ];

        const rows = filteredCoupons.map(coupon => [
            coupon.code,
            coupon.name,
            coupon.type,
            coupon.discountType,
            coupon.discountValue,
            coupon.influencerName,
            coupon.location,
            coupon.customerName,
            coupon.status,
            coupon.usedCount || 0,
            coupon.totalBusiness || 0
        ]);

        const csv = [headers, ...rows]
            .map(row => row.map(value =>
                `"${String(value ?? "").replace(/"/g, '""')}"`
            ).join(","))
            .join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;"
        });

        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);

        link.href = url;
        link.download = "konfiz-coupon-report.csv";
        link.click();

        URL.revokeObjectURL(url);
    };

    return (
        <div className="coupon-page">

            {/* HEADER */}

            <div className="coupon-header">
                <div>
                    <h2>Coupon Management</h2>
                    <p>Create, manage and track your coupon campaigns.</p>
                </div>

                <button
                    className="coupon-add-btn"
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                >
                    + Create Coupon
                </button>
            </div>

            {/* ERROR */}

            {error && (
                <div className="coupon-error">{error}</div>
            )}

            {/* SUMMARY CARDS */}

            <div className="coupon-summary">

                <div className="coupon-summary-card">
                    <span>Total Coupons</span>
                    <h3>{totalCoupons}</h3>
                </div>

                <div className="coupon-summary-card">
                    <span>Active Coupons</span>
                    <h3>{activeCoupons}</h3>
                </div>

                <div className="coupon-summary-card">
                    <span>Total Redemptions</span>
                    <h3>{totalRedemptions}</h3>
                </div>

                <div className="coupon-summary-card">
                    <span>Coupon Business</span>
                    <h3>₹{totalBusiness.toLocaleString("en-IN")}</h3>
                </div>

            </div>

            {/* CREATE FORM */}

            {showForm && (
                <div className="coupon-form-card">

                    <div className="coupon-form-header">
                        <h3>
                            {editingId ? "Edit Coupon" : "Create New Coupon"}
                        </h3>

                        <button type="button" onClick={resetForm}>
                            ✕
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="coupon-form-grid">

                            <div>
                                <label>Coupon Code *</label>
                                <input
                                    name="code"
                                    value={formData.code}
                                    onChange={handleChange}
                                    placeholder="e.g. KONFIZ20"
                                    required
                                    maxLength={30}
                                    style={{ textTransform: "uppercase" }}
                                />
                            </div>

                            <div>
                                <label>Coupon Name *</label>
                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Launch Offer"
                                    required
                                />
                            </div>

                            <div>
                                <label>Coupon Type *</label>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                >
                                    <option value="Launch">Launch</option>
                                    <option value="Influencer">Influencer</option>
                                    <option value="Location">Location</option>
                                    <option value="Customer Request">Customer Request</option>
                                    <option value="Festival">Festival</option>
                                    <option value="General">General Marketing</option>
                                </select>
                            </div>

                            <div>
                                <label>Discount Type *</label>
                                <select
                                    name="discountType"
                                    value={formData.discountType}
                                    onChange={handleChange}
                                >
                                    <option value="percentage">Percentage (%)</option>
                                    <option value="fixed">Fixed Amount (₹)</option>
                                </select>
                            </div>

                            <div>
                                <label>Discount Value *</label>
                                <input
                                    type="number"
                                    name="discountValue"
                                    value={formData.discountValue}
                                    onChange={handleChange}
                                    min="0.01"
                                    step="0.01"
                                    required
                                />
                            </div>

                            <div>
                                <label>Minimum Order Value (₹)</label>
                                <input
                                    type="number"
                                    name="minimumOrderValue"
                                    value={formData.minimumOrderValue}
                                    onChange={handleChange}
                                    min="0"
                                />
                            </div>

                            <div>
                                <label>Maximum Discount (₹)</label>
                                <input
                                    type="number"
                                    name="maximumDiscount"
                                    value={formData.maximumDiscount}
                                    onChange={handleChange}
                                    min="0"
                                    placeholder="Optional"
                                />
                            </div>

                            <div>
                                <label>Maximum Total Usage</label>
                                <input
                                    type="number"
                                    name="maximumUsage"
                                    value={formData.maximumUsage}
                                    onChange={handleChange}
                                    min="1"
                                    placeholder="Unlimited if blank"
                                />
                            </div>

                            <div>
                                <label>Usage Per Customer</label>
                                <input
                                    type="number"
                                    name="usagePerCustomer"
                                    value={formData.usagePerCustomer}
                                    onChange={handleChange}
                                    min="1"
                                />
                            </div>

                            <div>
                                <label>Start Date *</label>
                                <input
                                    type="date"
                                    name="startDate"
                                    value={formData.startDate}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div>
                                <label>Expiry Date *</label>
                                <input
                                    type="date"
                                    name="expiryDate"
                                    value={formData.expiryDate}
                                    onChange={handleChange}
                                    min={formData.startDate || undefined}
                                    required
                                />
                            </div>

                            <div>
                                <label>Influencer Name</label>
                                <input
                                    name="influencerName"
                                    value={formData.influencerName}
                                    onChange={handleChange}
                                    placeholder="Optional"
                                />
                            </div>

                            <div>
                                <label>Location / Area</label>
                                <input
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="Kolkata, Behala..."
                                />
                            </div>

                            <div>
                                <label>Customer Name</label>
                                <input
                                    name="customerName"
                                    value={formData.customerName}
                                    onChange={handleChange}
                                    placeholder="For personal coupons"
                                />
                            </div>

                            <div>
                                <label>Customer ID</label>
                                <input
                                    name="customerId"
                                    value={formData.customerId}
                                    onChange={handleChange}
                                    placeholder="Optional customer ID"
                                />
                            </div>

                            <div className="coupon-full-width">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Enter campaign details..."
                                    rows="3"
                                />
                            </div>

                            <div>
                                <label>Status</label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                            </div>

                        </div>

                        <div className="coupon-form-actions">
                            <button
                                type="button"
                                className="coupon-cancel-btn"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="coupon-save-btn"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Coupon"
                                        : "Create Coupon"
                                }
                            </button>
                        </div>

                    </form>
                </div>
            )}

            {/* FILTERS */}

            <div className="coupon-filter-card">

                <input
                    type="text"
                    placeholder="Search coupon, influencer, location, customer..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                <select
                    value={filterType}
                    onChange={e => setFilterType(e.target.value)}
                >
                    <option value="all">All Types</option>
                    <option value="Launch">Launch</option>
                    <option value="Influencer">Influencer</option>
                    <option value="Location">Location</option>
                    <option value="Customer Request">Customer Request</option>
                    <option value="Festival">Festival</option>
                    <option value="General">General</option>
                </select>

                <select
                    value={filterStatus}
                    onChange={e => setFilterStatus(e.target.value)}
                >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                </select>

                <button onClick={downloadCSV}>
                    Download CSV
                </button>

            </div>

            {/* COUPON TABLE */}

            <div className="coupon-table-card">

                <h3>All Coupon Codes</h3>

                {loading ? (
                    <p>Loading coupons...</p>
                ) : (
                    <div className="coupon-table-scroll">
                        <table>
                            <thead>
                                <tr>
                                    <th>Coupon Code</th>
                                    <th>Type</th>
                                    <th>Discount</th>
                                    <th>Influencer / Customer</th>
                                    <th>Location</th>
                                    <th>Used</th>
                                    <th>Business</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredCoupons.length > 0 ? (
                                    filteredCoupons.map(coupon => (
                                        <tr key={coupon._id}>
                                            <td>
                                                <strong>{coupon.code}</strong>
                                                <small>{coupon.name}</small>
                                            </td>

                                            <td>{coupon.type}</td>

                                            <td>
                                                {coupon.discountType === "percentage"
                                                    ? `${coupon.discountValue}%`
                                                    : `₹${coupon.discountValue}`}
                                            </td>

                                            <td>
                                                {coupon.influencerName ||
                                                    coupon.customerName || "-"}
                                            </td>

                                            <td>{coupon.location || "-"}</td>

                                            <td>{coupon.usedCount || 0}</td>

                                            <td>
                                                ₹{Number(
                                                    coupon.totalBusiness || 0
                                                ).toLocaleString("en-IN")}
                                            </td>

                                            <td>
                                                <span className={`coupon-status ${coupon.status}`}>
                                                    {coupon.status}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="coupon-actions">
                                                    <button onClick={() => handleEdit(coupon)}>
                                                        Edit
                                                    </button>

                                                    <button onClick={() => toggleStatus(coupon)}>
                                                        {coupon.status === "active"
                                                            ? "Deactivate"
                                                            : "Activate"}
                                                    </button>

                                                    <button
                                                        className="delete"
                                                        onClick={() => handleDelete(coupon._id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="9">
                                            No coupon codes found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

            </div>

        </div>
    );
}

export default Coupon;
