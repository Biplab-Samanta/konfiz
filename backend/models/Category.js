
const mongoose = require("mongoose");

// =============================================
// SUBCATEGORY SCHEMA
// =============================================

const subcategorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

// =============================================
// CATEGORY SCHEMA
// =============================================

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        subcategories: {
            type: [subcategorySchema],
            default: []
        },

        isActive: {
            type: Boolean,
            default: true
        },

        sortOrder: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

// =============================================
// CATEGORY INDEX
// =============================================

categorySchema.index(
    { name: 1 },
    { unique: true }
);

// =============================================
// EXPORT MODEL
// =============================================

const Category =
    mongoose.models.Category ||
    mongoose.model("Category", categorySchema);

module.exports = Category;
