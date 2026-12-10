
import React, { useState, useEffect, useCallback } from "react";

import {
    Package,
    ShoppingBag,
    RefreshCw,
    CalendarDays,
    CreditCard,
    ChevronDown,
    ChevronUp,
    MapPin,
    Truck,
    ImageOff,
    Eye
} from "lucide-react";

import "../../../style/customer/customer-order.css";
import { API_URL } from "../../../config/api.js";

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [expandedOrder, setExpandedOrder] = useState(null);

    // =====================================
    // FETCH CUSTOMER ORDERS
    // =====================================

    const fetchOrders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const baseURL = API_URL.replace(/\/+$/, "");
            const ordersURL =
                `${baseURL.replace(/\/api$/, "")}/api/orders/my-orders`;

            const response = await fetch(ordersURL, {
                method: "GET",
                credentials: "include",
                cache: "no-store",
                headers: {
                    Accept: "application/json",
                    "Cache-Control": "no-cache"
                }
            });

            const responseText = await response.text();

            let data;

            try {
                data = JSON.parse(responseText);
            } catch {
                throw new Error(
                    `Invalid server response. HTTP ${response.status}.`
                );
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to fetch your orders."
                );
            }

            const fetchedOrders = Array.isArray(data)
                ? data
                : data.orders || data.data?.orders || [];

            if (!Array.isArray(fetchedOrders)) {
                throw new Error("Invalid orders data received from server.");
            }

            setOrders(fetchedOrders);

        } catch (err) {
            console.error("Fetch Orders Error:", err);
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // =====================================
    // ORDER HELPERS
    // =====================================

    const getOrderId = (order) => (
        order.orderNumber ||
        order.orderId ||
        order._id ||
        order.id ||
        "N/A"
    );

    const getOrderItems = (order) => (
        Array.isArray(order.items) ? order.items :
            Array.isArray(order.orderItems) ? order.orderItems :
                Array.isArray(order.products) ? order.products :
                    []
    );

    const getTotal = (order) => Number(
        order.pricing?.grandTotal ??
        order.grandTotal ??
        order.totalAmount ??
        order.total ??
        order.amount ??
        0
    );

    const getOrderDate = (order) => {
        const date = order.createdAt || order.orderDate || order.date;

        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const getStatus = (order) => (
        order.orderStatus || order.status || "Pending"
    );

    const getPaymentStatus = (order) => (
        order.payment?.status ||
        order.paymentStatus ||
        "Pending"
    );

    const getPaymentMethod = (order) => (
        order.payment?.method ||
        order.paymentMethod ||
        order.paymentMode ||
        "N/A"
    );

    // =====================================
    // PRODUCT HELPERS
    // =====================================

    const getProductName = (item) => (
        item.itemName ||
        item.productName ||
        item.name ||
        item.title ||
        item.product?.name ||
        item.product?.itemName ||
        "Product"
    );

    const getProductImage = (item) => {
        const image =
            item?.image ||
            item?.productId?.image ||
            item?.productId?.images?.[0] ||
            item?.imageUrl ||
            item?.productImage ||
            item?.thumbnail ||
            item?.img ||
            item?.images?.[0] ||
            item?.product?.image ||
            item?.product?.images?.[0] ||
            "";

        if (typeof image === "string") {
            return image;
        }

        if (image && typeof image === "object") {
            return image.url || image.secure_url || image.src || "";
        }

        return "";
    };
    const getProductQuantity = (item) => (
        Number(item.quantity || item.qty || 1)
    );

    const getUnitPrice = (item) => (
        Number(item.unitPrice ?? item.price ?? 0)
    );

    const getProductPrice = (item) => {
        const quantity = getProductQuantity(item);

        const basicAmount = Number(
            item.basicAmount ?? getUnitPrice(item) * quantity
        );

        const taxAmount = Number(item.taxAmount || 0);

        return Number(
            item.total ??
            item.totalPrice ??
            basicAmount + taxAmount
        );
    };

    const getProductSize = (item) => (
        item.size ||
        item.selectedSize ||
        item.weight ||
        item.variant ||
        ""
    );

    const getProductSKU = (item) => (
        item.sku || item.product?.sku || ""
    );

    const getAddOns = (item) => {
        if (!Array.isArray(item.addOns)) return [];

        return item.addOns
            .map((addon) => (
                typeof addon === "string"
                    ? addon
                    : addon.name || addon.title || ""
            ))
            .filter(Boolean);
    };

    // =====================================
    // ADDRESS HELPER
    // =====================================

    const getAddress = (order) => {
        const address = order.address || order.deliveryAddress;

        if (typeof address === "string") {
            return [
                address,
                order.city,
                order.state,
                order.pincode,
                order.country
            ].filter(Boolean).join(", ");
        }

        if (address && typeof address === "object") {
            return [
                address.fullName,
                address.address,
                address.addressLine,
                address.city || order.city,
                address.state || order.state,
                address.pincode || order.pincode,
                address.country || order.country
            ].filter(Boolean).join(", ");
        }

        return [
            order.city,
            order.state,
            order.pincode,
            order.country
        ].filter(Boolean).join(", ");
    };

    // =====================================
    // FORMATTING
    // =====================================

    const formatPrice = (amount) => (
        Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        })
    );

    const normalizeStatus = (status) => (
        String(status || "pending")
            .toLowerCase()
            .replace(/\s+/g, "-")
    );

    // =====================================
    // ORDER COUNTS
    // =====================================

    const totalOrders = orders.length;

    const deliveredOrders = orders.filter(
        order => normalizeStatus(getStatus(order)) === "delivered"
    ).length;

    const pendingOrders = orders.filter(
        order => [
            "pending",
            "placed",
            "confirmed",
            "processing",
            "shipped"
        ].includes(normalizeStatus(getStatus(order)))
    ).length;

    // =====================================
    // EXPAND ORDER DETAILS
    // =====================================

    const toggleOrder = (orderId) => {
        setExpandedOrder((current) =>
            current === orderId ? null : orderId
        );
    };

    // =====================================
    // LOADING
    // =====================================

    if (loading) {
        return (
            <div className="customer-orders-loading">
                <div className="orders-loader" />
                <p>Loading your orders...</p>
            </div>
        );
    }

    // =====================================
    // MAIN UI
    // =====================================

    return (
        <div className="customer-orders">

            {/* HEADER */}
            <div className="customer-orders-heading">
                <div>
                    <span className="orders-eyebrow">
                        YOUR PURCHASES
                    </span>

                    <h2>My Orders</h2>

                    <p>
                        Track and manage all your KONFiZ purchases.
                    </p>
                </div>

                <button
                    type="button"
                    className="orders-refresh-btn"
                    onClick={fetchOrders}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {/* ERROR */}
            {error && (
                <div className="orders-error">
                    <p>{error}</p>

                    <button type="button" onClick={fetchOrders}>
                        Try Again
                    </button>
                </div>
            )}

            {/* SUMMARY */}
            <div className="orders-summary">

                <div className="orders-summary-card">
                    <div className="orders-summary-icon pink">
                        <ShoppingBag size={21} />
                    </div>

                    <div>
                        <span>Total Orders</span>
                        <strong>{totalOrders}</strong>
                    </div>
                </div>

                <div className="orders-summary-card">
                    <div className="orders-summary-icon purple">
                        <Package size={21} />
                    </div>

                    <div>
                        <span>Delivered</span>
                        <strong>{deliveredOrders}</strong>
                    </div>
                </div>

                <div className="orders-summary-card">
                    <div className="orders-summary-icon blue">
                        <Truck size={21} />
                    </div>

                    <div>
                        <span>Active Orders</span>
                        <strong>{pendingOrders}</strong>
                    </div>
                </div>

            </div>

            {/* EMPTY STATE */}
            {!error && orders.length === 0 && (
                <div className="orders-empty">
                    <div className="orders-empty-icon">
                        <ShoppingBag size={38} />
                    </div>

                    <h3>No Orders Yet</h3>

                    <p>
                        You haven't placed any orders yet.
                        Your purchases will appear here.
                    </p>
                </div>
            )}

            {/* WOOCOMMERCE STYLE ORDER TABLE */}
            {orders.length > 0 && (
                <div className="orders-list">

                    <div className="orders-list-heading">
                        <h3>Order History</h3>
                        <span>{totalOrders} Orders</span>
                    </div>

                    <div className="orders-table-wrapper">
                        <table className="customer-orders-table">

                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Date</th>
                                    <th>Status</th>
                                    <th>Products</th>
                                    <th>Payment</th>
                                    <th>Total</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {orders.map((order, index) => {
                                    const orderId = getOrderId(order);
                                    const items = getOrderItems(order);
                                    const status = getStatus(order);
                                    const paymentStatus = getPaymentStatus(order);
                                    const paymentMethod = getPaymentMethod(order);
                                    const isExpanded = expandedOrder === orderId;

                                    return (
                                        <React.Fragment key={order._id || order.id || index}>

                                            {/* ORDER ROW */}
                                            <tr className="customer-orders-row">

                                                <td className="orders-number-cell">
                                                    <strong>
                                                        #{orderId}
                                                    </strong>
                                                </td>

                                                <td>
                                                    <div className="orders-date-cell">
                                                        <CalendarDays size={15} />
                                                        {getOrderDate(order)}
                                                    </div>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`order-status-badge ${normalizeStatus(status)}`}
                                                    >
                                                        {status}
                                                    </span>
                                                </td>

                                                {/* PRODUCT IMAGES AND NAMES */}
                                                <td className="orders-products-cell">
                                                    {items.length > 0 ? (
                                                        <div className="orders-product-list">

                                                            {items.slice(0, 3).map((item, itemIndex) => {
                                                                const image = getProductImage(item);

                                                                return (
                                                                    <div
                                                                        className="orders-product-preview"
                                                                        key={item._id || itemIndex}
                                                                    >
                                                                        <div className="orders-product-thumbnail">
                                                                            {image ? (
                                                                                <img
                                                                                    src={image}
                                                                                    alt={getProductName(item)}
                                                                                    loading="lazy"
                                                                                    onError={(e) => {
                                                                                        e.currentTarget.style.display = "none";
                                                                                        const fallback = e.currentTarget.nextElementSibling;
                                                                                        if (fallback) fallback.style.display = "flex";
                                                                                    }}
                                                                                />
                                                                            ) : null}

                                                                            <div
                                                                                className="orders-product-image-fallback"
                                                                                style={{
                                                                                    display: image ? "none" : "flex"
                                                                                }}
                                                                            >
                                                                                <ImageOff size={17} />
                                                                            </div>
                                                                        </div>

                                                                        <div className="orders-product-preview-info">
                                                                            <strong>
                                                                                {getProductName(item)}
                                                                            </strong>

                                                                            <span>
                                                                                Qty: {getProductQuantity(item)}
                                                                                {getProductSize(item)
                                                                                    ? ` · ${getProductSize(item)}`
                                                                                    : ""}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}

                                                            {items.length > 3 && (
                                                                <span className="orders-more-products">
                                                                    +{items.length - 3} more
                                                                </span>
                                                            )}

                                                        </div>
                                                    ) : (
                                                        <span className="orders-muted">
                                                            No product details
                                                        </span>
                                                    )}
                                                </td>

                                                {/* PAYMENT */}
                                                <td>
                                                    <div className="orders-payment-cell">
                                                        <span>{paymentMethod}</span>

                                                        <span
                                                            className={`payment-status-badge ${normalizeStatus(paymentStatus)}`}
                                                        >
                                                            {paymentStatus}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* TOTAL */}
                                                <td className="orders-total-cell">
                                                    <strong>
                                                        {formatPrice(getTotal(order))}
                                                    </strong>
                                                    <span>
                                                        {items.length} item(s)
                                                    </span>
                                                </td>

                                                {/* ACTION */}
                                                <td>
                                                    <button
                                                        type="button"
                                                        className="orders-view-btn"
                                                        onClick={() => toggleOrder(orderId)}
                                                    >
                                                        <Eye size={15} />

                                                        {isExpanded ? "Hide" : "View"}

                                                        {isExpanded
                                                            ? <ChevronUp size={15} />
                                                            : <ChevronDown size={15} />
                                                        }
                                                    </button>
                                                </td>

                                            </tr>

                                            {/* EXPANDED ORDER DETAILS */}
                                            {isExpanded && (
                                                <tr className="orders-expanded-row">
                                                    <td colSpan="7">

                                                        <div className="customer-order-details">

                                                            <h4>Order Details</h4>

                                                            {/* PRODUCT DETAILS TABLE */}
                                                            <div className="order-table-wrapper">
                                                                <table className="customer-order-detail-table">

                                                                    <thead>
                                                                        <tr>
                                                                            <th>Product</th>
                                                                            <th>SKU</th>
                                                                            <th>Quantity</th>
                                                                            <th>Unit Price</th>
                                                                            <th>GST</th>
                                                                            <th>Amount</th>
                                                                        </tr>
                                                                    </thead>

                                                                    <tbody>
                                                                        {items.map((item, itemIndex) => {
                                                                            const quantity = getProductQuantity(item);
                                                                            const unitPrice = getUnitPrice(item);

                                                                            const basicAmount = Number(
                                                                                item.basicAmount ??
                                                                                unitPrice * quantity
                                                                            );

                                                                            const taxAmount = Number(item.taxAmount || 0);

                                                                            return (
                                                                                <tr key={item._id || itemIndex}>

                                                                                    <td>
                                                                                        <div className="order-detail-product">
                                                                                            <div className="order-detail-product-image">
                                                                                                {getProductImage(item) ? (
                                                                                                    <img
                                                                                                        src={getProductImage(item)}
                                                                                                        alt={getProductName(item)}
                                                                                                    />
                                                                                                ) : (
                                                                                                    <ImageOff size={18} />
                                                                                                )}
                                                                                            </div>

                                                                                            <div>
                                                                                                <strong>
                                                                                                    {getProductName(item)}
                                                                                                </strong>

                                                                                                {getProductSize(item) && (
                                                                                                    <small>
                                                                                                        {getProductSize(item)}
                                                                                                    </small>
                                                                                                )}

                                                                                                {getAddOns(item).length > 0 && (
                                                                                                    <small>
                                                                                                        Add-ons: {getAddOns(item).join(", ")}
                                                                                                    </small>
                                                                                                )}
                                                                                            </div>
                                                                                        </div>
                                                                                    </td>

                                                                                    <td>
                                                                                        {getProductSKU(item) || "-"}
                                                                                    </td>

                                                                                    <td>{quantity}</td>

                                                                                    <td>
                                                                                        {formatPrice(unitPrice)}
                                                                                    </td>

                                                                                    <td>
                                                                                        {Number(item.gstRate || 0)}%
                                                                                        <small className="order-product-meta">
                                                                                            {formatPrice(taxAmount)}
                                                                                        </small>
                                                                                    </td>

                                                                                    <td>
                                                                                        <strong>
                                                                                            {formatPrice(
                                                                                                item.total ??
                                                                                                item.totalPrice ??
                                                                                                basicAmount + taxAmount
                                                                                            )}
                                                                                        </strong>
                                                                                    </td>

                                                                                </tr>
                                                                            );
                                                                        })}
                                                                    </tbody>

                                                                </table>
                                                            </div>

                                                            {/* BILLING SUMMARY */}
                                                            <div className="order-details-bottom">

                                                                <div className="order-extra-details">

                                                                    <div className="order-customer-details">
                                                                        <h4>Customer Details</h4>

                                                                        <p>
                                                                            <strong>Name:</strong>{" "}
                                                                            {order.customerName || "-"}
                                                                        </p>

                                                                        <p>
                                                                            <strong>Mobile:</strong>{" "}
                                                                            {order.phoneNumber || "-"}
                                                                        </p>

                                                                        <p>
                                                                            <strong>Email:</strong>{" "}
                                                                            {order.email || "-"}
                                                                        </p>

                                                                        {order.customerGSTIN && (
                                                                            <p>
                                                                                <strong>GSTIN:</strong>{" "}
                                                                                {order.customerGSTIN}
                                                                            </p>
                                                                        )}
                                                                    </div>

                                                                    <div className="order-delivery-address">
                                                                        <h4>
                                                                            <MapPin size={17} />
                                                                            Delivery Address
                                                                        </h4>

                                                                        <p>
                                                                            {getAddress(order) || "Address not available"}
                                                                        </p>
                                                                    </div>

                                                                    <div className="order-payment-details">
                                                                        <h4>
                                                                            <CreditCard size={17} />
                                                                            Payment Information
                                                                        </h4>

                                                                        <p>
                                                                            <strong>Method:</strong>{" "}
                                                                            {paymentMethod}
                                                                        </p>

                                                                        <p>
                                                                            <strong>Status:</strong>{" "}
                                                                            {paymentStatus}
                                                                        </p>

                                                                        {order.razorpayPaymentId && (
                                                                            <p>
                                                                                <strong>Payment ID:</strong>{" "}
                                                                                {order.razorpayPaymentId}
                                                                            </p>
                                                                        )}

                                                                        {order.invoiceNumber && (
                                                                            <p>
                                                                                <strong>Invoice:</strong>{" "}
                                                                                {order.invoiceNumber}
                                                                            </p>
                                                                        )}
                                                                    </div>

                                                                </div>

                                                                {/* ORDER BILLING */}
                                                                <div className="order-billing-summary">

                                                                    <div>
                                                                        <span>Basic Amount</span>
                                                                        <strong>
                                                                            {formatPrice(
                                                                                order.basicAmount ??
                                                                                order.subtotal ??
                                                                                0
                                                                            )}
                                                                        </strong>
                                                                    </div>

                                                                    <div>
                                                                        <span>Product Tax</span>
                                                                        <strong>
                                                                            {formatPrice(order.productTax || 0)}
                                                                        </strong>
                                                                    </div>

                                                                    <div>
                                                                        <span>Shipping</span>
                                                                        <strong>
                                                                            {formatPrice(order.shippingPrice || 0)}
                                                                        </strong>
                                                                    </div>

                                                                    {Number(order.shippingTax) > 0 && (
                                                                        <div>
                                                                            <span>Shipping Tax</span>
                                                                            <strong>
                                                                                {formatPrice(order.shippingTax)}
                                                                            </strong>
                                                                        </div>
                                                                    )}

                                                                    {Number(order.discount) > 0 && (
                                                                        <div>
                                                                            <span>
                                                                                Discount
                                                                                {order.couponCode
                                                                                    ? ` (${order.couponCode})`
                                                                                    : ""}
                                                                            </span>

                                                                            <strong>
                                                                                -{formatPrice(order.discount)}
                                                                            </strong>
                                                                        </div>
                                                                    )}

                                                                    <div className="order-detail-total">
                                                                        <span>Grand Total</span>
                                                                        <strong>
                                                                            {formatPrice(getTotal(order))}
                                                                        </strong>
                                                                    </div>

                                                                </div>

                                                            </div>

                                                        </div>

                                                    </td>
                                                </tr>
                                            )}

                                        </React.Fragment>
                                    );
                                })}
                            </tbody>

                        </table>
                    </div>

                </div>
            )}

        </div>
    );
};

export default Orders;
