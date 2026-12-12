
const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");
const PDFDocument = require("pdfkit");

const Order = require("../models/order");
const { protect, adminOnly } = require("../middleware/authmiddleware");

const router = express.Router();

// =============================================
// CONFIGURATION
// =============================================

const INVOICE_BUCKET = "invoices";
const SUPPLIER_STATE = "West Bengal";

const ALLOWED_STATUSES = [
    "placed",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled"
];

const ALLOWED_PAYMENT_METHODS = ["cod", "razorpay"];
const ALLOWED_PAYMENT_STATUSES = ["pending", "paid", "failed"];

// =============================================
// COMMON HELPERS
// =============================================

const toNumber = (value, fallback = 0) => {
    if (value === null || value === undefined || value === "") {
        return fallback;
    }

    const number = Number(value);
    return Number.isFinite(number) ? number : fallback;
};

const roundMoney = (value) =>
    Math.round((toNumber(value) + Number.EPSILON) * 100) / 100;

const safeText = (value, fallback = "") =>
    value === null || value === undefined ? fallback : String(value);

const formatMoney = (value) =>
    `Rs. ${roundMoney(value).toFixed(2)}`;

const isValidObjectId = (id) =>
    mongoose.Types.ObjectId.isValid(id);

const isValidDate = (value) =>
    !Number.isNaN(new Date(value).getTime());

const escapeRegex = (value) =>
    String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const generateOrderId = () =>
    `KON-${Date.now()}-${crypto.randomInt(1000, 10000)}`;

const getFinancialYear = (date = new Date()) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const startYear = month >= 3 ? year : year - 1;

    return `${startYear}-${String(startYear + 1).slice(-2)}`;
};

const generateInvoiceNumber = (order) => {
    const suffix = safeText(order.orderId).slice(-8).toUpperCase();

    return `KONFIZ/${getFinancialYear(order.orderDate)}/${suffix}`;
};

const isIntraStateOrder = (state) =>
    safeText(state).trim().toLowerCase() ===
    SUPPLIER_STATE.toLowerCase();

const formatDate = (date) =>
    new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    }).format(new Date(date));

// =============================================
// NORMALIZE CHECKOUT ITEMS
//
// IMPORTANT:
// Checkout calculates GST.
// Backend only receives and stores those values.
// Product prices are GST-exclusive.
// =============================================

const normalizeItems = (items) => {
    if (!Array.isArray(items) || items.length === 0) {
        throw new Error("At least one order item is required.");
    }

    return items.map((item) => {
        if (!item || typeof item !== "object") {
            throw new Error("Invalid order item.");
        }

        const quantity = toNumber(item.quantity);

        const unitPrice = roundMoney(
            item.unitPrice ?? item.price
        );

        const basicAmount = roundMoney(
            item.basicAmount ?? unitPrice * quantity
        );

        const gstRate = toNumber(item.gstRate);
        const taxAmount = roundMoney(item.taxAmount);

        const total = roundMoney(
            item.total ?? basicAmount + taxAmount
        );

        const itemName =
            safeText(item.itemName) ||
            safeText(item.productName) ||
            safeText(item.name) ||
            "Product";

        if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            unitPrice < 0 ||
            basicAmount < 0 ||
            gstRate < 0 ||
            gstRate > 100 ||
            taxAmount < 0 ||
            total < 0
        ) {
            throw new Error(`Invalid order details for ${itemName}.`);
        }

        let image =
            item.image ||
            item.imageUrl ||
            item.productImage ||
            item.thumbnail ||
            item.img ||
            item.images?.[0] ||
            item.product?.image ||
            item.product?.imageUrl ||
            item.product?.images?.[0] ||
            "";

        if (image && typeof image === "object") {
            image =
                image.url ||
                image.secure_url ||
                image.src ||
                "";
        }

        return {
            productId: isValidObjectId(item.productId)
                ? item.productId
                : undefined,

            image: typeof image === "string" ? image : "",

            itemName,
            sku: safeText(item.sku),

            quantity,
            unitPrice,
            basicAmount,
            gstRate,
            taxAmount,
            total
        };
    });
};

