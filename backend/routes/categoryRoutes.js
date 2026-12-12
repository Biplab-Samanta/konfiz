
const express = require("express");
const mongoose = require("mongoose");

const Category = require("../models/Category.js");
const authRoutes = require("./auth");

const router = express.Router();

// =============================================
// ADMIN AUTHENTICATION
// =============================================

const { protectAuthRoute, requireAdmin } = authRoutes;

if (
    typeof protectAuthRoute !== "function" ||
    typeof requireAdmin !== "function"
) {
    throw new Error("Category routes: Authentication middleware is missing.");
}

// =============================================
// ADMIN PROTECTION HELPER
// =============================================

const adminOnly = [protectAuthRoute, requireAdmin];

// =============================================
// HELPER: ESCAPE REGEX
// =============================================

const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// =============================================
// GET ALL ACTIVE CATEGORIES
// PUBLIC: CUSTOMER + ADMIN
// GET /api/categories
// =============================================

router.get("/", async (req, res) => {
    try {
        const categories = await Category.find({
            isActive: true
        })
            .sort({ sortOrder: 1, name: 1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: categories.length,
            categories
        });

    } catch (error) {
        console.error("FETCH CATEGORIES ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch categories."
        });
    }
});

// =============================================
// ADD CATEGORY
// ADMIN ONLY
// POST /api/categories
// =============================================

router.post("/", ...adminOnly, async (req, res) => {
    try {
        const name = String(req.body?.name || "").trim();

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Category name is required."
            });
        }

        const existingCategory = await Category.findOne({
            name: {
                $regex: `^${escapeRegex(name)}$`,
                $options: "i"
            }
        });

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: "Category already exists."
            });
        }

        const category = await Category.create({
            name,
            subcategories: [],
            isActive: true
        });

        return res.status(201).json({
            success: true,
            message: "Category added successfully.",
            category
        });

    } catch (error) {
        console.error("ADD CATEGORY ERROR:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Category already exists."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to add category."
        });
    }
});

// =============================================
// DELETE CATEGORY
// ADMIN ONLY
// DELETE /api/categories/:id
// =============================================

router.delete("/:id", ...adminOnly, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID."
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        // TODO: Check product references before deletion.

        await category.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully."
        });

    } catch (error) {
        console.error("DELETE CATEGORY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete category."
        });
    }
});

// =============================================
// ADD SUBCATEGORY
// ADMIN ONLY
// POST /api/categories/:id/subcategories
// =============================================

router.post("/:id/subcategories", ...adminOnly, async (req, res) => {
    try {
        const { id } = req.params;
        const name = String(req.body?.name || "").trim();

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID."
            });
        }

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Subcategory name is required."
            });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        const exists = category.subcategories.some(
            item => item.name.trim().toLowerCase() === name.toLowerCase()
        );

        if (exists) {
            return res.status(409).json({
                success: false,
                message: "Subcategory already exists."
            });
        }

        category.subcategories.push({ name });

        await category.save();

        return res.status(201).json({
            success: true,
            message: "Subcategory added successfully.",
            category
        });

    } catch (error) {
        console.error("ADD SUBCATEGORY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to add subcategory."
        });
    }
});

// =============================================
// DELETE SUBCATEGORY
// ADMIN ONLY
// DELETE /api/categories/:id/subcategories/:subcategoryId
// =============================================

router.delete(
    "/:id/subcategories/:subcategoryId",
    ...adminOnly,
    async (req, res) => {
        try {
            const { id, subcategoryId } = req.params;

            if (
                !mongoose.Types.ObjectId.isValid(id) ||
                !mongoose.Types.ObjectId.isValid(subcategoryId)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category or subcategory ID."
                });
            }

            const category = await Category.findById(id);

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: "Category not found."
                });
            }

            const subcategory = category.subcategories.id(subcategoryId);

            if (!subcategory) {
                return res.status(404).json({
                    success: false,
                    message: "Subcategory not found."
                });
            }

            subcategory.deleteOne();

            await category.save();

            return res.status(200).json({
                success: true,
                message: "Subcategory deleted successfully.",
                category
            });

        } catch (error) {
            console.error("DELETE SUBCATEGORY ERROR:", error);

            return res.status(500).json({
                success: false,
                message: "Unable to delete subcategory."
            });
        }
    }
);

module.exports = router;
