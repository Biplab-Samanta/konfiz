
import React, { useState, useEffect, useMemo } from "react";
import "../../style/admin_enquiry/enquiry.css";

import { reachout_API } from "../../config/api.js";

const API_URL = reachout_API;

function ReachOut() {
    const [enquiries, setEnquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    // Fetch enquiries
    const fetchEnquiries = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(API_URL);
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to load enquiries");
            }

            const records = Array.isArray(result)
                ? result
                : result.data || result.enquiries || [];

            setEnquiries(records);
        } catch (err) {
            console.error(err);
            setError(err.message || "Unable to load enquiries");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEnquiries();
    }, []);

    // Format date
    const formatDate = (date) => {
        if (!date) return "-";

        const parsed = new Date(date);

        if (isNaN(parsed.getTime())) return "-";

        return parsed.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    // Filter enquiries
    const filteredEnquiries = useMemo(() => {
        return enquiries.filter((item) => {
            const searchValue = search.toLowerCase().trim();

            const matchesSearch =
                !searchValue ||
                [
                    item.name,
                    item.email,
                    item.phone,
                    item.subject,
                    item.message,
                    item.status
                ].some((value) =>
                    String(value || "").toLowerCase().includes(searchValue)
                );

            const date = item.createdAt
                ? new Date(item.createdAt)
                : null;

            let matchesDate = true;

            if (startDate) {
                const start = new Date(startDate + "T00:00:00");
                matchesDate =
                    matchesDate && date && date >= start;
            }

            if (endDate) {
                const end = new Date(endDate + "T23:59:59.999");
                matchesDate =
                    matchesDate && date && date <= end;
            }

            return matchesSearch && matchesDate;
        });
    }, [enquiries, search, startDate, endDate]);

    // CSV cell escaping
    const escapeCSV = (value) => {
        const text = String(value ?? "").replace(/"/g, '""');
        return `"${text}"`;
    };

    // Custom CSV download - no third-party package
    const downloadCSV = () => {
        if (!filteredEnquiries.length) {
            alert("No enquiry records available to download.");
            return;
        }

        const headers = [
            "Sl. No.",
            "Customer Name",
            "Email",
            "Phone",
            "Subject",
            "Message",
            "Status",
            "Submitted Date"
        ];

        const rows = filteredEnquiries.map((item, index) => [
            index + 1,
            item.name,
            item.email,
            item.phone,
            item.subject,
            item.message,
            item.status || "New",
            formatDate(item.createdAt)
        ]);

        const csvContent = [
            headers.map(escapeCSV).join(","),
            ...rows.map(row => row.map(escapeCSV).join(","))
        ].join("\r\n");

        // BOM helps Excel display UTF-8 text correctly
        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download =
            `KONFiZ_Enquiries_${startDate || "All"}_to_${endDate || "All"}.csv`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    // Reset filters
    const resetFilters = () => {
        setSearch("");
        setStartDate("");
        setEndDate("");
    };

    return (
        <div className="reachout-admin">

            <div className="reachout-header">
                <div>
                    <h2>Customer Enquiries</h2>
                    <p>View and manage customer enquiries.</p>
                </div>

                <button
                    className="reachout-refresh-btn"
                    onClick={fetchEnquiries}
                    disabled={loading}
                >
                    Refresh
                </button>
            </div>

            {/* Summary */}
            <div className="reachout-summary">
                <div className="reachout-summary-card">
                    <h3>{enquiries.length}</h3>
                    <p>Total Enquiries</p>
                </div>

                <div className="reachout-summary-card">
                    <h3>{filteredEnquiries.length}</h3>
                    <p>Filtered Records</p>
                </div>
            </div>

            {/* Filters */}
            <div className="reachout-filters">

                <div className="reachout-filter-group">
                    <label>Search</label>
                    <input
                        type="text"
                        placeholder="Search customer..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="reachout-filter-group">
                    <label>From Date</label>
                    <input
                        type="date"
                        value={startDate}
                        max={endDate || undefined}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>

                <div className="reachout-filter-group">
                    <label>To Date</label>
                    <input
                        type="date"
                        value={endDate}
                        min={startDate || undefined}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>

                <button
                    className="reachout-reset-btn"
                    onClick={resetFilters}
                >
                    Reset
                </button>

                <button
                    className="reachout-download-btn"
                    onClick={downloadCSV}
                    disabled={filteredEnquiries.length === 0}
                >
                    ↓ Download Data
                </button>

            </div>

            {/* Table */}
            <div className="reachout-table-container">

                {loading ? (
                    <p className="reachout-message">Loading enquiries...</p>
                ) : error ? (
                    <div className="reachout-error">
                        {error}
                        <button onClick={fetchEnquiries}>Retry</button>
                    </div>
                ) : (
                    <table className="reachout-table">
                        <thead>
                            <tr>
                                <th>Sl. No.</th>
                                <th>Customer Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Subject</th>
                                <th>Message</th>
                                <th>Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredEnquiries.length > 0 ? (
                                filteredEnquiries.map((item, index) => (
                                    <tr key={item._id || index}>
                                        <td>{index + 1}</td>
                                        <td>{item.name}</td>
                                        <td>{item.email}</td>
                                        <td>{item.phone || "-"}</td>
                                        <td>{item.subject || "-"}</td>
                                        <td className="reachout-message-cell">
                                            {item.message || "-"}
                                        </td>
                                        <td>{formatDate(item.createdAt)}</td>
                                        <td>
                                            <span className={`reachout-status ${(item.status || "New").toLowerCase()}`}>
                                                {item.status || "New"}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" className="reachout-empty">
                                        No enquiries found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}

            </div>

            <div className="reachout-footer">
                Showing {filteredEnquiries.length} of {enquiries.length} records
            </div>

        </div>
    );
}

export default ReachOut;
