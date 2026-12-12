
import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
    Search, RefreshCw, FileText, AlertCircle, Settings2,
    ChevronUp, ChevronDown, Share2, Copy, X, RotateCcw
} from "lucide-react";

import "../../style/admin_enquiry/manage-order.css";
import { ORDER_API } from "../../config/api.js";

// =============================================
// API CONFIGURATION
// =============================================

const normalizeOrdersUrl = (url) => {
    const base = String(url || "").trim().replace(/\/+$/, "");

    if (!base) {
        throw new Error("ORDER_API is not configured.");
    }

    if (/\/api\/orders$/i.test(base)) {
        return base;
    }

    return `${base.replace(/\/api$/i, "")}/api/orders`;
};

const ORDERS_URL = normalizeOrdersUrl(ORDER_API);

// =============================================
// COMMON HELPERS
// =============================================

const money = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;

const getValue = (...values) =>
    values.find(value =>
        value !== undefined &&
        value !== null &&
        value !== ""
    );

const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "-"
        : date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
};

// =============================================
// ORDER ROWS
// =============================================

const getOrderRows = (order) => {
    const items = [
        order.items,
        order.orderItems,
        order.products
    ].find(Array.isArray) || [];

    return items.length
        ? items.map((item, index) => ({
            order,
            item,
            rowKey: `${order._id || order.id}-${index}`
        }))
        : [{
            order,
            item: {},
            rowKey: `${order._id || order.id}-empty`
        }];
};

// =============================================
// SHARING HELPERS
// =============================================

const PRIVATE_SHARE_COLUMNS = [
    "mobile",
    "email",
    "address",
    "pincode",
    "invoiceUrl"
];

const encodeShareData = (data) => {
    const bytes = new TextEncoder().encode(JSON.stringify(data));
    let binary = "";

    bytes.forEach(byte => {
        binary += String.fromCharCode(byte);
    });

    return btoa(binary)
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
};

const decodeShareData = (encoded) => {
    try {
        const base64 = encoded
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const padded = base64.padEnd(
            Math.ceil(base64.length / 4) * 4,
            "="
        );

        const binary = atob(padded);

        const bytes = Uint8Array.from(
            binary,
            char => char.charCodeAt(0)
        );

        return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
        return null;
    }
};