// =============================================
// GRIDFS
// =============================================

const getInvoiceBucket = () => {
    if (
        mongoose.connection.readyState !== 1 ||
        !mongoose.connection.db
    ) {
        throw new Error("MongoDB connection is not ready.");
    }

    return new mongoose.mongo.GridFSBucket(
        mongoose.connection.db,
        { bucketName: INVOICE_BUCKET }
    );
};

const deleteInvoiceFile = async (fileId) => {
    if (!fileId) return;

    try {
        await getInvoiceBucket().delete(fileId);
    } catch (error) {
        console.error("Invoice cleanup error:", error.message);
    }
};

// =============================================
// INVOICE GST BREAKDOWN
//
// Does not calculate GST.
// Splits the GST amounts received from checkout.
// =============================================

const getInvoiceTaxBreakdown = (order) => {
    const intraState = isIntraStateOrder(order.state);

    const productTax = roundMoney(order.productTax);
    const shippingTax = roundMoney(order.shippingTax);

    const productCGST = intraState
        ? roundMoney(productTax / 2)
        : 0;

    const shippingCGST = intraState
        ? roundMoney(shippingTax / 2)
        : 0;

    return {
        intraState,

        productCGST,
        productSGST: intraState
            ? roundMoney(productTax - productCGST)
            : 0,
        productIGST: intraState ? 0 : productTax,

        shippingCGST,
        shippingSGST: intraState
            ? roundMoney(shippingTax - shippingCGST)
            : 0,
        shippingIGST: intraState ? 0 : shippingTax
    };
};

// =============================================
// PDF INVOICE GENERATION
// =============================================

