
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/navber";
import { useCart } from "../context/cartcontext";
import { useAuth } from "../context/authContext";
import Footer from "../components/footer";

import "../style/checkout.css";

// =============================================
// API CONFIGURATION
// =============================================

const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const RAZORPAY_KEY_ID =
    process.env.REACT_APP_RAZORPAY_KEY_ID;

// =============================================
// LOAD RAZORPAY CHECKOUT SCRIPT
// =============================================

const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        if (window.Razorpay) {
            resolve(true);
            return;
        }

        const existingScript = document.querySelector(
            'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
        );

        if (existingScript) {
            existingScript.addEventListener("load", () => resolve(true));
            existingScript.addEventListener("error", () => resolve(false));
            return;
        }

        const script = document.createElement("script");

        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;

        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);

        document.body.appendChild(script);
    });
};

// =============================================
// CHECKOUT COMPONENT
// =============================================

function Checkout() {

    const navigate = useNavigate();

    const { user } = useAuth();

    const {
        cart = [],
        clearCart,
        subTotal = 0,
        cgst = 0,
        sgst = 0,
        igst = 0,
        grandTotal = 0,
        taxType = "intra"
    } = useCart();

    // =============================================
    // CUSTOMER ID
    // =============================================

    const customerId =
        user?.customerId ||
        user?.id ||
        user?._id ||
        user?.userId;

    // =============================================
    // STATES
    // =============================================

    const [paymentMethod, setPaymentMethod] = useState("cod");

    const [orderPlaced, setOrderPlaced] = useState(false);

    const [orderId, setOrderId] = useState("");

    const [confirmedOrder, setConfirmedOrder] = useState(null);

    const [loading, setLoading] = useState(false);

    const [otpSent, setOtpSent] = useState(false);

    const [otp, setOtp] = useState("");

    const [otpVerified, setOtpVerified] = useState(false);

    const [demoOtp, setDemoOtp] = useState("");

    const [otpMessage, setOtpMessage] = useState("");

    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        name: user?.name || "",
        email: user?.email || "",
        mobile: user?.mobile || "",
        address: user?.address || "",
        city: user?.city || "",
        state: user?.state || "",
        pincode: user?.pincode || user?.pin || ""
    });

    // =============================================
    // UPDATE CUSTOMER DETAILS WHEN USER LOADS
    // =============================================

    useEffect(() => {

        if (!user) return;

        setFormData((prev) => ({
            ...prev,
            name: prev.name || user.name || "",
            email: prev.email || user.email || "",
            mobile: prev.mobile || user.mobile || "",
            address: prev.address || user.address || "",
            city: prev.city || user.city || "",
            state: prev.state || user.state || "",
            pincode: prev.pincode || user.pincode || user.pin || ""
        }));

    }, [user]);

    // =============================================
    // AUTO REDIRECT AFTER ORDER
    // =============================================

    useEffect(() => {

        if (!orderPlaced) return;

        const timer = setTimeout(() => {
            navigate("/products");
        }, 15000);

        return () => clearTimeout(timer);

    }, [orderPlaced, navigate]);

    // =============================================
    // PRICE HELPERS
    // =============================================

    const formatPrice = (price) => {
        return `₹${Number(price || 0).toFixed(2)}`;
    };

    const getQuantity = (item) => {
        return Math.max(
            1,
            Number(item.quantity || item.qty || 1)
        );
    };

    const getPrice = (item) => {
        return Number(
            item.price ??
            item.finalPrice ??
            item.unitPrice ??
            0
        );
    };

    const getItemName = (item) => {
        return (
            item.name ||
            item.productName ||
            item.itemName ||
            item.product?.name ||
            item.product?.itemName ||
            "Ice Cream"
        );
    };

    // =============================================
    // GET PRODUCT IMAGE
    // =============================================

    const getItemImage = (item) => {

        if (!item) return "";

        const image =
            item.image ||
            item.imageUrl ||
            item.productImage ||
            item.thumbnail ||
            item.img ||
            item.images?.[0] ||
            item.product?.image ||
            item.product?.imageUrl ||
            item.product?.productImage ||
            item.product?.images?.[0] ||
            "";

        // Keep the original image URL unchanged.
        return typeof image === "string" ? image : "";
    };

    const getItemSize = (item) => {
        return (
            item.selectedSize ||
            item.size ||
            item.weight ||
            "Regular"
        );
    };

    const subtotal =
        Number(subTotal) ||
        cart.reduce((sum, item) => {
            return sum + getPrice(item) * getQuantity(item);
        }, 0);

    const cgstAmount = Number(cgst) || 0;
    const sgstAmount = Number(sgst) || 0;
    const igstAmount = Number(igst) || 0;

    const tax =
        taxType === "inter"
            ? igstAmount
            : cgstAmount + sgstAmount;

    const total =
        Number(grandTotal) > 0
            ? Number(grandTotal)
            : subtotal + tax;

    const totalItems = cart.reduce((sum, item) => {
        return sum + getQuantity(item);
    }, 0);

    // =============================================
    // FORM INPUT CHANGE
    // =============================================

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setError("");

        if (name === "mobile") {

            setOtpSent(false);
            setOtpVerified(false);
            setOtp("");
            setDemoOtp("");
            setOtpMessage("");

        }
    };

    // =============================================
    // VALIDATE DELIVERY DETAILS
    // =============================================

    const validateDeliveryDetails = () => {

        if (!formData.name.trim()) {
            setError("Please enter your full name.");
            return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            setError("Please enter a valid email address.");
            return false;
        }

        if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
            setError("Enter a valid 10-digit Indian mobile number.");
            return false;
        }

        if (
            !formData.address.trim() ||
            formData.address.trim().length < 10
        ) {
            setError("Please enter your complete delivery address.");
            return false;
        }

        if (!formData.city.trim()) {
            setError("Please enter your city.");
            return false;
        }

        if (!formData.state.trim()) {
            setError("Please enter your state.");
            return false;
        }

        if (!/^\d{6}$/.test(formData.pincode)) {
            setError("Please enter a valid 6-digit PIN code.");
            return false;
        }

        return true;
    };

    // =============================================
    // SEND DEMO OTP
    // =============================================

    const handleSendOTP = () => {

        setError("");
        setOtpMessage("");

        if (!validateDeliveryDetails()) {
            return;
        }

        if (!cart.length) {
            setError("Your cart is empty.");
            return;
        }

        // DEMO ONLY - NO REAL SMS IS SENT

        setDemoOtp("123456");

        setOtp("");
        setOtpSent(true);
        setOtpVerified(false);

        setOtpMessage(
            "Demo OTP: 123456. No real SMS has been sent."
        );
    };

    // =============================================
    // VERIFY OTP
    // =============================================

    const handleVerifyOTP = () => {

        if (!otpSent) {
            setOtpMessage("Please request an OTP first.");
            return;
        }

        if (otp.length !== 6) {
            setOtpMessage("Please enter the complete 6-digit OTP.");
            return;
        }

        if (otp === demoOtp) {

            setOtpVerified(true);

            setOtpMessage(
                "Mobile number verified successfully!"
            );

            setError("");

        } else {

            setOtpVerified(false);

            setOtpMessage(
                "Incorrect OTP. Please try again."
            );

        }
    };

    // =============================================
    // RESEND OTP
    // =============================================

    const handleResendOTP = () => {

        setOtp("");
        setDemoOtp("123456");
        setOtpVerified(false);
        setOtpSent(true);

        setOtpMessage(
            "New demo OTP: 123456. No SMS has been sent."
        );
    };

    // =============================================
    // CREATE MONGODB ORDER ITEMS
    // =============================================

    const createOrderItems = () => {

        return cart.map((item) => {

            const quantity = getQuantity(item);

            const unitPrice = getPrice(item);

            const basicAmount = unitPrice * quantity;

            // Allocate cart tax proportionally to each item.
            const itemTax =
                subtotal > 0
                    ? (basicAmount / subtotal) * tax
                    : 0;

            const itemTotal = basicAmount + itemTax;

            return {

                productId: item.productId || item._id || undefined,

                itemName: getItemName(item),

                // SAVE PRODUCT IMAGE WITH ORDER
                image: getItemImage(item),

                sku: item.sku || "",

                quantity,

                unitPrice,

                basicAmount,

                gstRate:
                    basicAmount > 0
                        ? (itemTax / basicAmount) * 100
                        : 0,

                taxAmount: itemTax,

                total: itemTotal,

                selectedSize: getItemSize(item),

                addOns: item.addOns || []

            };

        });
    };

    // =============================================
    // CREATE ORDER SNAPSHOT
    // =============================================

    const createOrderData = (
        generatedOrderId,
        paymentDetails = {}
    ) => {

        const normalizedPaymentMethod =
            paymentMethod === "cod" ? "cod" : "razorpay";

        return {

            orderId: generatedOrderId,

            customerId,

            customerName: formData.name.trim(),

            customerEmail: formData.email.trim(),

            customerMobile: formData.mobile.trim(),

            email: formData.email.trim(),

            phoneNumber: formData.mobile.trim(),

            customer: {
                ...formData
            },

            address: formData.address.trim(),

            city: formData.city.trim(),

            state: formData.state.trim(),

            country: "India",

            pincode: formData.pincode.trim(),

            customerGSTIN: user?.gstin || "",

            items: createOrderItems(),

            basicAmount: subtotal,

            subtotal,

            productTax: tax,

            tax,

            cgst: taxType === "intra" ? cgstAmount : 0,

            sgst: taxType === "intra" ? sgstAmount : 0,

            igst: taxType === "inter" ? igstAmount : 0,

            shippingPrice: 0,

            shippingTax: 0,

            discount: 0,

            couponCode: "",

            total,

            grandTotal: total,

            totalAmount: total,

            paymentMethod: normalizedPaymentMethod,

            paymentStatus:
                normalizedPaymentMethod === "cod"
                    ? "pending"
                    : "paid",

            razorpayOrderId:
                paymentDetails.razorpayOrderId || "",

            razorpayPaymentId:
                paymentDetails.razorpayPaymentId || "",

            orderStatus: "placed",

            mobileVerified: true,

            orderDate: new Date().toISOString()

        };
    };

    // =============================================
    // SAVE ORDER IN MONGODB
    // =============================================

    const saveOrderToMongo = async (
        order,
        razorpaySignature = ""
    ) => {

        const response = await fetch(`${API_URL}/orders`, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify({

                ...order,

                paymentMethod: order.paymentMethod,

                basicAmount: order.basicAmount,

                productTax: order.productTax,

                total: order.total,

                razorpaySignature

            })

        });

        let data;

        try {
            data = await response.json();
        } catch (parseError) {
            throw new Error(
                "The server returned an invalid response while saving your order."
            );
        }

        console.log("ORDER API STATUS:", response.status);
        console.log("ORDER API RESPONSE:", data);

        const savedOrder = data?.order || data;

        console.log("SAVED ORDER:", savedOrder);

        if (!response.ok) {
            throw new Error(
                data?.message || "Unable to save your order."
            );
        }

        if (!savedOrder || !savedOrder.orderId) {
            throw new Error(
                data?.message ||
                "Order response did not contain a valid order ID."
            );
        }

        return savedOrder;
    };

    // =============================================
    // CONFIRM ORDER
    // =============================================

    const confirmOrder = (order) => {

        if (!order || !order.orderId) {

            console.error("Invalid saved order:", order);

            setError(
                "Your order response is missing its order ID. Please contact support before placing another order."
            );

            return false;
        }

        setConfirmedOrder(order);

        setOrderId(order.orderId);

        if (typeof clearCart === "function") {
            clearCart();
        }

        setOrderPlaced(true);

        setError("");

        return true;
    };

    // =============================================
    // RAZORPAY PAYMENT
    // =============================================

    const handleRazorpayPayment = async () => {

        try {

            if (!RAZORPAY_KEY_ID) {
                throw new Error(
                    "Razorpay Key ID is missing. Check your React .env file."
                );
            }

            const loaded = await loadRazorpayScript();

            if (!loaded) {
                throw new Error(
                    "Unable to load Razorpay. Please try again."
                );
            }

            // CREATE PAYMENT ORDER

            const createResponse = await fetch(
                `${API_URL}/payments/create-order`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        amount: total,
                        customerId
                    })
                }
            );

            const createData = await createResponse.json();

            if (!createResponse.ok || !createData.success) {
                throw new Error(
                    createData.message ||
                    "Unable to create Razorpay order."
                );
            }

            if (!createData.order?.id) {
                throw new Error(
                    "Razorpay order ID was not returned by the backend."
                );
            }

            // RAZORPAY OPTIONS

            const options = {

                key: RAZORPAY_KEY_ID,

                amount: createData.order.amount,

                currency: createData.order.currency || "INR",

                name: "KONFiZ",

                description: "KONFiZ Ice Cream Order",

                image: "/logo192.png",

                order_id: createData.order.id,

                prefill: {
                    name: formData.name,
                    email: formData.email,
                    contact: formData.mobile
                },

                notes: {
                    customerId: String(customerId)
                },

                theme: {
                    color: "#ea5b18"
                },

                // PAYMENT SUCCESS HANDLER

                handler: async function (paymentResponse) {

                    setLoading(true);
                    setError("");

                    try {

                        // VERIFY PAYMENT ON BACKEND

                        const verifyResponse = await fetch(
                            `${API_URL}/payments/verify`,
                            {
                                method: "POST",
                                credentials: "include",
                                headers: {
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    razorpay_order_id:
                                        paymentResponse.razorpay_order_id,

                                    razorpay_payment_id:
                                        paymentResponse.razorpay_payment_id,

                                    razorpay_signature:
                                        paymentResponse.razorpay_signature,

                                    customerId
                                })
                            }
                        );

                        const verifyData = await verifyResponse.json();

                        if (!verifyResponse.ok || !verifyData.success) {
                            throw new Error(
                                verifyData.message ||
                                "Payment verification failed."
                            );
                        }

                        // CREATE ORDER DATA

                        const generatedOrderId =
                            "KON-ORD-" + Date.now();

                        const order = createOrderData(
                            generatedOrderId,
                            {
                                razorpayOrderId:
                                    paymentResponse.razorpay_order_id,

                                razorpayPaymentId:
                                    paymentResponse.razorpay_payment_id
                            }
                        );

                        // SAVE ORDER TO MONGODB

                        const savedOrder = await saveOrderToMongo(
                            order,
                            paymentResponse.razorpay_signature
                        );

                        console.log(
                            "Razorpay order saved:",
                            savedOrder
                        );

                        confirmOrder(savedOrder);

                    } catch (err) {

                        console.error(
                            "Razorpay payment/order error:",
                            err
                        );

                        setError(
                            err.message ||
                            "Payment was completed, but order confirmation failed. Please contact support with your Razorpay Payment ID: " +
                            paymentResponse.razorpay_payment_id
                        );

                    } finally {
                        setLoading(false);
                    }
                },

                // CUSTOMER CLOSES RAZORPAY

                modal: {
                    ondismiss: function () {
                        setLoading(false);

                        setError(
                            "Payment window closed. Your order has not been confirmed."
                        );
                    }
                }
            };

            // OPEN RAZORPAY

            const razorpay = new window.Razorpay(options);

            razorpay.on(
                "payment.failed",
                function (response) {

                    setLoading(false);

                    setError(
                        response.error?.description ||
                        "Payment failed. Please try again."
                    );

                }
            );

            razorpay.open();

        } catch (err) {

            console.error("Razorpay error:", err);

            setError(
                err.message ||
                "Unable to start Razorpay payment."
            );

            setLoading(false);

        }
    };

    // =============================================
    // PLACE ORDER
    // =============================================

    const handlePlaceOrder = async (e) => {

        e.preventDefault();

        setError("");

        if (loading) return;

        if (!cart.length) {
            setError("Your cart is empty.");
            return;
        }

        if (!customerId) {
            setError(
                "Please log in to your customer account before placing an order."
            );
            return;
        }

        if (!validateDeliveryDetails()) {
            return;
        }

        if (!otpVerified) {
            setError(
                "Please verify your mobile number before placing your order."
            );
            return;
        }

        // RAZORPAY PAYMENT

        if (paymentMethod === "razorpay") {
            setLoading(true);
            await handleRazorpayPayment();
            return;
        }

        // CASH ON DELIVERY

        setLoading(true);

        try {

            const generatedOrderId =
                "KON-ORD-" + Date.now();

            const order = createOrderData(generatedOrderId);

            const savedOrder = await saveOrderToMongo(order);

            console.log("COD order saved:", savedOrder);

            confirmOrder(savedOrder);

        } catch (err) {

            console.error("COD order save error:", err);

            setError(
                err.message ||
                "Unable to place your order. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    // =============================================
    // CLOSE THANK YOU POPUP
    // =============================================

    const handleCloseThankYou = () => {

        setOrderPlaced(false);

        navigate("/products");

    };

    // =============================================
    // EMPTY CART
    // =============================================

    if (!cart.length && !orderPlaced) {

        return (
            <>
                <Navbar />

                <div className="checkout-empty">

                    <div>

                        <div className="empty-cart-icon">
                            🛒
                        </div>

                        <h2>Your Cart Is Empty</h2>

                        <p>
                            Add some delicious ice cream before checkout.
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate("/products")}
                            className="checkout-primary-btn"
                        >
                            Explore Ice Cream 🍦
                        </button>

                    </div>

                </div>

                <Footer />
            </>
        );
    }

    // =============================================
    // THANK YOU POPUP
    // =============================================

    if (orderPlaced && confirmedOrder) {

        return (
            <>
                <Navbar />

                <div className="thankyou-overlay">

                    <div className="thankyou-popup">

                        <button
                            type="button"
                            className="thankyou-close"
                            onClick={handleCloseThankYou}
                            aria-label="Close"
                        >
                            ×
                        </button>

                        <div className="thankyou-icon">
                            🍦
                        </div>

                        <div className="thankyou-check">
                            ✓
                        </div>

                        <h1>Thank You!</h1>

                        <h2>
                            Thank You for Choosing KONFiZ ❤️
                        </h2>

                        <p>
                            Your order has been successfully confirmed.
                        </p>

                        <p className="delivery-message">
                            Your delicious ice cream will be delivered
                            soon. Get ready for a scoop of happiness!
                        </p>

                        <div className="thankyou-order">

                            <span>YOUR ORDER ID</span>

                            <strong>{orderId}</strong>

                        </div>

                        <div className="thankyou-delivery">
                            🚚 Your delivery will arrive soon!
                        </div>

                        <div className="thankyou-total">

                            Order Total:

                            <strong>
                                {formatPrice(confirmedOrder.total)}
                            </strong>

                        </div>

                        <p>
                            Payment: {
                                confirmedOrder.paymentMethod === "razorpay"
                                    ? "Online Payment - Paid"
                                    : "Cash on Delivery"
                            }
                        </p>

                        <button
                            type="button"
                            className="thankyou-button"
                            onClick={() => navigate("/products")}
                        >
                            Order More Ice Cream 🍨
                        </button>

                        <p className="redirect-message">
                            Redirecting to products in 15 seconds...
                        </p>

                    </div>

                </div>
            </>
        );
    }

    // =============================================
    // CHECKOUT PAGE
    // =============================================

    return (
        <>
            <Navbar />

            <div className="checkout-page">

                {/* CHECKOUT HEADER */}

                <div className="checkout-heading">

                    <span>KONFiZ ICE CREAM & HAPPINESS</span>

                    <h1>Complete Your Order</h1>

                    <p>
                        Almost there! Your happiness is just one step away.
                    </p>

                </div>

                <div className="checkout-layout">

                    {/* LEFT SIDE */}

                    <div className="checkout-left">

                        <form onSubmit={handlePlaceOrder}>

                            {/* DELIVERY DETAILS */}

                            <section className="checkout-section">

                                <h2>
                                    <span>01</span>
                                    Delivery Information
                                </h2>

                                <p className="section-description">
                                    Where should we deliver your happiness?
                                </p>

                                <div className="checkout-form-grid">

                                    <div className="checkout-field">

                                        <label>Full Name *</label>

                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="Enter your full name"
                                            required
                                        />

                                    </div>

                                    <div className="checkout-field">

                                        <label>Email Address *</label>

                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            placeholder="example@email.com"
                                            required
                                        />

                                    </div>

                                    <div className="checkout-field">

                                        <label>Mobile Number *</label>

                                        <div className="mobile-input-wrapper">

                                            <span>+91</span>

                                            <input
                                                type="tel"
                                                name="mobile"
                                                maxLength="10"
                                                inputMode="numeric"
                                                value={formData.mobile}
                                                onChange={(e) => {

                                                    const value =
                                                        e.target.value.replace(/\D/g, "");

                                                    handleChange({
                                                        target: {
                                                            name: "mobile",
                                                            value
                                                        }
                                                    });

                                                }}
                                                placeholder="10-digit mobile number"
                                                required
                                            />

                                        </div>

                                    </div>

                                    <div className="checkout-field">

                                        <label>PIN Code *</label>

                                        <input
                                            type="text"
                                            name="pincode"
                                            maxLength="6"
                                            inputMode="numeric"
                                            value={formData.pincode}
                                            onChange={(e) => {

                                                const value =
                                                    e.target.value.replace(/\D/g, "");

                                                handleChange({
                                                    target: {
                                                        name: "pincode",
                                                        value
                                                    }
                                                });

                                            }}
                                            placeholder="6-digit PIN code"
                                            required
                                        />

                                    </div>

                                    <div className="checkout-field full-width">

                                        <label>Full Delivery Address *</label>

                                        <textarea
                                            name="address"
                                            value={formData.address}
                                            onChange={handleChange}
                                            placeholder="House number, street, area, landmark..."
                                            required
                                        />

                                    </div>

                                    <div className="checkout-field">

                                        <label>City *</label>

                                        <input
                                            type="text"
                                            name="city"
                                            value={formData.city}
                                            onChange={handleChange}
                                            placeholder="Enter city"
                                            required
                                        />

                                    </div>

                                    <div className="checkout-field">

                                        <label>State *</label>

                                        <input
                                            type="text"
                                            name="state"
                                            value={formData.state}
                                            onChange={handleChange}
                                            placeholder="Enter state"
                                            required
                                        />

                                    </div>

                                </div>

                                {/* OTP VERIFICATION */}

                                <div className="otp-verification-section">

                                    <h3>
                                        📱 Verify Your Mobile Number
                                    </h3>

                                    {!otpSent && !otpVerified && (

                                        <button
                                            type="button"
                                            className="send-otp-btn"
                                            onClick={handleSendOTP}
                                        >
                                            Send OTP →
                                        </button>

                                    )}

                                    {otpSent && !otpVerified && (

                                        <div className="otp-input-area">

                                            <p>
                                                Enter the 6-digit OTP for
                                                +91 {formData.mobile}
                                            </p>

                                            <input
                                                type="text"
                                                maxLength="6"
                                                inputMode="numeric"
                                                value={otp}
                                                onChange={(e) => {
                                                    setOtp(
                                                        e.target.value.replace(/\D/g, "")
                                                    );
                                                }}
                                                placeholder="Enter OTP"
                                            />

                                            <div className="otp-actions">

                                                <button
                                                    type="button"
                                                    className="verify-otp-btn"
                                                    onClick={handleVerifyOTP}
                                                >
                                                    Verify OTP
                                                </button>

                                                <button
                                                    type="button"
                                                    className="resend-otp-btn"
                                                    onClick={handleResendOTP}
                                                >
                                                    Resend OTP
                                                </button>

                                            </div>

                                        </div>

                                    )}

                                    {otpMessage && (

                                        <p className={
                                            otpVerified
                                                ? "otp-message otp-message-success"
                                                : "otp-message"
                                        }>
                                            {otpMessage}
                                        </p>

                                    )}

                                    {otpVerified && (

                                        <div className="otp-success">
                                            ✓ Mobile Number Verified Successfully
                                        </div>

                                    )}

                                </div>

                            </section>

                            {/* PAYMENT METHOD */}

                            <section className="checkout-section">

                                <h2>
                                    <span>02</span>
                                    Payment Method
                                </h2>

                                <p className="section-description">
                                    Choose how you would like to pay.
                                </p>

                                <div className="payment-options">

                                    {/* CASH ON DELIVERY */}

                                    <label className={
                                        paymentMethod === "cod"
                                            ? "payment-option active"
                                            : "payment-option"
                                    }>

                                        <input
                                            type="radio"
                                            name="payment"
                                            value="cod"
                                            checked={paymentMethod === "cod"}
                                            onChange={(e) => {
                                                setPaymentMethod(e.target.value);
                                            }}
                                        />

                                        <span className="payment-icon">
                                            💵
                                        </span>

                                        <span className="payment-info">

                                            <strong>
                                                Cash on Delivery
                                            </strong>

                                            <small>
                                                Pay when your order arrives
                                            </small>

                                        </span>

                                    </label>

                                    {/* RAZORPAY */}

                                    <label className={
                                        paymentMethod === "razorpay"
                                            ? "payment-option active"
                                            : "payment-option"
                                    }>

                                        <input
                                            type="radio"
                                            name="payment"
                                            value="razorpay"
                                            checked={paymentMethod === "razorpay"}
                                            onChange={(e) => {
                                                setPaymentMethod(e.target.value);
                                            }}
                                        />

                                        <span className="payment-icon">
                                            💳
                                        </span>

                                        <span className="payment-info">

                                            <strong>
                                                Online Payment with Razorpay
                                            </strong>

                                            <small>
                                                UPI, Google Pay, PhonePe, Cards and Net Banking
                                            </small>

                                        </span>

                                    </label>

                                </div>

                                {paymentMethod === "razorpay" && (

                                    <div className="razorpay-info">

                                        <p>
                                            <strong>Secure Online Payment</strong>
                                        </p>

                                        <p>
                                            You will be redirected to Razorpay's
                                            secure payment window to complete
                                            your payment.
                                        </p>

                                    </div>

                                )}

                            </section>

                            {/* ERROR MESSAGE */}

                            {error && (

                                <div className="checkout-error">
                                    ⚠️ {error}
                                </div>

                            )}

                            {/* PLACE ORDER BUTTON */}

                            <button
                                type="submit"
                                disabled={!otpVerified || loading}
                                className="checkout-primary-btn place-order-btn"
                            >

                                {loading
                                    ? "Processing..."
                                    : paymentMethod === "razorpay"
                                        ? `Pay ${formatPrice(total)}`
                                        : otpVerified
                                            ? `Confirm Order • ${formatPrice(total)}`
                                            : "Verify Mobile Number First"
                                }

                            </button>

                            <p className="checkout-secure-text">
                                🔒 Secure checkout with KONFiZ
                            </p>

                        </form>

                    </div>

                    {/* RIGHT SIDE: ORDER SUMMARY */}

                    <aside className="checkout-right">

                        <div className="order-summary-card">

                            <h2>Your Order</h2>

                            <p className="checkout-item-count">
                                {totalItems} items in your cart
                            </p>

                            {/* PRODUCT LIST */}

                            <div className="checkout-products">

                                {cart.map((item, index) => (

                                    <div
                                        className="checkout-product"
                                        key={
                                            item.id ||
                                            item.productId ||
                                            index
                                        }
                                    >

                                        {getItemImage(item) ? (

                                            <img
                                                src={getItemImage(item)}
                                                alt={getItemName(item)}
                                            />

                                        ) : (

                                            <div className="checkout-no-image">
                                                🍨
                                            </div>

                                        )}

                                        <div className="checkout-product-info">

                                            <strong>
                                                {getItemName(item)}
                                            </strong>

                                            <small>
                                                {getItemSize(item)} × {getQuantity(item)}
                                            </small>

                                            {item.addOns?.length > 0 && (

                                                <small>
                                                    Extras: {
                                                        item.addOns
                                                            .map((extra) =>
                                                                typeof extra === "string"
                                                                    ? extra
                                                                    : extra.name
                                                            )
                                                            .join(", ")
                                                    }
                                                </small>

                                            )}

                                        </div>

                                        <strong>
                                            {formatPrice(
                                                getPrice(item) * getQuantity(item)
                                            )}
                                        </strong>

                                    </div>

                                ))}

                            </div>

                            {/* PRICE BREAKDOWN */}

                            <div className="checkout-price-row">

                                <span>Subtotal</span>

                                <strong>
                                    {formatPrice(subtotal)}
                                </strong>

                            </div>

                            {taxType === "inter" ? (

                                <div className="checkout-price-row">

                                    <span>IGST</span>

                                    <strong>
                                        {formatPrice(igstAmount)}
                                    </strong>

                                </div>

                            ) : (

                                <>

                                    <div className="checkout-price-row">

                                        <span>CGST</span>

                                        <strong>
                                            {formatPrice(cgstAmount)}
                                        </strong>

                                    </div>

                                    <div className="checkout-price-row">

                                        <span>SGST</span>

                                        <strong>
                                            {formatPrice(sgstAmount)}
                                        </strong>

                                    </div>

                                </>

                            )}

                            <div className="checkout-price-row">

                                <span>Delivery Charges</span>

                                <strong className="free-delivery">
                                    FREE
                                </strong>

                            </div>

                            <div className="checkout-total-row">

                                <span>Grand Total</span>

                                <strong>
                                    {formatPrice(total)}
                                </strong>

                            </div>

                            <div className="checkout-happiness">
                                🍦 Made with love, served with happiness!
                            </div>

                        </div>

                    </aside>

                </div>

            </div>

            <Footer />

        </>
    );
}

export default Checkout;
