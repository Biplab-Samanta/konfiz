
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        // Basic product information
        name: {
            type: String,
            required: true,
            trim: true
        },

        sku: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true
        },
        gstRate: {
            type: Number,
            required: true,
            default: 18,
            min: 0,
            max: 100
        },

        // Category information
        category: {
            type: String,
            trim: true,
            default: ""
        },

        categoryId: {
            type: String,
            default: ""
        },

        // Subcategory information
        subcategory: {
            type: String,
            trim: true,
            default: ""
        },

        subcategoryIds: {
            type: [String],
            default: []
        },

        // Inventory information
        stock: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    {
        strict: false,
        timestamps: true,
        collection: "products"
    }
);

const Product =
    mongoose.models.Product ||
    mongoose.model("Product", productSchema);

module.exports = Product;
