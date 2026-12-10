
const express = require("express");
const multer = require("multer");
const Franchise = require("../models/franchise.js");
const auth = require("./auth");

const router = express.Router();

// MULTER CONFIGURATION

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 2 * 1024 * 1024, // 2 MB per image
        files: 4
    },
    fileFilter: (req, file, callback) => {
        const allowedTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return callback(
                new Error("Only JPG, PNG and WEBP images are allowed.")
            );
        }

        callback(null, true);
    }
});

// PUBLIC: SUBMIT FRANCHISE APPLICATION
// POST /api/franchise

router.post(
    "/",
    upload.array("locationImages", 4),
    async (req, res) => {
        try {
            const {
                firstName,
                lastName,
                email,
                mobile,
                city,
                state,
                pinCode,
                occupation,
                businessExperience,
                businessDetails,
                locationAvailable,
                shopArea,
                proposedCity,
                address,
                investment,
                startDate,
                consent
            } = req.body;

            // Validate required fields
            const requiredFields = {
                firstName,
                lastName,
                email,
                mobile,
                city,
                state,
                pinCode,
                occupation,
                businessExperience,
                locationAvailable,
                proposedCity,
                investment,
                startDate
            };

            const missingFields = Object.entries(requiredFields)
                .filter(([key, value]) => {
                    return !String(value || "").trim();
                })
                .map(([key]) => key);

            if (missingFields.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: "Please fill all required fields.",
                    missingFields
                });
            }

            // Validate consent
            if (String(consent) !== "true") {
                return res.status(400).json({
                    success: false,
                    message: "Please accept the terms and conditions."
                });
            }

            // Validate business experience
            if (!["Yes", "No"].includes(businessExperience)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid business experience selection."
                });
            }

            // Validate location availability
            if (!["Yes", "No"].includes(locationAvailable)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid location availability selection."
                });
            }

            // Validate email
            const validEmail =
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

            if (!validEmail) {
                return res.status(400).json({
                    success: false,
                    message: "Please enter a valid email address."
                });
            }

            // Validate date
            const parsedStartDate = new Date(startDate);

            if (Number.isNaN(parsedStartDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid start date."
                });
            }

            // Validate shop area
            let parsedShopArea = null;

            if (shopArea !== undefined && shopArea !== "") {
                parsedShopArea = Number(shopArea);

                if (
                    !Number.isFinite(parsedShopArea) ||
                    parsedShopArea < 0
                ) {
                    return res.status(400).json({
                        success: false,
                        message: "Please provide a valid shop area."
                    });
                }
            }

            // Convert images into base64 data URLs
            const locationImages = (req.files || []).map(file => {
                const base64 = file.buffer.toString("base64");

                return `data:${file.mimetype};base64,${base64}`;
            });

            // Create application
            const application = new Franchise({
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: email.trim().toLowerCase(),
                mobile: mobile.trim(),
                city: city.trim(),
                state: state.trim(),
                pinCode: pinCode.trim(),
                occupation: occupation.trim(),

                businessExperience,

                businessDetails: businessDetails || "",

                locationAvailable,

                shopArea: parsedShopArea,

                proposedCity: proposedCity.trim(),

                address: address || "",

                locationImages,

                investment,

                startDate: parsedStartDate,

                consent: true
            });

            await application.save();

            return res.status(201).json({
                success: true,
                message: "Your franchise application has been submitted successfully.",
                applicationId: application._id
            });

        } catch (error) {
            console.error("Franchise submission error:", error);

            return res.status(500).json({
                success: false,
                message: error.message || "Unable to submit application."
            });
        }
    }
);

// =============================================
// ADMIN: GET ALL APPLICATIONS
// GET /api/franchise
// =============================================

router.get(
    "/",
    auth.protectAuthRoute,
    auth.requireAdmin,
    async (req, res) => {
        try {
            const applications = await Franchise.find()
                .sort({ createdAt: -1 });

            return res.status(200).json({
                success: true,
                count: applications.length,
                applications
            });

        } catch (error) {
            console.error(
                "Fetch franchise applications error:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Unable to fetch franchise applications."
            });
        }
    }
);

// =============================================
// ADMIN: GET SINGLE APPLICATION
// GET /api/franchise/:id
// =============================================

router.get(
    "/:id",
    auth.protectAuthRoute,
    auth.requireAdmin,
    async (req, res) => {
        try {
            const application = await Franchise.findById(
                req.params.id
            );

            if (!application) {
                return res.status(404).json({
                    success: false,
                    message: "Franchise application not found."
                });
            }

            return res.status(200).json({
                success: true,
                application
            });

        } catch (error) {
            console.error(
                "Fetch franchise application error:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Unable to fetch application."
            });
        }
    }
);

// =============================================
// ADMIN: UPDATE APPLICATION STATUS
// PATCH /api/franchise/:id/status
// =============================================

router.patch(
    "/:id/status",
    auth.protectAuthRoute,
    auth.requireAdmin,
    async (req, res) => {
        try {
            const { status, adminRemarks } = req.body;

            const allowedStatuses = [
                "Pending",
                "Contacted",
                "Under Review",
                "Approved",
                "Rejected"
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid application status."
                });
            }

            const application = await Franchise.findByIdAndUpdate(
                req.params.id,
                {
                    status,
                    ...(adminRemarks !== undefined && {
                        adminRemarks
                    })
                },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!application) {
                return res.status(404).json({
                    success: false,
                    message: "Franchise application not found."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Application updated successfully.",
                application
            });

        } catch (error) {
            console.error(
                "Update franchise status error:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Unable to update application."
            });
        }
    }
);

// =============================================
// ADMIN: DELETE APPLICATION
// DELETE /api/franchise/:id
// =============================================

router.delete(
    "/:id",
    auth.protectAuthRoute,
    auth.requireAdmin,
    async (req, res) => {
        try {
            const application = await Franchise.findByIdAndDelete(
                req.params.id
            );

            if (!application) {
                return res.status(404).json({
                    success: false,
                    message: "Franchise application not found."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Franchise application deleted successfully."
            });

        } catch (error) {
            console.error(
                "Delete franchise application error:",
                error
            );

            return res.status(500).json({
                success: false,
                message: "Unable to delete application."
            });
        }
    }
);

// =============================================
// MULTER ERROR HANDLER
// =============================================

router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.message || "File upload error."
        });
    }

    next();
});

module.exports = router;
