
const express = require("express");
const mongoose = require("mongoose");
const Coupon = require("../models/coupon");

const router = express.Router();

// GET ALL COUPONS
router.get("/", async (req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            coupons
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// CREATE COUPON
router.post("/", async (req, res) => {
    try {
        const {
            code,
            name,
            type,
            discountType,
            discountValue,
            minimumOrderValue,
            maximumDiscount,
            startDate,
            expiryDate,
            maximumUsage,
            usagePerCustomer,
            influencerName,
            location,
            customerName,
            customerId,
            description,
            status
        } = req.body;

        const normalizedCode = String(code || "").trim().toUpperCase();

        if (!normalizedCode || !name || !startDate || !expiryDate) {
            return res.status(400).json({
                success: false,
                message: "Required coupon fields are missing."
            });
        }

        if (!/^[A-Z0-9_-]+$/.test(normalizedCode)) {
            return res.status(400).json({
                success: false,
                message: "Coupon code can contain only letters, numbers, hyphens and underscores."
            });
        }

        const value = Number(discountValue);

        if (!Number.isFinite(value) || value <= 0) {
            return res.status(400).json({
                success: false,
                message: "Discount value must be greater than zero."
            });
        }

        if (
            discountType === "percentage" &&
            value > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Percentage discount cannot exceed 100."
            });
        }

        if (
            new Date(expiryDate) < new Date(startDate)
        ) {
            return res.status(400).json({
                success: false,
                message: "Expiry date must be after start date."
            });
        }

        const existing = await Coupon.findOne({
            code: normalizedCode
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "This coupon code already exists."
            });
        }

        const coupon = await Coupon.create({
            code: normalizedCode,
            name,
            type,
            discountType,
            discountValue: value,
            minimumOrderValue: Number(minimumOrderValue || 0),
            maximumDiscount: maximumDiscount === "" || maximumDiscount == null
                ? null
                : Number(maximumDiscount),
            startDate,
            expiryDate,
            maximumUsage: maximumUsage === "" || maximumUsage == null
                ? null
                : Number(maximumUsage),
            usagePerCustomer: Number(usagePerCustomer || 1),
            influencerName,
            location,
            customerName,
            customerId,
            description,
            status
        });

        res.status(201).json({
            success: true,
            message: "Coupon created successfully",
            coupon
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// UPDATE COUPON
router.put("/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid coupon ID"
            });
        }

        const updates = { ...req.body };

        if (updates.code) {
            updates.code = updates.code.trim().toUpperCase();
        }

        // Do not allow editing historical usage figures.
        delete updates.usedCount;
        delete updates.totalBusiness;

        const coupon = await Coupon.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found"
            });
        }

        res.json({
            success: true,
            message: "Coupon updated successfully",
            coupon
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// ACTIVATE / DEACTIVATE
router.patch("/:id/status", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid coupon ID"
            });
        }

        const { status } = req.body;

        if (!["active", "inactive"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status"
            });
        }

        const coupon = await Coupon.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found"
            });
        }

        res.json({
            success: true,
            coupon
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE COUPON
router.delete("/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid coupon ID"
            });
        }

        const coupon = await Coupon.findById(req.params.id);

        if (!coupon) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found"
            });
        }

        if (coupon.usedCount > 0) {
            return res.status(409).json({
                success: false,
                message: "This coupon has already been used. Deactivate it instead of deleting it."
            });
        }

        await coupon.deleteOne();

        res.json({
            success: true,
            message: "Coupon deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