const generateAndStoreInvoice = async (order) => {
    const bucket = getInvoiceBucket();

    const invoiceNumber = generateInvoiceNumber(order);
    const fileName = `invoice-${order.orderId}.pdf`;

    const uploadStream = bucket.openUploadStream(fileName, {
        contentType: "application/pdf",
        metadata: {
            orderId: order.orderId,
            orderObjectId: order._id,
            invoiceNumber
        }
    });

    const doc = new PDFDocument({
        size: "A4",
        margin: 45
    });

    const uploadPromise = new Promise((resolve, reject) => {
        uploadStream.once("finish", () => resolve(uploadStream.id));
        uploadStream.once("error", reject);
        doc.once("error", reject);
    });

    try {
        doc.pipe(uploadStream);

        // =====================================
        // SUPPLIER DETAILS
        // =====================================

        const supplierName =
            process.env.KONFIZ_LEGAL_NAME || "KONFiZ";

        const supplierGSTIN =
            process.env.KONFIZ_GSTIN || "";

        const supplierAddress =
            process.env.KONFIZ_REGISTERED_ADDRESS || "";

        doc
            .font("Helvetica-Bold")
            .fontSize(23)
            .text("KONFiZ", { align: "center" });

        doc
            .font("Helvetica")
            .fontSize(10)
            .text("ICE CREAM & HAPPINESS", { align: "center" });

        doc.moveDown();

        doc
            .font("Helvetica-Bold")
            .fontSize(16)
            .text("TAX INVOICE", { align: "center" });

        doc.moveDown();

        doc.font("Helvetica-Bold").fontSize(10).text(supplierName);
        doc.font("Helvetica").text(supplierAddress || "Registered business address");

        if (supplierGSTIN) {
            doc.text(`GSTIN: ${supplierGSTIN}`);
        }

        doc.moveDown();

        // =====================================
        // INVOICE DETAILS
        // =====================================

        doc
            .font("Helvetica-Bold")
            .text(`Invoice Number: ${generateInvoiceNumber(order)}`);

        doc
            .font("Helvetica")
            .text(`Invoice Date: ${formatDate(order.invoiceGeneratedAt || new Date())}`)
            .text(`Order ID: ${order.orderId}`)
            .text(`Order Date: ${formatDate(order.orderDate)}`);

        doc.moveDown();

        // =====================================
        // CUSTOMER DETAILS
        // =====================================

        doc.font("Helvetica-Bold").text("BILL TO");

        doc
            .font("Helvetica")
            .text(safeText(order.customerName, "Customer"))
            .text(safeText(order.address))
            .text(
                `${safeText(order.city)}, ${safeText(order.state)} - ${safeText(order.pincode)}`
            )
            .text(safeText(order.country, "India"))
            .text(`Phone: ${safeText(order.phoneNumber)}`);

        if (order.email) {
            doc.text(`Email: ${order.email}`);
        }

        if (order.customerGSTIN) {
            doc.text(`Customer GSTIN: ${order.customerGSTIN}`);
        }

        doc.moveDown();

        // =====================================
        // PRODUCT TABLE
        // =====================================

        const columns = {
            item: 45,
            qty: 195,
            taxable: 220,
            rate: 300,
            tax: 345,
            total: 415
        };

        const drawTableHeader = () => {
            const y = doc.y;

            doc.font("Helvetica-Bold").fontSize(8);

            doc.text("Product", columns.item, y, { width: 145 });
            doc.text("Qty", columns.qty, y, { width: 20 });
            doc.text("Taxable", columns.taxable, y, { width: 75 });
            doc.text("GST %", columns.rate, y, { width: 40 });
            doc.text("GST Amt.", columns.tax, y, { width: 65 });
            doc.text("Total", columns.total, y, { width: 95 });

            doc
                .moveTo(45, y + 17)
                .lineTo(550, y + 17)
                .stroke();

            doc.y = y + 24;
        };

        drawTableHeader();

        doc.font("Helvetica").fontSize(8);

        order.items.forEach((item) => {
            const name = safeText(item.itemName, "Product");

            const nameHeight = doc.heightOfString(name, {
                width: 145
            });

            const rowHeight = Math.max(28, nameHeight + 8);

            if (doc.y + rowHeight > 720) {
                doc.addPage();
                drawTableHeader();
                doc.font("Helvetica").fontSize(8);
            }

            const y = doc.y;

            doc.text(name, columns.item, y, { width: 145 });
            doc.text(String(item.quantity), columns.qty, y);
            doc.text(formatMoney(item.basicAmount), columns.taxable, y);
            doc.text(`${toNumber(item.gstRate)}%`, columns.rate, y);
            doc.text(formatMoney(item.taxAmount), columns.tax, y);
            doc.text(formatMoney(item.total), columns.total, y, {
                width: 95
            });

            doc.y = y + rowHeight;
        });

        doc.moveDown();

        // =====================================
        // GST SUMMARY
        // =====================================

        const tax = getInvoiceTaxBreakdown(order);

        const drawTotal = (label, value, bold = false) => {
            if (doc.y > 735) {
                doc.addPage();
            }

            const y = doc.y;

            doc
                .font(bold ? "Helvetica-Bold" : "Helvetica")
                .fontSize(9);

            doc.text(label, 340, y, { width: 125 });

            doc.text(formatMoney(value), 465, y, {
                width: 85,
                align: "right"
            });

            doc.y = y + 16;
        };

        drawTotal("Product Taxable Amount", order.basicAmount);

        if (tax.intraState) {
            drawTotal("Product CGST", tax.productCGST);
            drawTotal("Product SGST", tax.productSGST);
        } else {
            drawTotal("Product IGST", tax.productIGST);
        }

        drawTotal("Shipping Price", order.shippingPrice);

        if (tax.intraState) {
            drawTotal("Shipping CGST", tax.shippingCGST);
            drawTotal("Shipping SGST", tax.shippingSGST);
        } else {
            drawTotal("Shipping IGST", tax.shippingIGST);
        }

        drawTotal("Discount", -toNumber(order.discount));

        doc.moveDown(0.4);
        drawTotal("GRAND TOTAL", order.total, true);

        // =====================================
        // PAYMENT DETAILS
        // =====================================

        doc.moveDown();

        doc
            .font("Helvetica-Bold")
            .fontSize(10)
            .text("PAYMENT DETAILS");

        doc
            .font("Helvetica")
            .fontSize(9)
            .text(`Payment Method: ${safeText(order.paymentMethod).toUpperCase()}`)
            .text(`Payment Status: ${safeText(order.paymentStatus).toUpperCase()}`);

        if (order.razorpayPaymentId) {
            doc.text(`Payment ID: ${order.razorpayPaymentId}`);
        }

        // =====================================
        // FOOTER
        // =====================================

        doc.moveDown(2);

        doc
            .font("Helvetica-Bold")
            .fontSize(10)
            .text("Thank you for choosing KONFiZ!", {
                align: "center"
            });

        doc
            .font("Helvetica")
            .fontSize(8)
            .text("This is a computer-generated invoice.", {
                align: "center"
            });

        doc.end();

        const fileId = await uploadPromise;

        return {
            invoiceNumber,
            invoiceFileId: fileId,
            invoiceFileName: fileName,
            invoiceGeneratedAt: new Date(),
            invoiceStatus: "generated"
        };

    } catch (error) {
        if (!doc.destroyed) {
            doc.destroy();
        }

        if (!uploadStream.destroyed) {
            uploadStream.destroy();
        }

        throw error;
    }
};

