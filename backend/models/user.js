
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const userSchema = new mongoose.Schema(
    {
        customerId: {
            type: String,
            unique: true,
            sparse: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        mobile: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        // CUSTOMER ADDRESS
        address: {
            type: String,
            default: "",
            trim: true,
            maxlength: 500
        },

        // CUSTOMER PROFILE IMAGE
        profileImage: {
            type: String,
            default: ""
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },

        role: {
            type: String,
            enum: ["admin", "customer", "vendor"],
            default: "customer"
        },

        status: {
            type: String,
            enum: ["active", "blocked"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

// Generate customer ID
userSchema.pre("validate", async function () {
    if (this.role === "customer" && !this.customerId) {
        this.customerId =
            "KON" +
            Date.now().toString().slice(-8) +
            crypto.randomBytes(2).toString("hex").toUpperCase();
    }
});

// Hash password before saving
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    const salt = await bcrypt.genSalt(12);

    this.password = await bcrypt.hash(
        this.password,
        salt
    );
});

// Compare passwords
userSchema.methods.comparePassword = async function (enteredPassword) {
    return bcrypt.compare(
        enteredPassword,
        this.password
    );
};

// Prevent password from appearing in JSON
userSchema.methods.toJSON = function () {
    const user = this.toObject();

    delete user.password;
    delete user.__v;

    return user;
};

module.exports =
    mongoose.models.User ||
    mongoose.model("User", userSchema);