const createSlug = () =>
    `konfiz-orders-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// =============================================
// TABLE COLUMNS
// =============================================

const ALL_COLUMNS = [
    { key: "id", label: "Order ID" },
    { key: "name", label: "Customer Name" },
    { key: "mobile", label: "Mobile No." },
    { key: "email", label: "Email" },
    { key: "date", label: "Date" },
    { key: "itemName", label: "Item Name" },
    { key: "gst", label: "GST" },
    { key: "address", label: "Address" },
    { key: "invoiceUrl", label: "Invoice" },
    { key: "basicAmount", label: "Basic Amount" },
    { key: "quantity", label: "Quantity" },
    { key: "tax", label: "Tax" },
    { key: "shipping", label: "Shipping" },
    { key: "shippingTax", label: "Shipping Tax" },
    { key: "discount", label: "Discount" },
    { key: "total", label: "Total" },
    { key: "city", label: "City" },
    { key: "state", label: "State" },
    { key: "country", label: "Country" },
    { key: "pincode", label: "Pincode" },
    { key: "paymentMethod", label: "Payment Method" },
    { key: "paymentStatus", label: "Payment Status" },
    { key: "orderStatus", label: "Order Status" }
];

const DEFAULT_COLUMNS = [
    "id",
    "name",
    "mobile",
    "date",
    "itemName",
    "gst",
    "address",
    "invoiceUrl",
    "basicAmount",
    "quantity",
    "tax",
    "shipping",
    "shippingTax",
    "discount",
    "total",
    "city",
    "state",
    "country"
];

const MONEY_COLUMNS = [
    "basicAmount",
    "tax",
    "shipping",
    "shippingTax",
    "discount",
    "total"
];

// =============================================
// MAIN COMPONENT
// =============================================

const ManageOrders = () => {
    const [orders, setOrders] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [visibleColumns, setVisibleColumns] =
        useState(DEFAULT_COLUMNS);

    const [showColumnSettings, setShowColumnSettings] =
        useState(false);

    const [shareLink, setShareLink] = useState("");
    const [shareMessage, setShareMessage] = useState("");

    const [openingInvoiceId, setOpeningInvoiceId] =
        useState(null);

    const [filters, setFilters] = useState({
        dateFrom: "",
        dateTo: "",
        paymentStatus: "",
        orderStatus: "",
        city: "",
        state: ""
    });

    // =============================================
    // SHARED ROUTE DETECTION
    // =============================================

    const pathParts = window.location.pathname
        .split("/")
        .filter(Boolean);

    const isSharedRoute =
        pathParts[0] === "shared-orders" &&
        Boolean(pathParts[1]);

    const sharedEncoded = new URLSearchParams(
        window.location.hash.replace(/^#/, "")
    ).get("data");

    const sharedData = useMemo(
        () => sharedEncoded
            ? decodeShareData(sharedEncoded)
            : null,
        [sharedEncoded]
    );

    // =============================================
    // FETCH ORDERS
    // =============================================

    const fetchOrders = useCallback(async () => {
        if (isSharedRoute) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await fetch(ORDERS_URL, {
                method: "GET",
                credentials: "include",
                cache: "no-store",
                headers: {
                    Accept: "application/json"
                }
            });

            const responseText = await response.text();

            let data;

            try {
                data = JSON.parse(responseText);
            } catch {
                throw new Error(
                    `Invalid server response. HTTP ${response.status}`
                );
            }

            if (!response.ok || data.success === false) {
                throw new Error(
                    data.message || "Unable to load orders."
                );
            }

            const result = Array.isArray(data)
                ? data
                : data.orders ||
                data.data?.orders ||
                (Array.isArray(data.data) ? data.data : []);

            if (!Array.isArray(result)) {
                throw new Error("Invalid orders data received.");
            }

            setOrders(result);

        } catch (err) {
            console.error("Manage Orders:", err);

            setError(
                err.message || "Unable to load orders."
            );

        } finally {
            setLoading(false);
        }
    }, [isSharedRoute]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // =============================================
    // AUTOMATIC ORDER REFRESH
    // =============================================

    useEffect(() => {
        if (isSharedRoute) return;

        const interval = setInterval(() => {
            fetchOrders();
        }, 15000);

        return () => clearInterval(interval);
    }, [fetchOrders, isSharedRoute]);

    // =============================================
    // PREPARE ORDER ROWS
    // =============================================

    const rows = useMemo(
        () => orders.flatMap(getOrderRows),
        [orders]
    );

    // =============================================
    // ROW DATA
    // =============================================

    const getRowData = ({ order, item }) => {
        const customer = order.customer || {};

        const address =
            order.shippingAddress ||
            order.deliveryAddress ||
            customer.address ||
            order.address ||
            {};

        const quantity = Number(
            item.quantity || item.qty || 0
        );

        const basicAmount = Number(getValue(
            item.basicAmount,
            item.subtotal,
            item.unitPrice != null
                ? item.unitPrice * quantity
                : undefined,
            item.price != null
                ? item.price * quantity
                : undefined,
            0
        ));

        const addressText = typeof address === "string"
            ? address
            : [
                address.address,
                address.street,
                address.addressLine,
                address.addressLine1,
                address.addressLine2,
                address.landmark
            ].filter(Boolean).join(", ") || "-";

        const gstRate = getValue(
            item.gstRate,
            item.gst,
            item.taxRate,
            item.gstPercentage,
            "-"
        );

        return {
            id: getValue(
                order.orderId,
                order.orderNumber,
                order._id,
                order.id,
                "-"
            ),

            name: getValue(
                customer.name,
                order.customerName,
                order.name,
                order.user?.name,
                "-"
            ),

            mobile: getValue(
                order.phoneNumber,
                order.customerMobile,
                customer.mobile,
                customer.phone,
                order.mobile,
                order.phone,
                order.mobileNumber,
                order.user?.mobile,
                "-"
            ),

            email: getValue(
                order.email,
                customer.email,
                order.user?.email,
                "-"
            ),

            date: formatDate(
                order.createdAt ||
                order.orderDate ||
                order.date
            ),

            rawDate:
                order.createdAt ||
                order.orderDate ||
                order.date,

            itemName: getValue(
                item.itemName,
                item.productName,
                item.name,
                item.title,
                "Order item"
            ),

            gst: gstRate === "-"
                ? "-"
                : `${gstRate}%`,

            address: addressText,

            // MongoDB invoice information.
            // This field is only used for displaying invoice status.
            invoiceUrl: order.invoiceStatus || "pending",

            basicAmount,

            quantity,

            tax: Number(getValue(
                item.taxAmount,
                item.tax,
                item.gstAmount,
                0
            )),

            shipping: Number(getValue(
                order.shippingPrice,
                order.shippingCharge,
                order.shipping,
                order.deliveryCharge,
                0
            )),

            shippingTax: Number(getValue(
                order.shippingTax,
                order.shippingTaxAmount,
                0
            )),

            discount: Number(getValue(
                order.discount,
                order.discountAmount,
                0
            )),

            total: Number(getValue(
                order.pricing?.grandTotal,
                order.grandTotal,
                order.total,
                order.totalAmount,
                order.amount,
                0
            )),

            city: getValue(
                address.city,
                order.city,
                "-"
            ),

            state: getValue(
                address.state,
                order.state,
                "-"
            ),

            country: getValue(
                address.country,
                order.country,
                "-"
            ),

            pincode: getValue(
                address.pincode,
                address.postalCode,
                order.pincode,
                "-"
            ),

            paymentMethod: getValue(
                order.payment?.method,
                order.paymentMethod,
                "-"
            ),

            paymentStatus: getValue(
                order.payment?.status,
                order.paymentStatus,
                "-"
            ),

            orderStatus: getValue(
                order.orderStatus,
                order.status,
                "-"
            )
        };
    };

    // =============================================
    // VIEW MONGODB INVOICE PDF
    // =============================================

    const handleViewInvoice = async (order) => {
        if (!order?._id) {
            alert("Order ID is missing.");
            return;
        }

        if (
            order.invoiceStatus !== "generated" ||
            !order.invoiceFileId
        ) {
            alert("Invoice is not available yet.");
            return;
        }

        if (openingInvoiceId) {
            return;
        }

        // Open the tab immediately to avoid popup blockers.
        const invoiceWindow = window.open(
            "about:blank",
            "_blank"
        );

        if (!invoiceWindow) {
            alert("Please allow popups to view the invoice.");
            return;
        }

        try {
            setOpeningInvoiceId(order._id);

            invoiceWindow.document.title = "Loading Invoice...";

            const response = await fetch(
                `${ORDERS_URL}/${encodeURIComponent(order._id)}/invoice`,
                {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store",
                    headers: {
                        Accept: "application/pdf"
                    }
                }
            );

            if (!response.ok) {
                let message = "Unable to retrieve invoice.";

                try {
                    const data = await response.json();
                    message = data.message || message;
                } catch {
                    // Response may not be JSON.
                }

                throw new Error(message);
            }

            const blob = await response.blob();

            if (!blob.size) {
                throw new Error("Invoice PDF is empty.");
            }

            const pdfUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");

            link.href = pdfUrl;

            link.download =
                order.invoiceFileName ||
                `invoice-${order.orderId}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            invoiceWindow.close();

            window.URL.revokeObjectURL(pdfUrl);

            // Keep the object URL available while the PDF is open.
            // It will be released later to avoid premature revocation.
            window.setTimeout(() => {
                window.URL.revokeObjectURL(pdfUrl);
            }, 5 * 60 * 1000);

        } catch (err) {
            console.error("View invoice error:", err);

            invoiceWindow.close();

            alert(
                err.message || "Unable to open invoice."
            );

        } finally {
            setOpeningInvoiceId(null);
        }
    };

    // =============================================
    // FILTER ORDERS
    // =============================================

    const filteredRows = useMemo(() => {
        const term = search.trim().toLowerCase();

        return rows.filter(row => {
            const data = getRowData(row);

            const searchable = Object.values(data)
                .filter(value =>
                    value !== undefined &&
                    value !== null
                )
                .join(" ")
                .toLowerCase();

            if (term && !searchable.includes(term)) {
                return false;
            }

            if (filters.dateFrom || filters.dateTo) {
                const date = new Date(data.rawDate);

                if (Number.isNaN(date.getTime())) {
                    return false;
                }

                const dateOnly = [
                    date.getFullYear(),
                    String(date.getMonth() + 1).padStart(2, "0"),
                    String(date.getDate()).padStart(2, "0")
                ].join("-");

                if (
                    filters.dateFrom &&
                    dateOnly < filters.dateFrom
                ) {
                    return false;
                }

                if (
                    filters.dateTo &&
                    dateOnly > filters.dateTo
                ) {
                    return false;
                }
            }

            if (
                filters.paymentStatus &&
                String(data.paymentStatus).toLowerCase() !==
                filters.paymentStatus.toLowerCase()
            ) {
                return false;
            }

            if (
                filters.orderStatus &&
                String(data.orderStatus).toLowerCase() !==
                filters.orderStatus.toLowerCase()
            ) {
                return false;
            }

            if (
                filters.city &&
                !String(data.city).toLowerCase().includes(
                    filters.city.toLowerCase()
                )
            ) {
                return false;
            }

            if (
                filters.state &&
                !String(data.state).toLowerCase().includes(
                    filters.state.toLowerCase()
                )
            ) {
                return false;
            }

            return true;
        });
    }, [rows, search, filters]);

    // =============================================
    // UNIQUE FILTER VALUES
    // =============================================

    const uniqueValues = (key) => [
        ...new Set(
            rows
                .map(row =>
                    String(getRowData(row)[key] || "").trim()
                )
                .filter(value =>
                    value && value !== "-"
                )
        )
    ].sort();

    const paymentStatuses = uniqueValues("paymentStatus");
    const orderStatuses = uniqueValues("orderStatus");

    // =============================================
    // COLUMN SETTINGS
    // =============================================

    const toggleColumn = (key) => {
        setVisibleColumns(current => {
            if (current.includes(key)) {
                return current.length > 1
                    ? current.filter(column => column !== key)
                    : current;
            }

            return [...current, key];
        });
    };

    const moveColumn = (index, direction) => {
        setVisibleColumns(current => {
            const next = [...current];
            const target = index + direction;

            if (
                target < 0 ||
                target >= next.length
            ) {
                return current;
            }

            [next[index], next[target]] = [
                next[target],
                next[index]
            ];

            return next;
        });
    };

    // =============================================
    // GENERATE SHARE LINK
    // =============================================

    const generateShareLink = () => {
        const columns = visibleColumns.filter(
            key => !PRIVATE_SHARE_COLUMNS.includes(key)
        );

        if (!columns.length) {
            setShareMessage(
                "Select at least one shareable column."
            );
            return;
        }

        if (!filteredRows.length) {
            setShareMessage(
                "No matching orders available to share."
            );
            return;
        }

        try {
            const shareData = {
                version: 1,
                title: "KONFiZ Shared Orders",
                columns,

                rows: filteredRows.map(row => {
                    const data = getRowData(row);

                    return Object.fromEntries(
                        columns.map(key => [
                            key,
                            data[key] ?? ""
                        ])
                    );
                }),

                createdAt: new Date().toISOString()
            };

            const encoded = encodeShareData(shareData);
            const slug = createSlug();

            const url =
                `${window.location.origin}/shared-orders/${slug}#data=${encoded}`;

            if (url.length > 100000) {
                setShareMessage(
                    "Too much data. Apply more filters and try again."
                );
                return;
            }

            setShareLink(url);

            setShareMessage(
                `${filteredRows.length} rows included. Read-only snapshot created.`
            );

        } catch (err) {
            console.error("Share link error:", err);

            setShareMessage(
                "Unable to generate the share link."
            );
        }
    };

    // =============================================
    // COPY SHARE LINK
    // =============================================

    const copyShareLink = async () => {
        try {
            await navigator.clipboard.writeText(shareLink);

            setShareMessage("Link copied successfully.");

        } catch {
            setShareMessage(
                "Could not copy. Please copy the link manually."
            );
        }
    };

    // =============================================
    // DOWNLOAD CSV
    // =============================================

    const handleDownloadOrders = () => {
        if (!filteredRows.length) {
            alert("No orders available to download.");
            return;
        }

        const escapeCSV = value =>
            `"${String(value ?? "").replace(/"/g, '""')}"`;

        const headers = visibleColumns.map(key =>
            ALL_COLUMNS.find(column =>
                column.key === key
            )?.label || key
        );

        const csvRows = filteredRows.map(row => {
            const data = getRowData(row);

            return visibleColumns.map(key =>
                MONEY_COLUMNS.includes(key)
                    ? Number(data[key] || 0).toFixed(2)
                    : data[key] ?? ""
            );
        });

        const csv = [
            headers.map(escapeCSV).join(","),
            ...csvRows.map(row =>
                row.map(escapeCSV).join(",")
            )
        ].join("\n");

        const blob = new Blob(
            ["\uFEFF" + csv],
            {
                type: "text/csv;charset=utf-8;"
            }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download =
            `KONFiZ_Orders_${new Date().toISOString().slice(0, 10)}.csv`;

        document.body.appendChild(link);

        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    };

    // =============================================
    // SHARED LINKS
    // =============================================

    if (isSharedRoute) {
        const validColumns = Array.isArray(sharedData?.columns)
            ? sharedData.columns.filter(key =>
                ALL_COLUMNS.some(column =>
                    column.key === key
                ) &&
                !PRIVATE_SHARE_COLUMNS.includes(key)
            )
            : [];

        const validRows = Array.isArray(sharedData?.rows)
            ? sharedData.rows.filter(row =>
                row &&
                typeof row === "object" &&
                !Array.isArray(row)
            )
            : [];

        if (
            !sharedData ||
            !validColumns.length ||
            !Array.isArray(sharedData.rows)
        ) {
            return (
                <div className="manage-orders-page">
                    <div className="manage-orders-heading">
                        <div>
                            <h2>Shared table unavailable</h2>
                            <p>
                                This link is invalid or its data could not be read.
                            </p>
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="manage-orders-page">

                <div className="manage-orders-heading">
                    <div>
                        <span className="manage-orders-eyebrow">
                            SHARED TABLE
                        </span>

                        <h2>KONFiZ Orders</h2>

                        <p>
                            Read-only order information shared with you.
                        </p>

                        <small>
                            Snapshot created: {
                                sharedData.createdAt
                                    ? new Date(
                                        sharedData.createdAt
                                    ).toLocaleString("en-IN")
                                    : "-"
                            }
                        </small>
                    </div>
                </div>

                <div className="orders-summary">

                    <div className="orders-summary-card">
                        <span>Shared Rows</span>
                        <strong>{validRows.length}</strong>
                    </div>

                    <div className="orders-summary-card">
                        <span>Visible Columns</span>
                        <strong>{validColumns.length}</strong>
                    </div>

                </div>

                <div className="orders-table-wrapper">
                    <table className="manage-orders-table">

                        <thead>
                            <tr>
                                {validColumns.map(key => (
                                    <th key={key}>
                                        {
                                            ALL_COLUMNS.find(
                                                column =>
                                                    column.key === key
                                            )?.label
                                        }
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {validRows.map((row, index) => (
                                <tr key={index}>
                                    {validColumns.map(key => (
                                        <td key={key}>
                                            {
                                                MONEY_COLUMNS.includes(key)
                                                    ? money(row[key])
                                                    : row[key] ?? "-"
                                            }
                                        </td>
                                    ))}
                                </tr>
                            ))}

                            {!validRows.length && (
                                <tr>
                                    <td
                                        colSpan={validColumns.length}
                                        className="orders-empty"
                                    >
                                        No shared orders found.
                                    </td>
                                </tr>
                            )}
                        </tbody>

                    </table>
                </div>

                <p style={{
                    marginTop: 15,
                    color: "#777",
                    fontSize: 13
                }}>
                    This is a read-only snapshot and does not update automatically.
                </p>

            </div>
        );
    }

    // =============================================
    // MAIN ADMIN ORDERS PAGE
    // =============================================

    return (
        <div className="manage-orders-page">

            {/* PAGE HEADING */}

            <div className="manage-orders-heading">

                <div>
                    <span className="manage-orders-eyebrow">
                        ORDER MANAGEMENT
                    </span>

                    <h2>Manage Orders</h2>

                    <p>
                        Filter, arrange and view your order data.
                    </p>
                </div>

                <div className="button-area">

                    <button
                        type="button"
                        className="orders-refresh-btn"
                        onClick={fetchOrders}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        type="button"
                        className="download-orders-btn"
                        onClick={handleDownloadOrders}
                    >
                        <FileText size={18} />
                        Download Table
                    </button>

                    <button
                        type="button"
                        className="download-orders-btn"
                        onClick={generateShareLink}
                    >
                        <Share2 size={17} />
                        Share Table
                    </button>

                </div>

            </div>

            {/* SUMMARY */}

            <div className="orders-summary">

                <div className="orders-summary-card">
                    <span>Total Orders</span>
                    <strong>{orders.length}</strong>
                </div>

                <div className="orders-summary-card">
                    <span>Total Items</span>
                    <strong>{rows.length}</strong>
                </div>

                <div className="orders-summary-card">
                    <span>Showing Rows</span>
                    <strong>{filteredRows.length}</strong>
                </div>

            </div>

            {/* SEARCH AND COLUMN SETTINGS */}

            <div className="orders-toolbar">

                <div className="orders-search-box">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search order ID, customer, mobile, item or city..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <button
                    type="button"
                    className="orders-refresh-btn"
                    onClick={() =>
                        setShowColumnSettings(value => !value)
                    }
                >
                    <Settings2 size={17} />
                    Arrange Columns
                </button>

            </div>

            {/* FILTERS */}

            <div className="orders-toolbar">

                <input
                    type="date"
                    aria-label="From date"
                    value={filters.dateFrom}
                    onChange={e =>
                        setFilters({
                            ...filters,
                            dateFrom: e.target.value
                        })
                    }
                />

                <input
                    type="date"
                    aria-label="To date"
                    value={filters.dateTo}
                    onChange={e =>
                        setFilters({
                            ...filters,
                            dateTo: e.target.value
                        })
                    }
                />

                <select
                    value={filters.paymentStatus}
                    onChange={e =>
                        setFilters({
                            ...filters,
                            paymentStatus: e.target.value
                        })
                    }
                >
                    <option value="">All Payment Status</option>

                    {paymentStatuses.map(value => (
                        <option key={value} value={value}>
                            {value}
                        </option>
                    ))}
                </select>

                <select
                    value={filters.orderStatus}
                    onChange={e =>
                        setFilters({
                            ...filters,
                            orderStatus: e.target.value
                        })
                    }
                >
                    <option value="">All Order Status</option>

                    {orderStatuses.map(value => (
                        <option key={value} value={value}>
                            {value}
                        </option>
                    ))}
                </select>

                <input
                    type="text"
                    placeholder="Filter city"
                    value={filters.city}
                    onChange={e =>
                        setFilters({
                            ...filters,
                            city: e.target.value
                        })
                    }
                />

                <input
                    type="text"
                    placeholder="Filter state"
                    value={filters.state}
                    onChange={e =>
                        setFilters({
                            ...filters,
                            state: e.target.value
                        })
                    }
                />

                <button
                    type="button"
                    className="orders-refresh-btn"
                    onClick={() => {
                        setSearch("");

                        setFilters({
                            dateFrom: "",
                            dateTo: "",
                            paymentStatus: "",
                            orderStatus: "",
                            city: "",
                            state: ""
                        });
                    }}
                >
                    <RotateCcw size={15} />
                    Clear Filters
                </button>

            </div>

            {/* COLUMN SETTINGS */}

            {showColumnSettings && (
                <div className="orders-column-settings">

                    <div className="orders-column-settings-heading">

                        <div>
                            <h3>Arrange Table Columns</h3>
                            <p>
                                Select columns and change their order.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setShowColumnSettings(false)
                            }
                        >
                            <X size={18} />
                        </button>

                    </div>

                    <div className="orders-column-list">

                        {ALL_COLUMNS.map(column => {
                            const index = visibleColumns.indexOf(
                                column.key
                            );

                            const active = index !== -1;

                            return (
                                <div
                                    className="orders-column-option"
                                    key={column.key}
                                >

                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={active}
                                            onChange={() =>
                                                toggleColumn(column.key)
                                            }
                                        />

                                        {column.label}
                                    </label>

                                    {active && (
                                        <div className="orders-column-move">

                                            <button
                                                type="button"
                                                disabled={index === 0}
                                                onClick={() =>
                                                    moveColumn(index, -1)
                                                }
                                                title="Move left"
                                            >
                                                <ChevronUp size={16} />
                                            </button>

                                            <button
                                                type="button"
                                                disabled={
                                                    index ===
                                                    visibleColumns.length - 1
                                                }
                                                onClick={() =>
                                                    moveColumn(index, 1)
                                                }
                                                title="Move right"
                                            >
                                                <ChevronDown size={16} />
                                            </button>

                                        </div>
                                    )}

                                </div>
                            );
                        })}

                    </div>

                    <button
                        type="button"
                        className="orders-refresh-btn"
                        onClick={() =>
                            setVisibleColumns(DEFAULT_COLUMNS)
                        }
                    >
                        <RotateCcw size={15} />
                        Reset Columns
                    </button>

                </div>
            )}

            {/* SHARE PANEL */}

            {shareLink && (
                <div className="orders-share-panel">

                    <div>
                        <strong>Shareable table link</strong>
                        <p>{shareMessage}</p>
                    </div>

                    <input
                        type="text"
                        readOnly
                        value={shareLink}
                    />

                    <button
                        type="button"
                        onClick={copyShareLink}
                    >
                        <Copy size={16} />
                        Copy Link
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setShareLink("");
                            setShareMessage("");
                        }}
                    >
                        <X size={16} />
                    </button>

                </div>
            )}

            {/* ORDERS TABLE */}

            {loading ? (

                <div className="orders-message">
                    Loading orders...
                </div>

            ) : error ? (

                <div className="orders-error">

                    <AlertCircle size={20} />

                    <div>
                        <strong>Could not load orders</strong>

                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={fetchOrders}
                        >
                            Try Again
                        </button>
                    </div>

                </div>

            ) : (

                <div className="orders-table-wrapper">

                    <table className="manage-orders-table">

                        <thead>
                            <tr>
                                {visibleColumns.map(key => (
                                    <th key={key}>
                                        {
                                            ALL_COLUMNS.find(
                                                column =>
                                                    column.key === key
                                            )?.label
                                        }
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>

                            {!filteredRows.length ? (

                                <tr>
                                    <td
                                        colSpan={visibleColumns.length}
                                        className="orders-empty"
                                    >
                                        No matching orders found.
                                    </td>
                                </tr>

                            ) : (

                                filteredRows.map(row => {
                                    const data = getRowData(row);

                                    return (
                                        <tr key={row.rowKey}>

                                            {visibleColumns.map(key => (

                                                <td
                                                    key={key}
                                                    className={
                                                        key === "id"
                                                            ? "order-id-cell"
                                                            : key === "itemName"
                                                                ? "order-item-cell"
                                                                : key === "address"
                                                                    ? "order-address-cell"
                                                                    : key === "total"
                                                                        ? "order-total-cell"
                                                                        : ""
                                                    }
                                                >

                                                    {/* MONGODB INVOICE */}

                                                    {key === "invoiceUrl" ? (

                                                        row.order.invoiceStatus === "generated" &&
                                                            row.order.invoiceFileId ? (

                                                            <button
                                                                type="button"
                                                                className="order-invoice-link"
                                                                onClick={() => handleViewInvoice(row.order)}
                                                                disabled={openingInvoiceId === row.order._id}
                                                                title="View or download invoice PDF"
                                                            >
                                                                <FileText size={15} />

                                                                {openingInvoiceId === row.order._id
                                                                    ? "Opening..."
                                                                    : "Download Invoice"}
                                                            </button>

                                                        ) : row.order.invoiceStatus === "failed" ? (

                                                            <span className="invoice-not-ready">
                                                                Generation Failed
                                                            </span>

                                                        ) : (

                                                            <span className="invoice-not-ready">
                                                                Pending
                                                            </span>

                                                        )

                                                    ) : MONEY_COLUMNS.includes(key) ? (

                                                        money(data[key])

                                                    ) : key === "id" ? (

                                                      String(data[key] ?? "-")

                                                    ) : (

                                                        data[key] ?? "-"

                                                    )}

                                                </td>

                                            ))}

                                        </tr>
                                    );
                                })

                            )}

                        </tbody>

                    </table>

                </div>

            )}

        </div>
    );
};

export default ManageOrders;
