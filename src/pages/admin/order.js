
import React, { useEffect, useMemo, useState } from "react";
import { Search, RefreshCw, FileText, AlertCircle } from "lucide-react";
import "../../style/admin_enquiry/manage-order.css";

const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const money = (value) =>
    `₹${Number(value || 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;

const getValue = (...values) =>
    values.find((value) => value !== undefined && value !== null && value !== "");

const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const getInvoiceUrl = (order) =>
    getValue(
        order.invoiceUrl,
        order.invoice?.url,
        order.invoice?.pdfUrl,
        order.invoice?.invoiceUrl,
        order.invoiceFile
    );

const getOrderRows = (order) => {
    const items = Array.isArray(order.items) ? order.items : [];

    if (items.length === 0) {
        return [{
            order,
            item: {},
            rowKey: `${order._id || order.id}-empty`,
        }];
    }

    return items.map((item, index) => ({
        order,
        item,
        rowKey: `${order._id || order.id}-${index}`,
    }));
};

const ManageOrders = () => {
    const [orders, setOrders] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchOrders = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API_URL}/orders`, {
                method: "GET",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load orders."
                );
            }

            const fetchedOrders = Array.isArray(data)
                ? data
                : data.orders || data.data || [];

            setOrders(fetchedOrders);
        } catch (err) {
            console.error("Manage Orders Error:", err);
            setError(err.message || "Something went wrong while loading orders.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const rows = useMemo(() => {
        return orders.flatMap(getOrderRows);
    }, [orders]);

    const filteredRows = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) return rows;

        return rows.filter(({ order, item }) => {
            const customer = order.customer || order.shippingAddress || {};
            const address = order.address || order.shippingAddress || {};

            const searchable = [
                order.orderId,
                order._id,
                order.id,
                customer.name,
                order.customerName,
                order.name,
                customer.mobile,
                customer.phone,
                order.phoneNumber,
                order.customerMobile,
                order.mobile,
                order.phone,
                item.itemName,
                item.name,
                item.productName,
                address.address,
                typeof order.address === "string" ? order.address : "",
                address.street,
                address.city,
                order.city,
                address.state,
                order.state,
                address.country,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            return searchable.includes(term);
        });
    }, [rows, search]);

    const getRowData = ({ order, item }) => {
        const customer = order.customer || {};
        const shippingAddress =
            order.shippingAddress ||
            order.deliveryAddress ||
            customer.address ||
            order.address ||
            {};

        const customerName = getValue(
            customer.name,
            order.customerName,
            order.name,
            order.user?.name,
            "-"
        );

        const mobile = getValue(
            order.phoneNumber,
            order.customerMobile,
            customer.mobile,
            customer.phone,
            order.mobile,
            order.phone,
            order.mobileNumber,
            order.user?.mobile,
            "-"
        );

        const itemName = getValue(
            item.itemName,
            item.productName,
            item.name,
            item.title,
            "Order item"
        );

        const quantity = Number(item.quantity || item.qty || 0);

        const basicAmount = Number(
            getValue(
                item.basicAmount,
                item.subtotal,
                item.unitPrice != null ? item.unitPrice * quantity : undefined,
                item.price != null ? item.price * quantity : undefined,
                0
            )
        );

        const gstRate = getValue(
            item.gstRate,
            item.gst,
            item.taxRate,
            item.gstPercentage,
            "-"
        );

        const itemTax = Number(
            getValue(
                item.taxAmount,
                item.tax,
                item.gstAmount,
                0
            )
        );

        const shipping = Number(
            getValue(order.shippingPrice, order.shipping, order.deliveryCharge, 0)
        );

        const shippingTax = Number(
            getValue(order.shippingTax, order.shippingTaxAmount, 0)
        );

        const discount = Number(
            getValue(order.discount, order.discountAmount, 0)
        );

        const total = Number(
            getValue(order.grandTotal, order.total, order.totalAmount, 0)
        );

        const addressText =
            typeof shippingAddress === "string"
                ? shippingAddress
                : [
                    shippingAddress.address,
                    shippingAddress.street,
                    shippingAddress.addressLine1,
                    shippingAddress.addressLine2,
                    shippingAddress.landmark,
                ]
                    .filter(Boolean)
                    .join(", ") || "-";

        const city = getValue(
            typeof shippingAddress === "object" ? shippingAddress.city : undefined,
            order.city,
            "-"
        );

        const state = getValue(
            typeof shippingAddress === "object" ? shippingAddress.state : undefined,
            order.state,
            "-"
        );

        const country = getValue(
            typeof shippingAddress === "object" ? shippingAddress.country : undefined,
            order.country,
            "-"
        );

        return {
            id: getValue(order.orderId, order._id, order.id, "-"),
            name: customerName,
            mobile,
            date: formatDate(order.createdAt || order.orderDate || order.date),
            itemName,
            gst: gstRate === "-" ? "-" : `${gstRate}%`,
            address: addressText,
            invoiceUrl: getInvoiceUrl(order),
            basicAmount,
            quantity,
            tax: itemTax,
            shipping,
            shippingTax,
            discount,
            total,
            city,
            state,
            country,
        };
    };


    const handleDownloadOrders = () => {
        if (!filteredRows.length) {
            alert("No orders available to download.");
            return;
        }

        const headers = [
            "Order ID",
            "Customer Name",
            "Mobile Number",
            "Email",
            "Date",
            "Product Name",
            "Quantity",
            "GST Rate",
            "Basic Amount",
            "Tax Amount",
            "Shipping",
            "Discount",
            "Total",
            "Address",
            "City",
            "State",
            "Pincode",
            "Payment Method",
            "Payment Status",
            "Order Status"
        ];

        const escapeCSV = (value) => {
            const text = String(value ?? "");
            return `"${text.replace(/"/g, '""')}"`;
        };

        const rows = filteredRows.map((row) => {
            const order = row.order || {};
            const item = row.item || {};

            const customer = order.customer || {};
            const shippingAddress =
                order.shippingAddress ||
                order.deliveryAddress ||
                order.address ||
                customer.address ||
                {};

            const addressText =
                typeof shippingAddress === "string"
                    ? shippingAddress
                    : [
                        shippingAddress.address,
                        shippingAddress.street,
                        shippingAddress.addressLine1,
                        shippingAddress.addressLine2,
                        shippingAddress.landmark
                    ].filter(Boolean).join(", ");

            return [
                order.orderId || order._id || order.id || "",
                order.customerName || customer.name || order.name || "",
                order.phoneNumber || customer.mobile || customer.phone || order.mobile || "",
                order.email || customer.email || "",
                order.createdAt || order.orderDate || "",
                item.itemName || item.name || item.productName || "",
                item.quantity || 0,
                item.gstRate || item.gst || "",
                item.basicAmount || item.unitPrice || "",
                item.taxAmount || item.tax || "",
                order.shippingCharge || order.shipping || 0,
                order.discount || 0,
                item.total || order.total || order.grandTotal || "",
                addressText,
                order.city || shippingAddress.city || "",
                order.state || shippingAddress.state || "",
                order.pincode || shippingAddress.pincode || "",
                order.paymentMethod || "",
                order.paymentStatus || "",
                order.orderStatus || ""
            ];
        });

        const csvContent = [
            headers.map(escapeCSV).join(","),
            ...rows.map(row => row.map(escapeCSV).join(","))
        ].join("\n");

        const blob = new Blob(
            ["\uFEFF" + csvContent],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `KONFiZ_Orders_${new Date().toISOString().slice(0, 10)}.csv`;

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    return (
        <div className="manage-orders-page">
            <div className="manage-orders-heading">
                <div>
                    <span className="manage-orders-eyebrow">ORDER MANAGEMENT</span>
                    <h2>Manage Orders</h2>
                    <p>View customer orders, product details, GST and invoices.</p>
                </div>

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
                    Download Orders
                </button>
            </div>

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

            <div className="orders-toolbar">
                <div className="orders-search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search order ID, customer, mobile, item or city..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="orders-message">
                    Loading orders from MongoDB...
                </div>
            ) : error ? (
                <div className="orders-error">
                    <AlertCircle size={20} />
                    <div>
                        <strong>Could not load orders</strong>
                        <p>{error}</p>
                        <button type="button" onClick={fetchOrders}>
                            Try Again
                        </button>
                    </div>
                </div>
            ) : (
                <div className="orders-table-wrapper">
                    <table className="manage-orders-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Mobile No.</th>
                                <th>Date</th>
                                <th>Item Name</th>
                                <th>GST</th>
                                <th>Address</th>
                                <th>Invoice</th>
                                <th>Basic Amount</th>
                                <th>Quantity</th>
                                <th>Tax</th>
                                <th>Shipping</th>
                                <th>Shipping Tax</th>
                                <th>Discount</th>
                                <th>Total</th>
                                <th>City</th>
                                <th>State</th>
                                <th>Country</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredRows.length === 0 ? (
                                <tr>
                                    <td colSpan="18" className="orders-empty">
                                        {search
                                            ? "No matching orders found."
                                            : "No orders found."}
                                    </td>
                                </tr>
                            ) : (
                                filteredRows.map((row) => {
                                    const data = getRowData(row);

                                    return (
                                        <tr key={row.rowKey}>
                                            <td className="order-id-cell">
                                                {String(data.id).slice(-12)}
                                            </td>
                                            <td>{data.name}</td>
                                            <td>{data.mobile}</td>
                                            <td>{data.date}</td>
                                            <td className="order-item-cell">
                                                {data.itemName}
                                            </td>
                                            <td>{data.gst}</td>
                                            <td className="order-address-cell">
                                                {data.address}
                                            </td>
                                            <td>
                                                {data.invoiceUrl ? (
                                                    <a
                                                        href={data.invoiceUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="order-invoice-link"
                                                    >
                                                        <FileText size={15} />
                                                        View
                                                    </a>
                                                ) : (
                                                    <span className="invoice-not-ready">
                                                        Not generated
                                                    </span>
                                                )}
                                            </td>
                                            <td>{money(data.basicAmount)}</td>
                                            <td>{data.quantity}</td>
                                            <td>{money(data.tax)}</td>
                                            <td>{money(data.shipping)}</td>
                                            <td>{money(data.shippingTax)}</td>
                                            <td>{money(data.discount)}</td>
                                            <td className="order-total-cell">
                                                {money(data.total)}
                                            </td>
                                            <td>{data.city}</td>
                                            <td>{data.state}</td>
                                            <td>{data.country}</td>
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
