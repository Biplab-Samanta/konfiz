
const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");

const Order = require("../models/order");
const { protect, adminOnly } = require("../middleware/authmiddleware");

const router = express.Router();

const allowedStatuses = [
    "placed",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled"
];

// =============================================
// HELPERS
// =============================================

const toNumber = (value, fallback = 0) => {
    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
};

const generateOrderId = () => {
    return (
        "KON-" +
        Date.now() +
        "-" +
        Math.floor(1000 + Math.random() * 9000)
    );
};

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


const normalizeItems = (items) => {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error("At least one order item is required.");
    }

    return items.map((item) => {
        const quantity = toNumber(item.quantity, 0);

        const unitPrice = toNumber(
            item.unitPrice ?? item.price,
            0
        );

        const basicAmount = toNumber(
            item.basicAmount,
            unitPrice * quantity
        );

        const gstRate = toNumber(item.gstRate, 0);
        const taxAmount = toNumber(item.taxAmount, 0);

        const total = toNumber(
            item.total,
            basicAmount + taxAmount
        );

        const itemName =
            item.itemName ||
            item.productName ||
            item.name ||
            "Product";

        let image =
            item.image ||
            item.imageUrl ||
            item.productImage ||
            item.thumbnail ||
            item.img ||
            item.images?.[0] ||
            item.product?.image ||
            item.product?.imageUrl ||
            item.product?.images?.[0] ||
            "";

        if (image && typeof image === "object") {
            image =
                image.url ||
                image.secure_url ||
                image.src ||
                "";
        }

        if (
            quantity < 1 ||
            unitPrice < 0 ||
            basicAmount < 0 ||
            total < 0
        ) {
            throw new Error("Invalid order item details.");
        }

        return {
            productId:
                mongoose.Types.ObjectId.isValid(item.productId)
                    ? item.productId
                    : undefined,

            image: typeof image === "string" ? image : "",

            itemName,
            sku: item.sku || "",
            quantity,
            unitPrice,
            basicAmount,
            gstRate,
            taxAmount,
            total
        };
    });
};


// =============================================
// GET ALL ORDERS - ADMIN ONLY
// GET /api/orders
// =============================================

router.get("/", protect, adminOnly, async (req, res) => {
    try {
        const {
            search,
            startDate,
            endDate,
            status,
            paymentStatus
        } = req.query;

        const filter = {};

        if (status) {
            filter.orderStatus = status;
        }

        if (paymentStatus) {
            filter.paymentStatus = paymentStatus;
        }

        if (startDate || endDate) {
            filter.orderDate = {};

            if (startDate) {
                filter.orderDate.$gte = new Date(startDate);
            }

            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                filter.orderDate.$lte = end;
            }
        }

        if (search) {
            const searchRegex = new RegExp(
                escapeRegex(search),
                "i"
            );

            filter.$or = [
                { orderId: searchRegex },
                { invoiceNumber: searchRegex },
                { customerName: searchRegex },
                { phoneNumber: searchRegex },
                { "items.itemName": searchRegex },
                { "items.sku": searchRegex }
            ];
        }

        const orders = await Order.find(filter)
            .sort({ orderDate: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Fetch all orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch orders."
        });
    }
});

// =============================================
// GET LOGGED-IN CUSTOMER ORDERS
// GET /api/orders/my-orders
// =============================================


router.get("/my-orders", protect, async (req, res) => {
    try {
        if (
            req.user.role !== "customer" ||
            !req.user._id
        ) {
            return res.status(403).json({
                success: false,
                message: "Customer login required."
            });
        }

        const orders = await Order.find({
            customerId: req.user._id
        })
            .populate("items.productId", "name image images")
            .sort({ orderDate: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Fetch customer orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your orders."
        });
    }
});


// =============================================
// CREATE ORDER
// POST /api/orders
// =============================================

