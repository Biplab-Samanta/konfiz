
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

// =====================================
// CUSTOMER ADDRESS SCHEMA
// =====================================

const addressSchema = new mongoose.Schema(
    {
        address: {
            type: String,
            trim: true,
            default: "",
            maxlength: 500
        },

        city: {
            type: String,
            trim: true,
            default: ""
        },

        state: {
            type: String,
            trim: true,
            default: ""
        },

        pincode: {
            type: String,
            trim: true,
            default: "",
            maxlength: 6
        },

        isDefault: {
            type: Boolean,
            default: false
        }
    },
    {
        _id: true
    }
);

// =====================================
// USER SCHEMA
// =====================================

const userSchema = new mongoose.Schema(
    {
        // CUSTOMER ID

        customerId: {
            type: String,
            unique: true,
            sparse: true
        },

        // CUSTOMER NAME

        name: {
            type: String,
            required: true,
            trim: true
        },

        // CUSTOMER EMAIL

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        // CUSTOMER MOBILE

        mobile: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        // OLD SINGLE ADDRESS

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

        // CUSTOMER SAVED ADDRESSES

        addresses: {
            type: [addressSchema],
            default: [],
            validate: {
                validator: function (addresses) {
                    return addresses.length <= 4;
                },
                message: "Maximum 4 delivery addresses are allowed."
            }
        },

        // CUSTOMER PASSWORD

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },

        // USER ROLE

        role: {
            type: String,
            enum: ["admin", "customer", "vendor"],
            default: "customer"
        },

        // ACCOUNT STATUS

        status: {
            type: String,
            enum: ["active", "blocked"],
            default: "active"
        },

        // ACCOUNT ACTIVE STATUS

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// =====================================
// GENERATE CUSTOMER ID
// =====================================

userSchema.pre("validate", async function () {
    if (this.role === "customer" && !this.customerId) {
        this.customerId =
            "KON" +
            Date.now().toString().slice(-8) +
            crypto.randomBytes(2).toString("hex").toUpperCase();
    }
});

// =====================================
// HASH PASSWORD BEFORE SAVE
// =====================================

userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }

    const salt = await bcrypt.genSalt(12);

    this.password = await bcrypt.hash(
        this.password,
        salt
    );
});

// =====================================
// COMPARE PASSWORD
// =====================================

userSchema.methods.comparePassword = async function (
    enteredPassword
) {
    if (
        typeof enteredPassword !== "string" ||
        !this.password
    ) {
        return false;
    }

    return bcrypt.compare(
        enteredPassword,
        this.password
    );
};

// =====================================
// REMOVE PASSWORD FROM JSON RESPONSE
// =====================================

userSchema.methods.toJSON = function () {
    const user = this.toObject();

    delete user.password;
    delete user.__v;

    return user;
};

// =====================================
// EXPORT USER MODEL
// =====================================

module.exports =
    mongoose.models.User ||
    mongoose.model("User", userSchema);
