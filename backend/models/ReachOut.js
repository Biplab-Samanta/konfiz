const mongoose = require("mongoose");

const reachOutSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            maxlength: 150
        },

        phone: {
            type: String,
            trim: true,
            maxlength: 20,
            default: ""
        },

        subject: {
            type: String,
            default: "General Enquiry"
        },

        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 3000
        },

        status: {
            type: String,
            enum: ["New", "Contacted", "Resolved"],
            default: "New"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("ReachOut", reachOutSchema);