// =============================================
// GET ALL ORDERS - ADMIN
// GET /api/orders
// =============================================

router.get("/", protect, adminOnly, async (req, res) => {
    try {
        const {
            search,
            startDate,
            endDate,
            status,
            paymentStatus
        } = req.query;

        const filter = {};

        if (status) {
            if (!ALLOWED_STATUSES.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid order status filter."
                });
            }

            filter.orderStatus = status;
        }

        if (paymentStatus) {
            if (!ALLOWED_PAYMENT_STATUSES.includes(paymentStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid payment status filter."
                });
            }

            filter.paymentStatus = paymentStatus;
        }

        if (startDate || endDate) {
            filter.orderDate = {};

            if (startDate) {
                if (!isValidDate(startDate)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid start date."
                    });
                }

                filter.orderDate.$gte = new Date(startDate);
            }

            if (endDate) {
                if (!isValidDate(endDate)) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid end date."
                    });
                }

                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                filter.orderDate.$lte = end;
            }
        }

        if (search && String(search).trim()) {
            const regex = new RegExp(
                escapeRegex(String(search).trim()),
                "i"
            );

            filter.$or = [
                { orderId: regex },
                { invoiceNumber: regex },
                { customerName: regex },
                { phoneNumber: regex },
                { "items.itemName": regex },
                { "items.sku": regex }
            ];
        }

        const orders = await Order.find(filter)
            .sort({ orderDate: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Fetch all orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch orders."
        });
    }
});

// =============================================
// GET CUSTOMER ORDERS
// GET /api/orders/my-orders
// =============================================

router.get("/my-orders", protect, async (req, res) => {
    try {
        if (req.user.role !== "customer" || !req.user._id) {
            return res.status(403).json({
                success: false,
                message: "Customer login required."
            });
        }

        const orders = await Order.find({
            customerId: req.user._id
        })
            .populate("items.productId", "name image images")
            .sort({ orderDate: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            count: orders.length,
            orders
        });

    } catch (error) {
        console.error("Fetch customer orders error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your orders."
        });
    }
});

// =============================================
// CREATE ORDER + AUTOMATIC INVOICE
// POST /api/orders
// =============================================

