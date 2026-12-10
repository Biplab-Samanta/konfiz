
import React, { useEffect, useMemo, useState } from "react";
import { API_URL } from "../../config/api.js";
import "../../style/admin_enquiry/franchise-admin.css";

const STATUSES = [
    "Pending",
    "Contacted",
    "Under Review",
    "Approved",
    "Rejected"
];

function FranchiseApplications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [selectedApplication, setSelectedApplication] = useState(null);

    // =============================================
    // FETCH APPLICATIONS FROM MONGODB
    // =============================================


    const fetchApplications = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API_URL}/franchise`, {
                method: "GET",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            // Handle invalid JSON responses
            let result;

            try {
                result = await response.json();
            } catch {
                throw new Error("Server returned an invalid response.");
            }

            // Handle HTTP errors
            if (!response.ok) {
                throw new Error(
                    result.message || `Request failed (${response.status})`
                );
            }

            // Support both API response formats
            const records = Array.isArray(result)
                ? result
                : result.applications;

            if (!Array.isArray(records)) {
                throw new Error("Invalid franchise applications data.");
            }

            setApplications(records);

        } catch (err) {
            console.error("Franchise fetching error:", err);
            setError(err.message || "Unable to load applications.");
            setApplications([]);

        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        fetchApplications();
    }, []);

    // =============================================
    // FILTER APPLICATIONS
    // =============================================

    const filteredApplications = useMemo(() => {
        const searchText = search.toLowerCase().trim();

        return applications.filter((application) => {
            const fullName =
                `${application.firstName || ""} ${application.lastName || ""}`;

            const matchesSearch =
                fullName.toLowerCase().includes(searchText) ||
                String(application.email || "").toLowerCase().includes(searchText) ||
                String(application.mobile || "").includes(searchText) ||
                String(application.proposedCity || "").toLowerCase().includes(searchText);

            const matchesStatus =
                statusFilter === "All" ||
                application.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [applications, search, statusFilter]);

    // =============================================
    // HELPERS
    // =============================================

    const formatDate = (date) => {
        if (!date) return "N/A";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "N/A";

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const getStatusClass = (status) =>
        String(status || "Pending")
            .toLowerCase()
            .replace(/\s+/g, "-");

    const fullName = (application) =>
        `${application.firstName || ""} ${application.lastName || ""}`.trim();


    // =============================================
    // EXPORT ALL FRANCHISE APPLICATIONS TO EXCEL
    // =============================================

    const downloadExcel = () => {
        if (!applications.length) {
            alert("No franchise applications available to download.");
            return;
        }

        const columns = [
            ["Application ID", "_id"],
            ["First Name", "firstName"],
            ["Last Name", "lastName"],
            ["Full Name", "fullName"],
            ["Email", "email"],
            ["Mobile", "mobile"],
            ["City", "city"],
            ["State", "state"],
            ["PIN Code", "pinCode"],
            ["Occupation", "occupation"],
            ["Business Experience", "businessExperience"],
            ["Business Details", "businessDetails"],
            ["Location Available", "locationAvailable"],
            ["Shop Area (sq. ft.)", "shopArea"],
            ["Proposed City", "proposedCity"],
            ["Address", "address"],
            ["Investment", "investment"],
            ["Expected Start Date", "startDate"],
            ["Consent", "consent"],
            ["Status", "status"],
            ["Admin Remarks", "adminRemarks"],
            ["Location Images Count", "locationImagesCount"],
            ["Location Image Data", "locationImages"],
            ["Application Created At", "createdAt"],
            ["Last Updated At", "updatedAt"]
        ];

        const escapeExcel = (value) => {
            let text = String(value ?? "");

            // Prevent Excel formula execution for text values
            if (/^[\s]*[=+\-@]/.test(text)) {
                text = "'" + text;
            }

            return text
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&#39;");
        };

        const formatExcelDate = (value) => {
            if (!value) return "";

            const date = new Date(value);

            if (Number.isNaN(date.getTime())) return "";

            return date.toLocaleString("en-IN");
        };

        const getValue = (application, key) => {
            switch (key) {
                case "fullName":
                    return fullName(application);

                case "shopArea":
                    return application.shopArea ?? "";

                case "consent":
                    return application.consent ? "Accepted" : "Not Accepted";

                case "locationImagesCount":
                    return Array.isArray(application.locationImages)
                        ? application.locationImages.length
                        : 0;

                case "locationImages":
                    return (application.locationImages || [])
                        .map((image, index) => {
                            // Excel cells have a 32,767-character limit.
                            // Large Base64 image contents cannot fit in one cell.
                            if (String(image).length > 30000) {
                                return `Image ${index + 1}: Base64 data stored in MongoDB (too large for an Excel cell)`;
                            }

                            return `Image ${index + 1}: ${image}`;
                        })
                        .join("\n");

                case "startDate":
                case "createdAt":
                case "updatedAt":
                    return formatExcelDate(application[key]);

                default:
                    return application[key] ?? "";
            }
        };

        const headerRow = columns
            .map(([label]) => `<th>${escapeExcel(label)}</th>`)
            .join("");

        const dataRows = applications.map(application => {
            const cells = columns.map(([, key]) => {
                const value = getValue(application, key);

                return `<td>${escapeExcel(value)}</td>`;
            }).join("");

            return `<tr>${cells}</tr>`;
        }).join("");

        const excelContent = `
        <html>
        <head>
            <meta charset="UTF-8">
            <style>
                table {
                    border-collapse: collapse;
                    font-family: Arial, sans-serif;
                }

                th {
                    background: #E85B35;
                    color: #FFFFFF;
                    font-weight: bold;
                    border: 1px solid #cccccc;
                    padding: 8px;
                }

                td {
                    border: 1px solid #cccccc;
                    padding: 7px;
                    vertical-align: top;
                    white-space: pre-wrap;
                }
            </style>
        </head>
        <body>
            <table>
                <thead>
                    <tr>${headerRow}</tr>
                </thead>
                <tbody>
                    ${dataRows}
                </tbody>
            </table>
        </body>
        </html>
    `;

        const blob = new Blob(
            ["\uFEFF", excelContent],
            {
                type: "application/vnd.ms-excel;charset=utf-8;"
            }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        const today = new Date().toISOString().slice(0, 10);

        link.href = url;
        link.download = `KONFiZ_Franchise_Applications_${today}.xls`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    // =============================================
    // SUMMARY COUNTS
    // =============================================

    const pendingCount = applications.filter(
        item => item.status === "Pending"
    ).length;

    const contactedCount = applications.filter(
        item => item.status === "Contacted"
    ).length;

    const approvedCount = applications.filter(
        item => item.status === "Approved"
    ).length;

    // =============================================
    // APPLICATION DETAILS
    // =============================================

    const renderDetails = (application) => {
        if (!application) return null;

        return (
            <div
                className="franchise-admin-modal-overlay"
                onClick={() => setSelectedApplication(null)}
            >
                <div
                    className="franchise-admin-modal"
                    onClick={(e) => e.stopPropagation()}
                >

                    <div className="franchise-admin-modal-header">
                        <div>
                            <h2>Franchise Application Details</h2>
                            <p>Complete applicant information.</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSelectedApplication(null)}
                        >
                            ×
                        </button>
                    </div>

                    <div className="franchise-admin-details">

                        <h3>Personal Information</h3>

                        <div className="franchise-detail-grid">
                            <div>
                                <small>Applicant Name</small>
                                <strong>{fullName(application) || "N/A"}</strong>
                            </div>

                            <div>
                                <small>Email Address</small>
                                <strong>{application.email || "N/A"}</strong>
                            </div>

                            <div>
                                <small>Mobile Number</small>
                                <strong>{application.mobile || "N/A"}</strong>
                            </div>

                            <div>
                                <small>City</small>
                                <strong>{application.city || "N/A"}</strong>
                            </div>

                            <div>
                                <small>State</small>
                                <strong>{application.state || "N/A"}</strong>
                            </div>

                            <div>
                                <small>PIN Code</small>
                                <strong>{application.pinCode || "N/A"}</strong>
                            </div>
                        </div>

                        <h3>Business Experience</h3>

                        <div className="franchise-detail-grid">
                            <div>
                                <small>Current Occupation</small>
                                <strong>{application.occupation || "N/A"}</strong>
                            </div>

                            <div>
                                <small>Previous Business Experience</small>
                                <strong>{application.businessExperience || "N/A"}</strong>
                            </div>

                            <div className="full">
                                <small>Business Details</small>
                                <strong>{application.businessDetails || "Not provided"}</strong>
                            </div>
                        </div>

                        <h3>Location Information</h3>

                        <div className="franchise-detail-grid">
                            <div>
                                <small>Location Available</small>
                                <strong>{application.locationAvailable || "N/A"}</strong>
                            </div>

                            <div>
                                <small>Shop Area</small>
                                <strong>
                                    {application.shopArea
                                        ? `${application.shopArea} sq. ft.`
                                        : "Not provided"}
                                </strong>
                            </div>

                            <div>
                                <small>Proposed City</small>
                                <strong>{application.proposedCity || "N/A"}</strong>
                            </div>

                            <div className="full">
                                <small>Proposed Address</small>
                                <strong>{application.address || "Not provided"}</strong>
                            </div>
                        </div>

                        <h3>Investment Information</h3>

                        <div className="franchise-detail-grid">
                            <div>
                                <small>Expected Investment</small>
                                <strong>{application.investment || "N/A"}</strong>
                            </div>

                            <div>
                                <small>Expected Starting Date</small>
                                <strong>{formatDate(application.startDate)}</strong>
                            </div>

                            <div>
                                <small>Application Date</small>
                                <strong>{formatDate(application.createdAt)}</strong>
                            </div>

                            <div>
                                <small>Consent</small>
                                <strong>
                                    {application.consent ? "Accepted" : "Not accepted"}
                                </strong>
                            </div>
                        </div>

                        {Array.isArray(application.locationImages) &&
                            application.locationImages.length > 0 && (
                                <>
                                    <h3>Location Photographs</h3>

                                    <div className="franchise-admin-images">
                                        {application.locationImages.map((image, index) => (
                                            <a
                                                href={image}
                                                target="_blank"
                                                rel="noreferrer"
                                                key={index}
                                            >
                                                <img
                                                    src={image}
                                                    alt={`Proposed location ${index + 1}`}
                                                />
                                            </a>
                                        ))}
                                    </div>
                                </>
                            )}

                        <h3>Application Status</h3>

                        <span className={`franchise-status ${getStatusClass(application.status)}`}>
                            {application.status || "Pending"}
                        </span>

                    </div>
                </div>
            </div>
        );
    };

    // =============================================
    // MAIN UI
    // =============================================

    return (
        <div className="manage-products franchise-admin">

            <div className="welcome-section">
                <div>
                    <h2>Franchise Applications</h2>
                    <p>
                        View franchise applications submitted through the KONFiZ website.
                    </p>
                </div>
                <div className="franchise-admin-header-actions">

                    <button
                        type="button"
                        className="franchise-export-btn"
                        onClick={downloadExcel}
                        disabled={loading || applications.length === 0}
                    >
                        ↓ Export Excel
                    </button>
                    <button
                        type="button"
                        className="primary-btn"
                        onClick={fetchApplications}
                        disabled={loading}
                    >
                        {loading ? "Refreshing..." : "↻ Refresh"}
                    </button>
                </div>


            </div>

            {/* SUMMARY */}

            <div className="franchise-admin-summary">

                <div className="franchise-admin-stat">
                    <span>Total Applications</span>
                    <h2>{applications.length}</h2>
                </div>

                <div className="franchise-admin-stat">
                    <span>Pending</span>
                    <h2>{pendingCount}</h2>
                </div>

                <div className="franchise-admin-stat">
                    <span>Contacted</span>
                    <h2>{contactedCount}</h2>
                </div>

                <div className="franchise-admin-stat">
                    <span>Approved</span>
                    <h2>{approvedCount}</h2>
                </div>

            </div>

            {/* APPLICATION TABLE */}

            <div className="dashboard-panel franchise-admin-panel">

                <div className="franchise-admin-toolbar">

                    <div>
                        <h3>All Applications</h3>
                        <p>Franchise enquiries received from customers.</p>
                    </div>

                    <div className="franchise-admin-filters">

                        <input
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search name, email, phone or city..."
                        />

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="All">All Statuses</option>

                            {STATUSES.map(status => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </select>

                    </div>
                </div>

                {loading ? (
                    <div className="empty-state">
                        <strong>Loading franchise applications...</strong>
                        <span>Fetching records from MongoDB.</span>
                    </div>

                ) : error ? (
                    <div className="empty-state">
                        <strong>Unable to load applications.</strong>
                        <span>{error}</span>

                        <button type="button" onClick={fetchApplications}>
                            Retry
                        </button>
                    </div>

                ) : filteredApplications.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">♙</div>
                        <strong>No franchise applications found.</strong>
                        <span>
                            Applications submitted through the website will appear here.
                        </span>
                    </div>

                ) : (
                    <div className="admin-table-wrapper">

                        <table className="admin-table franchise-admin-table">

                            <thead>
                                <tr>
                                    <th>Applicant</th>
                                    <th>Contact</th>
                                    <th>Proposed City</th>
                                    <th>Investment</th>
                                    <th>Application Date</th>
                                    {/* <th>Status</th> */}
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredApplications.map(application => (
                                    <tr key={application._id}>

                                        <td>
                                            <strong>
                                                {fullName(application) || "N/A"}
                                            </strong>
                                        </td>

                                        <td>
                                            <div>{application.mobile || "N/A"}</div>
                                            <small>{application.email || ""}</small>
                                        </td>

                                        <td>{application.proposedCity || "N/A"}</td>

                                        <td>{application.investment || "N/A"}</td>

                                        <td>{formatDate(application.createdAt)}</td>

                                        {/* <td>
                                            <span className={`franchise-status ${getStatusClass(application.status)}`}>
                                                {application.status || "Pending"}
                                            </span>
                                        </td> */}

                                        <td>
                                            <button
                                                type="button"
                                                className="franchise-view-btn"
                                                onClick={() => setSelectedApplication(application)}
                                            >
                                                View Details
                                            </button>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

                <div className="customer-table-footer">
                    Showing {filteredApplications.length} of {applications.length} applications
                </div>

            </div>

            {selectedApplication && renderDetails(selectedApplication)}

        </div>
    );
}

export default FranchiseApplications;