router.post("/", protect, async (req, res) => {
    try {
        if (
            req.user.role !== "customer" ||
            !req.user._id
        ) {
            return res.status(403).json({
                success: false,
                message: "Customer login required to place an order."
            });
        }

        const body = req.body || {};
        const customer = body.customer || {};

        const address =
            body.address || customer.address;

        const city =
            body.city || customer.city;

        const state =
            body.state || customer.state;

        const country =
            body.country || customer.country || "India";

        const pincode =
            body.pincode || customer.pincode || "";

        if (!address || !city || !state) {
            return res.status(400).json({
                success: false,
                message: "Complete delivery address is required."
            });
        }

        if (!["cod", "razorpay"].includes(body.paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method."
            });
        }

        const items = normalizeItems(body.items);

        // const basicAmount = toNumber(
        //     body.basicAmount,
        //     items.reduce((sum, item) => sum + item.basicAmount, 0)
        // );
        const basicAmount = toNumber(
            body.basicAmount ?? body.subtotal,
            items.reduce((sum, item) => sum + item.basicAmount, 0)
        );
        const productTax = toNumber(
            body.productTax ?? body.tax,
            items.reduce((sum, item) => sum + item.taxAmount, 0)
        );

        const shippingPrice = toNumber(body.shippingPrice, 0);
        const shippingTax = toNumber(body.shippingTax, 0);
        const discount = toNumber(body.discount, 0);

        const total = toNumber(
            body.total ?? body.grandTotal ?? body.totalAmount,
            basicAmount + productTax + shippingPrice + shippingTax - discount
        );

        if (
            basicAmount < 0 ||
            productTax < 0 ||
            shippingPrice < 0 ||
            shippingTax < 0 ||
            discount < 0 ||
            total <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid order amount."
            });
        }

        let paymentStatus = "pending";
        let razorpayOrderId = "";
        let razorpayPaymentId = "";

        // Razorpay orders must have a valid server-verifiable signature.
        if (body.paymentMethod === "razorpay") {
            const {
                razorpayOrderId: rpOrderId,
                razorpayPaymentId: rpPaymentId,
                razorpaySignature
            } = body;

            const secret = process.env.RAZORPAY_KEY_SECRET;

            if (
                !secret ||
                !rpOrderId ||
                !rpPaymentId ||
                !razorpaySignature
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Verified Razorpay payment details are required."
                });
            }

            const expectedSignature = crypto
                .createHmac("sha256", secret)
                .update(`${rpOrderId}|${rpPaymentId}`)
                .digest("hex");

            const signatureBuffer = Buffer.from(
                expectedSignature,
                "hex"
            );

            const receivedBuffer = Buffer.from(
                razorpaySignature,
                "hex"
            );

            if (
                signatureBuffer.length !== receivedBuffer.length ||
                !crypto.timingSafeEqual(
                    signatureBuffer,
                    receivedBuffer
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Razorpay payment verification failed."
                });
            }

            paymentStatus = "paid";
            razorpayOrderId = rpOrderId;
            razorpayPaymentId = rpPaymentId;
        }

        const order = await Order.create({
            orderId: generateOrderId(),

            invoiceNumber: body.invoiceNumber || "",

            customerId: req.user._id,
            customerName:
                req.user.name || customer.name || "Customer",
            phoneNumber:
                req.user.mobile ||
                req.user.phoneNumber ||
                customer.mobile ||
                customer.phone ||
                "",
            email: req.user.email || customer.email || "",
            customerGSTIN: body.customerGSTIN || "",

            address,
            city,
            state,
            country,
            pincode,

            items,

            basicAmount,
            productTax,
            shippingPrice,
            shippingTax,
            discount,
            couponCode: body.couponCode || "",

            total,

            paymentMethod: body.paymentMethod,
            paymentStatus,

            orderStatus: "placed",

            razorpayOrderId,
            razorpayPaymentId,

            orderDate: new Date()
        });

        return res.status(201).json({
            success: true,
            message: "Order saved successfully.",
            order
        });

    } catch (error) {
        console.error("Create order error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Unable to create order."
        });
    }
});

// =============================================
// GET SINGLE ORDER
// GET /api/orders/:id
// ADMIN OR ORDER OWNER
// =============================================

router.get("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        const isAdmin = req.user.role === "admin";

        const isOwner =
            req.user.role === "customer" &&
            req.user._id &&
            order.customerId &&
            order.customerId.toString() === req.user._id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this order."
            });
        }

        return res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        console.error("Get order error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch order."
        });
    }
});

// =============================================
// UPDATE ORDER STATUS - ADMIN ONLY
// PATCH /api/orders/:id/status
// =============================================

router.patch(
    "/:id/status",
    protect,
    adminOnly,
    async (req, res) => {
        try {
            const { orderStatus } = req.body;

            if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order ID."
                });
            }

            if (!allowedStatuses.includes(orderStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order status."
                });
            }

            const order = await Order.findByIdAndUpdate(
                req.params.id,
                { $set: { orderStatus } },
                { new: true, runValidators: true }
            );

            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Order status updated.",
                order
            });

        } catch (error) {
            console.error("Update order status error:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to update order status."
            });
        }
    }
);

module.exports = router;
