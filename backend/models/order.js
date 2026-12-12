
const mongoose = require("mongoose");

// =============================================
// ORDER ITEM SCHEMA
// =============================================

const orderItemSchema = new mongoose.Schema({

    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product"
    },

    image: {
        type: String,
        default: ""
    },

    itemName: {
        type: String,
        required: true
    },

    sku: {
        type: String,
        default: ""
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    unitPrice: {
        type: Number,
        required: true
    },

    basicAmount: {
        type: Number,
        required: true
    },

    gstRate: {
        type: Number,
        default: 0
    },

    taxAmount: {
        type: Number,
        default: 0
    },

    total: {
        type: Number,
        required: true
    }

}, { _id: false });


// =============================================
// MAIN ORDER SCHEMA
// =============================================

const orderSchema = new mongoose.Schema({

    // =========================================
    // ORDER INFORMATION
    // =========================================

    orderId: {
        type: String,
        required: true,
        unique: true
    },


    // INVOICE INFORMATION
    invoiceNumber: {
        type: String,
        default: ""
    },

    invoiceFileId: {
        type: mongoose.Schema.Types.ObjectId,
        default: null
    },

    invoiceFileName: {
        type: String,
        default: ""
    },

    invoiceGeneratedAt: {
        type: Date,
        default: null
    },

    invoiceStatus: {
        type: String,
        enum: ["pending", "generated", "failed"],
        default: "pending"
    },

    // =========================================
    // CUSTOMER INFORMATION
    // =========================================

    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer"
    },

    customerName: {
        type: String,
        required: true
    },

    phoneNumber: {
        type: String,
        required: true
    },

    email: {
        type: String,
        default: ""
    },

    customerGSTIN: {
        type: String,
        default: ""
    },


    // =========================================
    // DELIVERY / BILLING ADDRESS
    // =========================================

    address: {
        type: String,
        required: true
    },

    city: {
        type: String,
        required: true
    },

    state: {
        type: String,
        required: true
    },

    country: {
        type: String,
        default: "India"
    },

    pincode: {
        type: String,
        default: ""
    },


    // =========================================
    // ORDER PRODUCTS
    // =========================================

    items: {
        type: [orderItemSchema],
        required: true
    },


    // =========================================
    // PRICE AND GST INFORMATION
    // =========================================

    basicAmount: {
        type: Number,
        required: true
    },

    productTax: {
        type: Number,
        default: 0
    },

    shippingPrice: {
        type: Number,
        default: 0
    },

    shippingTax: {
        type: Number,
        default: 0
    },

    discount: {
        type: Number,
        default: 0
    },

    couponCode: {
        type: String,
        default: ""
    },

    total: {
        type: Number,
        required: true
    },


    // =========================================
    // PAYMENT INFORMATION
    // =========================================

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

    razorpayOrderId: {
        type: String,
        default: ""
    },

    razorpayPaymentId: {
        type: String,
        default: ""
    },


    // =========================================
    // ORDER STATUS
    // =========================================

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


    // =========================================
    // ORDER DATE
    // =========================================

    orderDate: {
        type: Date,
        default: Date.now
    }

}, {
    timestamps: true
});


// =============================================
// EXPORT MODEL
// =============================================

module.exports = mongoose.model("Order", orderSchema);
