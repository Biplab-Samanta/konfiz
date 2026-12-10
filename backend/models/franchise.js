
const mongoose = require("mongoose");

const franchiseSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: true,
            trim: true
        },

        lastName: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true
        },

        mobile: {
            type: String,
            required: true,
            trim: true
        },

        city: {
            type: String,
            required: true,
            trim: true
        },

        state: {
            type: String,
            required: true,
            trim: true
        },

        pinCode: {
            type: String,
            required: true,
            trim: true
        },

        occupation: {
            type: String,
            required: true,
            trim: true
        },

        businessExperience: {
            type: String,
            enum: ["Yes", "No"],
            required: true
        },

        businessDetails: {
            type: String,
            default: ""
        },

        locationAvailable: {
            type: String,
            enum: ["Yes", "No"],
            required: true
        },

        shopArea: {
            type: Number,
            default: null
        },

        proposedCity: {
            type: String,
            required: true,
            trim: true
        },

        address: {
            type: String,
            default: ""
        },

        locationImages: {
            type: [String],
            default: []
        },

        investment: {
            type: String,
            required: true
        },

        startDate: {
            type: Date,
            required: true
        },

        consent: {
            type: Boolean,
            required: true
        },

        status: {
            type: String,
            enum: [
                "Pending",
                "Contacted",
                "Under Review",
                "Approved",
                "Rejected"
            ],
            default: "Pending"
        },

        adminRemarks: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Franchise", franchiseSchema);
