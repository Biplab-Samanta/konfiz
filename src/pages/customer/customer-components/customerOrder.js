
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
    ImageOff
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
            const ordersURL = `${baseURL.replace(/\/api$/, "")}/api/orders/my-orders`;

            console.log("Fetching customer orders:", ordersURL);

            const response = await fetch(ordersURL, {
                method: "GET",
                credentials: "include",
                cache: "no-store",
                headers: {
                    Accept: "application/json",
                    "Content-Type": "application/json",
                    "Cache-Control": "no-cache"
                }
            });

            const responseText = await response.text();

            let data;

            try {
                data = JSON.parse(responseText);
            } catch (parseError) {
                console.error("Orders API returned non-JSON response:", {
                    url: response.url,
                    status: response.status,
                    response: responseText.slice(0, 500)
                });

                throw new Error(
                    `Invalid server response. HTTP ${response.status}. The orders API returned HTML instead of JSON.`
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

    const getTotal = (order) => (
        Number(
            order.pricing?.grandTotal ??
            order.grandTotal ??
            order.totalAmount ??
            order.total ??
            order.amount ??
            0
        )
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
            item?.img ||
            item?.imageUrl ||
            item?.productImage ||
            item?.thumbnail ||
            item?.product?.image ||
            item?.product?.img ||
            item?.product?.imageUrl ||
            item?.product?.thumbnail ||
            item?.images?.[0] ||
            item?.product?.images?.[0] ||
            "";

        if (typeof image === "string") {
            return image;
        }

        if (image && typeof image === "object") {
            return (
                image.url ||
                image.secure_url ||
                image.src ||
                ""
            );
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

        return item.addOns.map((addon) => (
            typeof addon === "string"
                ? addon
                : addon.name || addon.title || ""
        )).filter(Boolean);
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
    // PRICE FORMAT
    // =====================================

    const formatPrice = (amount) => {
        return Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        });
    };

    const normalizeStatus = (status) => (
        String(status || "pending")
            .toLowerCase()
            .replace(/\s+/g, "-")
    );

    // =====================================
    // COUNTS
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
    // TOGGLE DETAILS
    // =====================================

    const toggleOrder = (orderId) => {
        setExpandedOrder(current =>
            current === orderId ? null : orderId
        );
    };

    // =====================================
    // LOADING
    // =====================================

    if (loading) {
        return (
            <div className="customer-orders-loading">
                <div className="orders-loader"></div>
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

                    <button
                        type="button"
                        onClick={fetchOrders}
                    >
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

            {/* ORDER LIST */}
            {orders.length > 0 && (
                <div className="orders-list">

                    <div className="orders-list-heading">
                        <h3>Order History</h3>
                        <span>{totalOrders} Orders</span>
                    </div>

                    {orders.map((order, index) => {
                        const orderId = getOrderId(order);
                        const items = getOrderItems(order);
                        const status = getStatus(order);
                        const paymentStatus = getPaymentStatus(order);
                        const paymentMethod = getPaymentMethod(order);
                        const isExpanded = expandedOrder === orderId;

                        return (
                            <div
                                className="customer-order-card"
                                key={order._id || order.id || index}
                            >

                                {/* ORDER HEADER */}
                                <div className="customer-order-top">
                                    <div className="customer-order-info">
                                        <span>ORDER ID</span>

                                        <strong>
                                            #{orderId}
                                        </strong>

                                        <small>
                                            <CalendarDays size={14} />
                                            {getOrderDate(order)}
                                        </small>
                                    </div>

                                    <span
                                        className={`order-status-badge ${normalizeStatus(status)}`}
                                    >
                                        {status}
                                    </span>
                                </div>

                                {/* PRODUCT ITEMS */}
                                <div className="customer-order-items">
                                    {items.length > 0 ? (
                                        items.map((item, itemIndex) => {
                                            const image = getProductImage(item);
                                            const addons = getAddOns(item);

                                            return (
                                                <div
                                                    className="customer-order-item"
                                                    key={item._id || itemIndex}
                                                >

                                                    {/* PRODUCT IMAGE */}
                                                    <div className="customer-order-item-image">
                                                        {image ? (
                                                            <img
                                                                src={image}
                                                                alt={getProductName(item)}
                                                                loading="lazy"
                                                                onError={(e) => {
                                                                    e.currentTarget.style.display = "none";

                                                                    if (e.currentTarget.nextSibling) {
                                                                        e.currentTarget.nextSibling.style.display = "flex";
                                                                    }
                                                                }}
                                                            />
                                                        ) : null}

                                                        <div
                                                            className="customer-order-image-fallback"
                                                            style={{
                                                                display: image ? "none" : "flex"
                                                            }}
                                                        >
                                                            <ImageOff size={25} />
                                                        </div>
                                                    </div>

                                                    {/* PRODUCT INFORMATION */}
                                                    <div className="customer-order-item-info">
                                                        <h4>
                                                            {getProductName(item)}
                                                        </h4>

                                                        {getProductSize(item) && (
                                                            <span>
                                                                Size: {getProductSize(item)}
                                                            </span>
                                                        )}

                                                        {getProductSKU(item) && (
                                                            <span>
                                                                SKU: {getProductSKU(item)}
                                                            </span>
                                                        )}

                                                        {addons.length > 0 && (
                                                            <span>
                                                                Add-ons: {addons.join(", ")}
                                                            </span>
                                                        )}

                                                        <span>
                                                            Qty: {getProductQuantity(item)}
                                                        </span>
                                                    </div>

                                                    {/* PRODUCT PRICE */}
                                                    <div className="customer-order-item-price">
                                                        <strong>
                                                            {formatPrice(getProductPrice(item))}
                                                        </strong>

                                                        <small>
                                                            {formatPrice(getUnitPrice(item))} / item
                                                        </small>
                                                    </div>

                                                </div>
                                            );
                                        })
                                    ) : (
                                        <p>No product details available.</p>
                                    )}
                                </div>

                                {/* ORDER FOOTER */}
                                <div className="customer-order-footer">
                                    <div className="customer-order-payment">
                                        <div>
                                            <CreditCard size={16} />
                                            <span>{paymentMethod}</span>
                                        </div>

                                        <span
                                            className={`payment-status-badge ${normalizeStatus(paymentStatus)}`}
                                        >
                                            {paymentStatus}
                                        </span>
                                    </div>

                                    <div className="customer-order-amount">
                                        <span>ORDER TOTAL</span>

                                        <strong>
                                            {formatPrice(getTotal(order))}
                                        </strong>
                                    </div>
                                </div>

                                {/* VIEW DETAILS */}
                                <button
                                    type="button"
                                    className="order-details-toggle"
                                    onClick={() => toggleOrder(orderId)}
                                >
                                    {isExpanded
                                        ? "Hide Order Details"
                                        : "View Order Details"
                                    }

                                    {isExpanded
                                        ? <ChevronUp size={18} />
                                        : <ChevronDown size={18} />
                                    }
                                </button>

                                {/* EXPANDED DETAILS */}
                                {isExpanded && (
                                    <div className="customer-order-details">

                                        <h4>Order Summary</h4>

                                        {/* PRODUCT TABLE */}
                                        <div className="order-table-wrapper">
                                            <table className="customer-order-table">
                                                <thead>
                                                    <tr>
                                                        <th>Product</th>
                                                        <th>Qty</th>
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
                                                                    <strong>
                                                                        {getProductName(item)}
                                                                    </strong>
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

                                        {/* BILLING */}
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
                                                            : ""
                                                        }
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

                                        {/* CUSTOMER DETAILS */}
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

                                        {/* DELIVERY ADDRESS */}
                                        <div className="order-delivery-address">
                                            <h4>
                                                <MapPin size={17} />
                                                Delivery Address
                                            </h4>

                                            <p>
                                                {getAddress(order) || "Address not available"}
                                            </p>
                                        </div>

                                        {/* PAYMENT INFORMATION */}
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
                                                <strong>Payment Status:</strong>{" "}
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
                                )}

                            </div>
                        );
                    })}

                </div>
            )}

        </div>
    );
};

export default Orders;
