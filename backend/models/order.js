
const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product"
    },
    image: {
        type: String,
        default: ""
    },
    itemName: { type: String, required: true },
    sku: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },

    unitPrice: { type: Number, required: true },
    basicAmount: { type: Number, required: true },

    gstRate: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },

    total: { type: Number, required: true }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    orderId: {
        type: String,
        required: true,
        unique: true
    },

    invoiceNumber: { type: String, default: "" },

    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer"
    },

    customerName: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    email: { type: String, default: "" },
    customerGSTIN: { type: String, default: "" },

    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, default: "India" },
    pincode: { type: String, default: "" },

    items: {
        type: [orderItemSchema],
        required: true
    },

    basicAmount: { type: Number, required: true },
    productTax: { type: Number, default: 0 },

    shippingPrice: { type: Number, default: 0 },
    shippingTax: { type: Number, default: 0 },

    discount: { type: Number, default: 0 },
    couponCode: { type: String, default: "" },

    total: { type: Number, required: true },

    paymentMethod: {
        type: String,
        enum: ["cod", "razorpay"],
        required: true
    },

    paymentStatus: {
        type: String,
        enum: ["pending", "paid", "failed"],
        default: "pending"
    },

    orderStatus: {
        type: String,
        enum: [
            "placed",
            "confirmed",
            "processing",
            "shipped",
            "delivered",
            "cancelled"
        ],
        default: "placed"
    },

    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" },

    orderDate: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