router.post("/", protect, async (req, res) => {
    let order;

    try {
        if (req.user.role !== "customer" || !req.user._id) {
            return res.status(403).json({
                success: false,
                message: "Customer login required to place an order."
            });
        }

        const body = req.body || {};
        const customer = body.customer || {};

        const address = body.address || customer.address;
        const city = body.city || customer.city;
        const state = body.state || customer.state;
        const country = body.country || customer.country || "India";
        const pincode = String(
            body.pincode || customer.pincode || ""
        ).trim();

        if (!address || !city || !state || !pincode) {
            return res.status(400).json({
                success: false,
                message: "Complete delivery address is required."
            });
        }

        if (!/^\d{6}$/.test(pincode)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 6-digit pincode."
            });
        }

        if (!ALLOWED_PAYMENT_METHODS.includes(body.paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method."
            });
        }

        // =====================================
        // CHECKOUT GST VALUES
        //
        // No GST recalculation here.
        // Save the exact GST values received.
        // =====================================

        const items = normalizeItems(body.items);

        const itemBasicAmount = roundMoney(
            items.reduce((sum, item) => sum + item.basicAmount, 0)
        );

        const itemTaxAmount = roundMoney(
            items.reduce((sum, item) => sum + item.taxAmount, 0)
        );

        const basicAmount = roundMoney(
            body.basicAmount ?? body.subtotal ?? itemBasicAmount
        );

        const productTax = roundMoney(
            body.productTax ?? body.tax ?? itemTaxAmount
        );

        const shippingPrice = roundMoney(body.shippingPrice);
        const shippingTax = roundMoney(body.shippingTax);
        const discount = roundMoney(body.discount);

        if (
            basicAmount < 0 ||
            productTax < 0 ||
            shippingPrice < 0 ||
            shippingTax < 0 ||
            discount < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid order amount."
            });
        }

        // Use checkout grand total when provided.
        // Fallback is only for older checkout payloads.
        const calculatedTotal = roundMoney(
            basicAmount +
            productTax +
            shippingPrice +
            shippingTax -
            discount
        );

        const total = roundMoney(
            body.total ??
            body.grandTotal ??
            body.totalAmount ??
            calculatedTotal
        );

        if (total <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid order total."
            });
        }

        // =====================================
        // RAZORPAY SIGNATURE VERIFICATION
        // =====================================

        let paymentStatus = "pending";
        let razorpayOrderId = "";
        let razorpayPaymentId = "";

        if (body.paymentMethod === "razorpay") {
            const {
                razorpayOrderId: rpOrderId,
                razorpayPaymentId: rpPaymentId,
                razorpaySignature
            } = body;

            const secret = process.env.RAZORPAY_KEY_SECRET;

            if (
                !secret ||
                !rpOrderId ||
                !rpPaymentId ||
                !razorpaySignature
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Verified Razorpay payment details are required."
                });
            }

            const expectedSignature = crypto
                .createHmac("sha256", secret)
                .update(`${rpOrderId}|${rpPaymentId}`)
                .digest("hex");

            const receivedSignature = Buffer.from(
                String(razorpaySignature),
                "hex"
            );

            const expectedBuffer = Buffer.from(
                expectedSignature,
                "hex"
            );

            if (
                receivedSignature.length !== expectedBuffer.length ||
                expectedBuffer.length === 0 ||
                !crypto.timingSafeEqual(
                    expectedBuffer,
                    receivedSignature
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Razorpay payment verification failed."
                });
            }

            paymentStatus = "paid";
            razorpayOrderId = rpOrderId;
            razorpayPaymentId = rpPaymentId;
        }

        // =====================================
        // SAVE ORDER
        // =====================================

        order = await Order.create({
            orderId: generateOrderId(),

            invoiceNumber: "",
            invoiceFileId: null,
            invoiceFileName: "",
            invoiceGeneratedAt: null,
            invoiceStatus: "pending",

            customerId: req.user._id,

            customerName:
                req.user.name || customer.name || "Customer",

            phoneNumber:
                req.user.mobile ||
                req.user.phoneNumber ||
                customer.mobile ||
                customer.phone ||
                "",

            email: req.user.email || customer.email || "",
            customerGSTIN: safeText(body.customerGSTIN),

            address,
            city,
            state,
            country,
            pincode,

            items,

            // Values received from checkout.
            basicAmount,
            productTax,
            shippingPrice,
            shippingTax,
            discount,

            couponCode: safeText(body.couponCode),
            total,

            paymentMethod: body.paymentMethod,
            paymentStatus,

            orderStatus: "placed",

            razorpayOrderId,
            razorpayPaymentId,

            orderDate: new Date()
        });

        // =====================================
        // GENERATE AND SAVE INVOICE
        // =====================================

        try {
            const invoiceData = await generateAndStoreInvoice(order);

            try {
                const updatedOrder = await Order.findByIdAndUpdate(
                    order._id,
                    { $set: invoiceData },
                    {
                        new: true,
                        runValidators: true
                    }
                );

                if (!updatedOrder) {
                    throw new Error("Unable to save invoice details.");
                }

                order = updatedOrder;

            } catch (saveError) {
                await deleteInvoiceFile(invoiceData.invoiceFileId);
                throw saveError;
            }

        } catch (invoiceError) {
            console.error(
                "Automatic invoice generation error:",
                invoiceError
            );

            await Order.findByIdAndUpdate(order._id, {
                $set: {
                    invoiceStatus: "failed",
                    invoiceFileId: null
                }
            });

            order.invoiceStatus = "failed";
            order.invoiceFileId = null;
        }

        return res.status(201).json({
            success: true,
            message: "Order saved successfully.",
            order
        });

    } catch (error) {
        console.error("Create order error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create order.",
            error: process.env.NODE_ENV === "production"
                ? undefined
                : error.message
        });
    }
});

