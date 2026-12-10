
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/navber";
import Footer from "../components/footer";
import { useCart } from "../context/cartcontext";
import { useAuth } from "../context/authContext";
import { ORDER_API, AUTH_API } from "../config/api.js";

import "../style/checkout.css";

// =============================================
// CONFIGURATION
// =============================================

const API_URL = ORDER_API;
const RAZORPAY_KEY_ID = process.env.REACT_APP_RAZORPAY_KEY_ID;

// KONFiZ GST registration state
const SUPPLIER_STATE = "West Bengal";

const PINCODE_API =
    "https://api.postalpincode.in/pincode";

// =============================================
// COMMON HELPERS
// =============================================

const normalizeState = (state) => {
    return String(state || "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");
};

const formatPrice = (amount) => {
    return `₹${Number(amount || 0).toFixed(2)}`;
};

const readJsonResponse = async (response) => {
    const responseText = await response.text();

    try {
        return responseText ? JSON.parse(responseText) : {};
    } catch {
        throw new Error(
            `Invalid server response. HTTP ${response.status}`
        );
    }
};

// =============================================
// RAZORPAY SCRIPT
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
// CHECKOUT
// =============================================

function Checkout() {
    const navigate = useNavigate();

    const { user } = useAuth();

    const {
        cart = [],
        clearCart
    } = useCart();

    const customerId =
        user?.customerId ||
        user?.id ||
        user?._id ||
        user?.userId;

    // =============================================
    // GENERAL STATES
    // =============================================

    const [loading, setLoading] = useState(false);
    const [profileLoading, setProfileLoading] = useState(true);

    const [paymentMethod, setPaymentMethod] = useState("cod");

    const [error, setError] = useState("");

    // =============================================
    // PIN CODE VERIFICATION
    // =============================================

    const [pincodeLoading, setPincodeLoading] = useState(false);
    const [pincodeVerified, setPincodeVerified] = useState(false);
    const [verifiedPincode, setVerifiedPincode] = useState("");
    const [pincodeMessage, setPincodeMessage] = useState("");

    // =============================================
    // OTP STATES
    // =============================================

    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState("");
    const [otpVerified, setOtpVerified] = useState(false);
    const [demoOtp, setDemoOtp] = useState("");
    const [otpMessage, setOtpMessage] = useState("");

    // =============================================
    // ORDER STATES
    // =============================================

    const [orderPlaced, setOrderPlaced] = useState(false);
    const [orderId, setOrderId] = useState("");
    const [confirmedOrder, setConfirmedOrder] = useState(null);

    // =============================================
    // DELIVERY FORM
    // =============================================

    const [formData, setFormData] = useState({
        name: user?.name || user?.fullName || "",
        email: user?.email || "",
        mobile: user?.mobile || "",
        address: user?.address || "",
        city: "",
        state: "",
        pincode: user?.pincode || user?.pin || ""
    });

    // =============================================
    // FETCH CUSTOMER PROFILE
    // =============================================

    useEffect(() => {
        let isMounted = true;

        const fetchCustomerProfile = async () => {
            try {
                setProfileLoading(true);

                const response = await fetch(`${AUTH_API}/profile`, {
                    method: "GET",
                    credentials: "include",
                    headers: {
                        Accept: "application/json"
                    }
                });

                const data = await readJsonResponse(response);

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Unable to load customer profile."
                    );
                }

                const customer = data.user || data.profile || data;

                const addresses = Array.isArray(customer.addresses)
                    ? customer.addresses
                    : [];

                const defaultAddress =
                    addresses.find((address) => address.isDefault) ||
                    addresses[0] ||
                    {};

                if (!isMounted) return;

                setFormData({
                    name:
                        customer.name ||
                        customer.fullName ||
                        user?.name ||
                        "",

                    email:
                        customer.email ||
                        user?.email ||
                        "",

                    mobile:
                        customer.mobile ||
                        user?.mobile ||
                        "",

                    address:
                        defaultAddress.address ||
                        customer.address ||
                        "",

                    city:
                        defaultAddress.city ||
                        customer.city ||
                        "",

                    state:
                        defaultAddress.state ||
                        customer.state ||
                        "",

                    pincode:
                        defaultAddress.pincode ||
                        customer.pincode ||
                        customer.pin ||
                        ""
                });

            } catch (err) {
                console.error("Customer profile error:", err);

                if (isMounted) {
                    setFormData((previous) => ({
                        ...previous,
                        name: previous.name || user?.name || user?.fullName || "",
                        email: previous.email || user?.email || "",
                        mobile: previous.mobile || user?.mobile || "",
                        address: previous.address || user?.address || "",
                        city: "",
                        state: "",
                        pincode: previous.pincode || user?.pincode || user?.pin || ""
                    }));
                }

            } finally {
                if (isMounted) {
                    setProfileLoading(false);
                }
            }
        };

        if (user) {
            fetchCustomerProfile();
        } else {
            setProfileLoading(false);
        }

        return () => {
            isMounted = false;
        };
    }, [user]);

    // =============================================
    // VERIFY PIN CODE AND FETCH LOCATION
    // =============================================

    useEffect(() => {
        const pincode = String(formData.pincode || "").trim();

        let isActive = true;

        if (!/^\d{6}$/.test(pincode)) {
            setPincodeVerified(false);
            setVerifiedPincode("");
            setPincodeLoading(false);
            setPincodeMessage(
                pincode.length > 0
                    ? "Enter a valid 6-digit PIN code."
                    : ""
            );

            setFormData((previous) => ({
                ...previous,
                city: "",
                state: ""
            }));

            return;
        }

        const controller = new AbortController();

        const lookupPincode = async () => {
            try {
                setPincodeLoading(true);
                setPincodeVerified(false);
                setVerifiedPincode("");
                setPincodeMessage("Checking PIN code...");

                const response = await fetch(
                    `${PINCODE_API}/${pincode}`,
                    {
                        method: "GET",
                        signal: controller.signal,
                        headers: {
                            Accept: "application/json"
                        }
                    }
                );

                if (!response.ok) {
                    throw new Error("PIN-code service is unavailable.");
                }

                const result = await response.json();

                const record = result?.[0];

                if (
                    record?.Status !== "Success" ||
                    !Array.isArray(record.PostOffice) ||
                    record.PostOffice.length === 0
                ) {
                    throw new Error(
                        "Invalid PIN code. Please enter a valid PIN code."
                    );
                }

                // A PIN code can have multiple post offices.
                // The first returned record supplies the district and state.
                const postOffice = record.PostOffice[0];

                const city = postOffice.District || "";
                const state = postOffice.State || "";

                if (!city || !state) {
                    throw new Error(
                        "Unable to identify the location for this PIN code."
                    );
                }

                if (!isActive) return;

                setFormData((previous) => ({
                    ...previous,
                    city,
                    state
                }));

                setVerifiedPincode(pincode);
                setPincodeVerified(true);

                setPincodeMessage(
                    `Verified: ${city}, ${state}`
                );

            } catch (err) {
                if (err.name === "AbortError" || !isActive) {
                    return;
                }

                console.error("PIN-code lookup error:", err);

                setPincodeVerified(false);
                setVerifiedPincode("");

                setPincodeMessage(
                    err.message || "Unable to verify PIN code."
                );

                setFormData((previous) => ({
                    ...previous,
                    city: "",
                    state: ""
                }));

            } finally {
                if (isActive) {
                    setPincodeLoading(false);
                }
            }
        };

        const timer = setTimeout(lookupPincode, 500);

        return () => {
            isActive = false;
            clearTimeout(timer);
            controller.abort();
        };
    }, [formData.pincode]);

    // =============================================
    // REDIRECT AFTER ORDER
    // =============================================

    useEffect(() => {
        if (!orderPlaced) return;

        const timer = setTimeout(() => {
            navigate("/products");
        }, 15000);

        return () => clearTimeout(timer);
    }, [orderPlaced, navigate]);

    // =============================================
    // CART HELPERS
    // =============================================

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

    const getItemImage = (item) => {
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

    // =============================================
    // GST HELPERS
    // =============================================

    const getGSTRate = (item) => {
        const rate = Number(
            item.gstRate ??
            item.product?.gstRate ??
            0
        );

        if (!Number.isFinite(rate)) return 0;

        return Math.max(0, Math.min(100, rate));
    };

    const getItemBasicAmount = (item) => {
        return getPrice(item) * getQuantity(item);
    };

    const getItemGST = (item) => {
        return (
            getItemBasicAmount(item) *
            getGSTRate(item)
        ) / 100;
    };

    // =============================================
    // GST TYPE
    // =============================================

    const taxType =
        pincodeVerified &&
        verifiedPincode === formData.pincode.trim() &&
        normalizeState(formData.state) === normalizeState(SUPPLIER_STATE)
            ? "intra"
            : "inter";

    // =============================================
    // TOTAL CALCULATIONS
    // =============================================

    const subtotal = cart.reduce((sum, item) => {
        return sum + getItemBasicAmount(item);
    }, 0);

    const tax = cart.reduce((sum, item) => {
        return sum + getItemGST(item);
    }, 0);

    const cgstAmount =
        taxType === "intra" ? tax / 2 : 0;

    const sgstAmount =
        taxType === "intra" ? tax / 2 : 0;

    const igstAmount =
        taxType === "inter" ? tax : 0;

    // =============================================
    // DELIVERY CHARGES
    // =============================================

    const deliveryCharge = subtotal > 499 ? 0 : 40;

    const isFreeDelivery = deliveryCharge === 0;

    // =============================================
    // GRAND TOTAL
    // =============================================

    const total = subtotal + tax + deliveryCharge;

    const totalItems = cart.reduce((sum, item) => {
        return sum + getQuantity(item);
    }, 0);

    // =============================================
    // FORM CHANGE HANDLER
    // =============================================

    const handleChange = (event) => {
        const { name, value } = event.target;

        if (name === "pincode") {
            setFormData((previous) => ({
                ...previous,
                pincode: value,
                city: "",
                state: ""
            }));

            setPincodeVerified(false);
            setVerifiedPincode("");
            setPincodeMessage("");

            // A changed delivery PIN code requires fresh mobile verification.
            setOtpSent(false);
            setOtpVerified(false);
            setOtp("");
            setDemoOtp("");
            setOtpMessage("");

            setError("");
            return;
        }

        setFormData((previous) => ({
            ...previous,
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
    // DELIVERY VALIDATION
    // =============================================

    const validateDeliveryDetails = () => {
        if (!formData.name.trim()) {
            setError("Please enter your full name.");
            return false;
        }

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                formData.email.trim()
            )
        ) {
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

        if (!/^\d{6}$/.test(formData.pincode.trim())) {
            setError("Please enter a valid 6-digit PIN code.");
            return false;
        }

        if (
            !pincodeVerified ||
            verifiedPincode !== formData.pincode.trim()
        ) {
            setError("Please wait until your PIN code is verified.");
            return false;
        }

        if (!formData.city.trim() || !formData.state.trim()) {
            setError("Your delivery location could not be verified.");
            return false;
        }

        return true;
    };

    // =============================================
    // DEMO OTP
    // =============================================

    const handleSendOTP = () => {
        setError("");
        setOtpMessage("");

        if (!validateDeliveryDetails()) return;

        if (!cart.length) {
            setError("Your cart is empty.");
            return;
        }

        // DEMO ONLY: This does not send a real SMS.
        setDemoOtp("123456");
        setOtp("");
        setOtpSent(true);
        setOtpVerified(false);

        setOtpMessage(
            "Demo OTP: 123456. No real SMS has been sent."
        );
    };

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
            setOtpMessage("Mobile number verified successfully!");
            setError("");
        } else {
            setOtpVerified(false);
            setOtpMessage("Incorrect OTP. Please try again.");
        }
    };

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
    // CREATE ORDER ITEMS
    // =============================================

    const createOrderItems = () => {
        return cart.map((item) => {
            const quantity = getQuantity(item);
            const unitPrice = getPrice(item);
            const basicAmount = unitPrice * quantity;

            const gstRate = getGSTRate(item);
            const taxAmount = (basicAmount * gstRate) / 100;

            const itemCGST =
                taxType === "intra" ? taxAmount / 2 : 0;

            const itemSGST =
                taxType === "intra" ? taxAmount / 2 : 0;

            const itemIGST =
                taxType === "inter" ? taxAmount : 0;

            return {
                productId:
                    item.productId ||
                    item._id ||
                    item.id ||
                    undefined,

                itemName: getItemName(item),
                image: getItemImage(item),
                sku: item.sku || "",

                quantity,
                unitPrice,
                basicAmount,
                gstRate,
                taxAmount,

                cgst: itemCGST,
                sgst: itemSGST,
                igst: itemIGST,

                total: basicAmount + taxAmount,

                selectedSize: getItemSize(item),

                addOns: item.addOns || item.addons || []
            };
        });
    };

    // =============================================
    // CREATE ORDER DATA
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

            taxType,

            supplierState: SUPPLIER_STATE,
            deliveryState: formData.state.trim(),

            cgst: cgstAmount,
            sgst: sgstAmount,
            igst: igstAmount,

            shippingPrice: deliveryCharge,
            deliveryCharge,
            shippingTax: 0,
            isFreeDelivery,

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
    // SAVE ORDER
    // =============================================

    const saveOrderToMongo = async (
        order,
        razorpaySignature = ""
    ) => {
        const response = await fetch(API_URL, {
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

        const data = await readJsonResponse(response);

        console.log("ORDER API URL:", API_URL);
        console.log("ORDER API STATUS:", response.status);
        console.log("ORDER API RESPONSE:", data);

        if (!response.ok) {
            throw new Error(
                data.message ||
                `Unable to save your order (HTTP ${response.status}).`
            );
        }

        const savedOrder =
            data?.order ||
            data?.data?.order ||
            data;

        if (!savedOrder?.orderId) {
            throw new Error(
                data.message ||
                "The server did not return a valid order ID."
            );
        }

        return savedOrder;
    };

    // =============================================
    // CONFIRM ORDER
    // =============================================

    const confirmOrder = (order) => {
        if (!order?.orderId) {
            setError(
                "Your order response is missing its order ID. Please contact support."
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
                throw new Error("Unable to load Razorpay.");
            }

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

            const createData = await readJsonResponse(createResponse);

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

                handler: async (paymentResponse) => {
                    setLoading(true);
                    setError("");

                    try {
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

                        const verifyData =
                            await readJsonResponse(verifyResponse);

                        if (!verifyResponse.ok || !verifyData.success) {
                            throw new Error(
                                verifyData.message ||
                                "Payment verification failed."
                            );
                        }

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

                        const savedOrder = await saveOrderToMongo(
                            order,
                            paymentResponse.razorpay_signature
                        );

                        confirmOrder(savedOrder);

                    } catch (err) {
                        console.error("Payment/order error:", err);

                        setError(
                            err.message ||
                            "Payment was completed, but order confirmation failed. Payment ID: " +
                            paymentResponse.razorpay_payment_id
                        );

                    } finally {
                        setLoading(false);
                    }
                },

                modal: {
                    ondismiss: () => {
                        setLoading(false);

                        setError(
                            "Payment window closed. Your order has not been confirmed."
                        );
                    }
                }
            };

            const razorpay = new window.Razorpay(options);

            razorpay.on("payment.failed", (response) => {
                setLoading(false);

                setError(
                    response.error?.description ||
                    "Payment failed. Please try again."
                );
            });

            razorpay.open();

        } catch (err) {
            console.error("Razorpay error:", err);

            setError(
                err.message || "Unable to start Razorpay payment."
            );

            setLoading(false);
        }
    };

    // =============================================
    // PLACE ORDER
    // =============================================

    const handlePlaceOrder = async (event) => {
        event.preventDefault();

        setError("");

        if (loading) return;

        if (!cart.length) {
            setError("Your cart is empty.");
            return;
        }

        if (!customerId) {
            setError(
                "Please log in to your customer account before placing your order."
            );
            return;
        }

        if (!validateDeliveryDetails()) return;

        if (!otpVerified) {
            setError(
                "Please verify your mobile number before placing your order."
            );
            return;
        }

        if (paymentMethod === "razorpay") {
            setLoading(true);
            await handleRazorpayPayment();
            return;
        }

        setLoading(true);

        try {
            const generatedOrderId =
                "KON-ORD-" + Date.now();

            const order = createOrderData(generatedOrderId);

            const savedOrder = await saveOrderToMongo(order);

            confirmOrder(savedOrder);

        } catch (err) {
            console.error("COD order error:", err);

            setError(
                err.message || "Unable to place your order."
            );

        } finally {
            setLoading(false);
        }
    };

    // =============================================
    // CLOSE THANK YOU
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
                        <div className="empty-cart-icon">🛒</div>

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
    // THANK YOU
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

                        <div className="thankyou-icon">🍦</div>
                        <div className="thankyou-check">✓</div>

                        <h1>Thank You!</h1>

                        <h2>Thank You for Choosing KONFiZ ❤️</h2>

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
                            Payment:{" "}
                            {confirmedOrder.paymentMethod === "razorpay"
                                ? "Online Payment - Paid"
                                : "Cash on Delivery"}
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
                <div className="checkout-heading">
                    <span>KONFiZ ICE CREAM & HAPPINESS</span>

                    <h1>Complete Your Order</h1>

                    <p>
                        Almost there! Your happiness is just one step away.
                    </p>
                </div>

                <div className="checkout-layout">

                    {/* DELIVERY AND PAYMENT */}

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

                                {profileLoading && (
                                    <p>
                                        Loading your saved delivery details...
                                    </p>
                                )}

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
                                                onChange={(event) => {
                                                    const value =
                                                        event.target.value.replace(/\D/g, "");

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
                                            onChange={(event) => {
                                                const value =
                                                    event.target.value.replace(/\D/g, "");

                                                handleChange({
                                                    target: {
                                                        name: "pincode",
                                                        value
                                                    }
                                                });
                                            }}
                                            placeholder="Enter 6-digit PIN code"
                                            required
                                        />

                                        {pincodeLoading && (
                                            <small>
                                                Checking your PIN code...
                                            </small>
                                        )}

                                        {pincodeMessage && (
                                            <small
                                                className={
                                                    pincodeVerified
                                                        ? "pincode-success"
                                                        : "pincode-error"
                                                }
                                            >
                                                {pincodeMessage}
                                            </small>
                                        )}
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
                                        <label>City / District *</label>

                                        <input
                                            type="text"
                                            name="city"
                                            value={formData.city}
                                            placeholder="Automatically filled from PIN code"
                                            readOnly
                                            required
                                        />
                                    </div>

                                    <div className="checkout-field">
                                        <label>State *</label>

                                        <input
                                            type="text"
                                            name="state"
                                            value={formData.state}
                                            placeholder="Automatically filled from PIN code"
                                            readOnly
                                            required
                                        />
                                    </div>
                                </div>

                                {/* GST INFORMATION */}

                                {pincodeVerified && (
                                    <div className="checkout-gst-info">
                                        <strong>GST Calculation:</strong>

                                        <p>
                                            {taxType === "intra"
                                                ? `Delivery within ${SUPPLIER_STATE}: CGST + SGST`
                                                : `Delivery outside ${SUPPLIER_STATE}: IGST`}
                                        </p>
                                    </div>
                                )}

                                {/* OTP */}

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
                                                onChange={(event) => {
                                                    setOtp(
                                                        event.target.value.replace(/\D/g, "")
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
                                        <p
                                            className={
                                                otpVerified
                                                    ? "otp-message otp-message-success"
                                                    : "otp-message"
                                            }
                                        >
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

                                    <label
                                        className={
                                            paymentMethod === "cod"
                                                ? "payment-option active"
                                                : "payment-option"
                                        }
                                    >
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="cod"
                                            checked={paymentMethod === "cod"}
                                            onChange={(event) => {
                                                setPaymentMethod(event.target.value);
                                            }}
                                        />

                                        <span className="payment-icon">💵</span>

                                        <span className="payment-info">
                                            <strong>Cash on Delivery</strong>
                                            <small>
                                                Pay when your order arrives
                                            </small>
                                        </span>
                                    </label>

                                    <label
                                        className={
                                            paymentMethod === "razorpay"
                                                ? "payment-option active"
                                                : "payment-option"
                                        }
                                    >
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="razorpay"
                                            checked={paymentMethod === "razorpay"}
                                            onChange={(event) => {
                                                setPaymentMethod(event.target.value);
                                            }}
                                        />

                                        <span className="payment-icon">💳</span>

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

                            {/* ERROR */}

                            {error && (
                                <div className="checkout-error">
                                    ⚠️ {error}
                                </div>
                            )}

                            {/* PLACE ORDER */}

                            <button
                                type="submit"
                                disabled={
                                    loading ||
                                    !otpVerified ||
                                    pincodeLoading ||
                                    !pincodeVerified
                                }
                                className="checkout-primary-btn place-order-btn"
                            >
                                {loading
                                    ? "Processing..."
                                    : !pincodeVerified
                                        ? "Verify PIN Code First"
                                        : !otpVerified
                                            ? "Verify Mobile Number First"
                                            : paymentMethod === "razorpay"
                                                ? `Pay ${formatPrice(total)}`
                                                : `Confirm Order • ${formatPrice(total)}`}
                            </button>

                            <p className="checkout-secure-text">
                                Secure checkout with KONFiZ
                            </p>
                        </form>
                    </div>

                    {/* ORDER SUMMARY */}

                    <aside className="checkout-right">
                        <div className="order-summary-card">
                            <h2>Your Order</h2>

                            <p className="checkout-item-count">
                                {totalItems} items in your cart
                            </p>

                            <div className="checkout-products">
                                {cart.map((item, index) => {
                                    const itemBasicAmount =
                                        getItemBasicAmount(item);

                                    const itemGST = getItemGST(item);

                                    const extras =
                                        item.addOns || item.addons || [];

                                    return (
                                        <div
                                            className="checkout-product"
                                            key={
                                                item.cartItemId ||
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

                                                <small>
                                                    GST: {getGSTRate(item)}%
                                                </small>

                                                <small>
                                                    GST Amount: {formatPrice(itemGST)}
                                                </small>

                                                {extras.length > 0 && (
                                                    <small>
                                                        Extras:{" "}
                                                        {extras
                                                            .map((extra) =>
                                                                typeof extra === "string"
                                                                    ? extra
                                                                    : extra.name
                                                            )
                                                            .join(", ")}
                                                    </small>
                                                )}
                                            </div>

                                            <strong>
                                                {formatPrice(itemBasicAmount)}
                                            </strong>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* PRICE BREAKDOWN */}

                            <div className="checkout-price-row">
                                <span>Subtotal</span>
                                <strong>{formatPrice(subtotal)}</strong>
                            </div>

                            {taxType === "inter" ? (
                                <div className="checkout-price-row">
                                    <span>IGST</span>
                                    <strong>{formatPrice(igstAmount)}</strong>
                                </div>
                            ) : (
                                <>
                                    <div className="checkout-price-row">
                                        <span>CGST</span>
                                        <strong>{formatPrice(cgstAmount)}</strong>
                                    </div>

                                    <div className="checkout-price-row">
                                        <span>SGST</span>
                                        <strong>{formatPrice(sgstAmount)}</strong>
                                    </div>
                                </>
                            )}

                            <div className="checkout-price-row">
                                <span>Delivery Charges</span>

                                {isFreeDelivery ? (
                                    <strong className="free-delivery">
                                        FREE
                                    </strong>
                                ) : (
                                    <strong>
                                        {formatPrice(deliveryCharge)}
                                    </strong>
                                )}
                            </div>

                            <div className="checkout-delivery-message">
                                {isFreeDelivery
                                    ? "🎉 Congratulations! You got FREE delivery."
                                    : `Add ${formatPrice(499 - subtotal)} more to get FREE delivery!`}
                            </div>

                            <div className="checkout-total-row">
                                <span>Grand Total</span>
                                <strong>{formatPrice(total)}</strong>
                            </div>

                            <div className="checkout-happiness">
                                Made with love, served with happiness!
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
