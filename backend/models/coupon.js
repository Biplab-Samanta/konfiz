
const mongoose = require("mongoose");

const couponSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        type: {
            type: String,
            enum: [
                "Launch",
                "Influencer",
                "Location",
                "Customer Request",
                "Festival",
                "General"
            ],
            required: true
        },

        discountType: {
            type: String,
            enum: ["percentage", "fixed"],
            required: true
        },

        discountValue: {
            type: Number,
            required: true,
            min: 0.01
        },

        minimumOrderValue: {
            type: Number,
            default: 0
        },

        maximumDiscount: {
            type: Number,
            default: null
        },

        startDate: {
            type: Date,
            required: true
        },

        expiryDate: {
            type: Date,
            required: true
        },

        maximumUsage: {
            type: Number,
            default: null
        },

        usagePerCustomer: {
            type: Number,
            default: 1
        },

        usedCount: {
            type: Number,
            default: 0
        },

        totalBusiness: {
            type: Number,
            default: 0
        },

        influencerName: String,
        location: String,
        customerName: String,
        customerId: String,
        description: String,

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

couponSchema.index({ code: 1 }, { unique: true });

module.exports = mongoose.model("Coupon", couponSchema);