// =============================================
// DOWNLOAD INVOICE
// GET /api/orders/:id/invoice
// ADMIN OR ORDER OWNER
// =============================================

router.get("/:id/invoice", protect, async (req, res) => {
    let downloadStream;

    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        const isAdmin = req.user.role === "admin";

        const isOwner =
            req.user.role === "customer" &&
            req.user._id &&
            order.customerId &&
            order.customerId.toString() === req.user._id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this invoice."
            });
        }

        if (
            order.invoiceStatus !== "generated" ||
            !order.invoiceFileId
        ) {
            return res.status(404).json({
                success: false,
                message: "Invoice is not available."
            });
        }

        downloadStream = getInvoiceBucket().openDownloadStream(
            order.invoiceFileId
        );

        downloadStream.once("error", (error) => {
            console.error("Invoice download error:", error);

            if (!res.headersSent) {
                res.status(404).json({
                    success: false,
                    message: "Invoice file not found."
                });
            } else {
                res.destroy(error);
            }
        });

        const fileName = safeText(
            order.invoiceFileName,
            "invoice.pdf"
        ).replace(/["\r\n]/g, "");

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${fileName}"`
        );
        res.setHeader("Cache-Control", "private, no-store");

        downloadStream.pipe(res);

    } catch (error) {
        console.error("Get invoice error:", error);

        if (downloadStream && !downloadStream.destroyed) {
            downloadStream.destroy();
        }

        if (!res.headersSent) {
            return res.status(500).json({
                success: false,
                message: "Unable to retrieve invoice."
            });
        }
    }
});

// =============================================
// GET SINGLE ORDER
// GET /api/orders/:id
// ADMIN OR ORDER OWNER
// =============================================

router.get("/:id", protect, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        const isAdmin = req.user.role === "admin";

        const isOwner =
            req.user.role === "customer" &&
            req.user._id &&
            order.customerId &&
            order.customerId.toString() === req.user._id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this order."
            });
        }

        return res.status(200).json({
            success: true,
            order
        });

    } catch (error) {
        console.error("Get order error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch order."
        });
    }
});

// =============================================
// UPDATE ORDER STATUS - ADMIN
// PATCH /api/orders/:id/status
// =============================================

router.patch("/:id/status", protect, adminOnly, async (req, res) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID."
            });
        }

        const { orderStatus } = req.body || {};

        if (!ALLOWED_STATUSES.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { $set: { orderStatus } },
            {
                new: true,
                runValidators: true
            }
        );

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated.",
            order
        });

    } catch (error) {
        console.error("Update order status error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update order status."
        });
    }
});

module.exports = router;
