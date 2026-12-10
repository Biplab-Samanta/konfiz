
import React, { useEffect, useRef, useState } from "react";

import {
    User,
    Mail,
    Phone,
    MapPin,
    Calendar,
    Edit3,
    Save,
    X,
    Camera,
    Image as ImageIcon,
    Plus,
    Trash2,
    Star
} from "lucide-react";

import "../../../style/customer/profile.css";
import { AUTH_API } from "../../../config/api.js";

// =====================================
// DEFAULT ADDRESS
// =====================================

const emptyAddress = () => ({
    address: "",
    city: "",
    state: "",
    pincode: "",
    isDefault: false
});

// =====================================
// PROFILE DATA HELPER
// =====================================

const getProfileData = (user) => {
    const savedAddresses = Array.isArray(user?.addresses)
        ? user.addresses
        : [];

    const addresses = savedAddresses.length
        ? savedAddresses.map((item, index) => ({
            _id: item?._id || "",
            address: item?.address || "",
            city: item?.city || "",
            state: item?.state || "",
            pincode: item?.pincode || item?.pinCode || "",
            isDefault: Boolean(item?.isDefault) || index === 0
        }))
        : (
            user?.address ||
            user?.city ||
            user?.state ||
            user?.pincode
        )
            ? [{
                address: typeof user.address === "string"
                    ? user.address
                    : "",
                city: user?.city || "",
                state: user?.state || "",
                pincode: user?.pincode || user?.pinCode || "",
                isDefault: true
            }]
            : [emptyAddress()];

    return {
        name: user?.name || user?.fullName || "",
        email: user?.email || "",
        mobile: user?.mobile || user?.phone || "",
        profileImage: user?.profileImage || user?.avatar || "",
        addresses
    };
};

// =====================================
// SAFE API RESPONSE
// =====================================

const readJsonResponse = async (response) => {
    const responseText = await response.text();

    try {
        return responseText ? JSON.parse(responseText) : {};
    } catch (error) {
        console.error("Invalid API response:", {
            url: response.url,
            status: response.status,
            response: responseText.slice(0, 500)
        });

        throw new Error(
            `Invalid API response. HTTP ${response.status}. URL: ${response.url}`
        );
    }
};

// =====================================
// PROFILE COMPONENT
// =====================================

const Profile = ({ user }) => {
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState(() =>
        getProfileData(user)
    );

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const [memberSince, setMemberSince] = useState("");

    // =====================================
    // FETCH PROFILE FROM MONGODB
    // =====================================

    useEffect(() => {
        let active = true;

        const fetchProfile = async () => {
            try {
                setLoading(true);

                const response = await fetch(
                    `${AUTH_API}/profile`,
                    {
                        method: "GET",
                        credentials: "include",
                        headers: {
                            Accept: "application/json"
                        }
                    }
                );

                const data = await readJsonResponse(response);

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Unable to fetch profile."
                    );
                }

                const customer = data.user || data.data || data;

                if (!active) return;

                setFormData(getProfileData(customer));

                const createdAt =
                    customer?.createdAt ||
                    customer?.created_at ||
                    customer?.memberSince;

                if (createdAt) {
                    setMemberSince(
                        new Date(createdAt).toLocaleDateString(
                            "en-IN",
                            {
                                month: "long",
                                year: "numeric"
                            }
                        )
                    );
                }
            } catch (error) {
                console.error("Profile fetch error:", error);

                if (active) {
                    setFormData(getProfileData(user));
                    setMessage(error.message);
                    setMessageType("error");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchProfile();

        return () => {
            active = false;
        };
    }, [user]);

    // =====================================
    // PERSONAL INFORMATION CHANGE
    // =====================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // =====================================
    // ADDRESS CHANGE
    // =====================================

    const handleAddressChange = (index, field, value) => {
        setFormData((prev) => ({
            ...prev,
            addresses: prev.addresses.map((item, i) =>
                i === index
                    ? {
                        ...item,
                        [field]: value
                    }
                    : item
            )
        }));
    };

    // =====================================
    // ADD ADDRESS
    // =====================================

    const handleAddAddress = () => {
        if (formData.addresses.length >= 4) {
            setMessage("You can save maximum 4 addresses.");
            setMessageType("error");
            return;
        }

        setFormData((prev) => ({
            ...prev,
            addresses: [
                ...prev.addresses,
                {
                    ...emptyAddress(),
                    isDefault: prev.addresses.length === 0
                }
            ]
        }));

        setMessage("");
        setMessageType("");
    };

    // =====================================
    // REMOVE ADDRESS
    // =====================================

    const handleRemoveAddress = (index) => {
        setFormData((prev) => {
            const updatedAddresses = prev.addresses.filter(
                (_, i) => i !== index
            );

            if (
                updatedAddresses.length > 0 &&
                !updatedAddresses.some((item) => item.isDefault)
            ) {
                updatedAddresses[0].isDefault = true;
            }

            return {
                ...prev,
                addresses: updatedAddresses.length
                    ? updatedAddresses
                    : [emptyAddress()]
            };
        });
    };

    // =====================================
    // SET DEFAULT ADDRESS
    // =====================================

    const handleSetDefaultAddress = (index) => {
        setFormData((prev) => ({
            ...prev,
            addresses: prev.addresses.map((item, i) => ({
                ...item,
                isDefault: i === index
            }))
        }));
    };

    // =====================================
    // PROFILE IMAGE UPLOAD
    // =====================================

    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setMessage("Please select a valid image.");
            setMessageType("error");
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setMessage("Image size must be less than 2 MB.");
            setMessageType("error");
            e.target.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onloadend = () => {
            setFormData((prev) => ({
                ...prev,
                profileImage: reader.result
            }));
        };

        reader.onerror = () => {
            setMessage("Unable to read selected image.");
            setMessageType("error");
        };

        reader.readAsDataURL(file);

        e.target.value = "";
    };

    // =====================================
    // VALIDATE PROFILE
    // =====================================

    const validateForm = () => {
        const name = formData.name.trim();
        const email = formData.email.trim();
        const mobile = formData.mobile.replace(/\D/g, "");

        if (!name) {
            setMessage("Please enter your name.");
            return false;
        }

        if (!email) {
            setMessage("Please enter your email.");
            return false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setMessage("Please enter a valid email address.");
            return false;
        }

        if (!/^\d{10}$/.test(mobile)) {
            setMessage("Please enter a valid 10-digit mobile number.");
            return false;
        }

        if (formData.addresses.length > 4) {
            setMessage("You can save maximum 4 addresses.");
            return false;
        }

        const filledAddresses = formData.addresses.filter((item) =>
            item.address.trim() ||
            item.city.trim() ||
            item.state.trim() ||
            item.pincode.trim()
        );

        for (let i = 0; i < filledAddresses.length; i++) {
            const item = filledAddresses[i];

            if (
                !item.address.trim() ||
                !item.city.trim() ||
                !item.state.trim() ||
                !item.pincode.trim()
            ) {
                setMessage(
                    `Please complete all fields in Address ${i + 1}.`
                );
                return false;
            }

            if (!/^\d{6}$/.test(item.pincode)) {
                setMessage(
                    `Enter a valid 6-digit PIN code in Address ${i + 1}.`
                );
                return false;
            }
        }

        if (
            filledAddresses.length > 0 &&
            !filledAddresses.some((item) => item.isDefault)
        ) {
            setMessage("Please select a default address.");
            return false;
        }

        return true;
    };

    // =====================================
    // SAVE PROFILE TO MONGODB
    // ONLY ONE PATCH REQUEST
    // =====================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setMessageType("");

        if (!validateForm()) {
            setMessageType("error");
            return;
        }

        try {
            setSaving(true);

            const cleanedAddresses = formData.addresses
                .filter((item) =>
                    item.address.trim() ||
                    item.city.trim() ||
                    item.state.trim() ||
                    item.pincode.trim()
                )
                .map((item) => ({
                    ...(item._id ? { _id: item._id } : {}),
                    address: item.address.trim(),
                    city: item.city.trim(),
                    state: item.state.trim(),
                    pincode: item.pincode.trim(),
                    isDefault: Boolean(item.isDefault)
                }));

            const payload = {
                name: formData.name.trim(),
                email: formData.email.trim().toLowerCase(),
                mobile: formData.mobile.replace(/\D/g, ""),
                profileImage: formData.profileImage,
                addresses: cleanedAddresses
            };

            const response = await fetch(
                `${AUTH_API}/profile`,
                {
                    method: "PATCH",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json"
                    },
                    body: JSON.stringify(payload)
                }
            );

            const data = await readJsonResponse(response);

            if (!response.ok || !data.success) {
                throw new Error(
                    data.message || "Failed to save profile."
                );
            }

            const updatedUser = data.user || data.data || data;

            setFormData(getProfileData(updatedUser));

            const createdAt =
                updatedUser?.createdAt ||
                updatedUser?.created_at ||
                updatedUser?.memberSince;

            if (createdAt) {
                setMemberSince(
                    new Date(createdAt).toLocaleDateString(
                        "en-IN",
                        {
                            month: "long",
                            year: "numeric"
                        }
                    )
                );
            }

            setIsEditing(false);
            setMessage("Profile updated successfully.");
            setMessageType("success");

        } catch (error) {
            console.error("Profile save error:", error);

            setMessage(
                error.message || "Unable to save profile."
            );

            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    // =====================================
    // CANCEL EDITING
    // =====================================

    const handleCancel = () => {
        setFormData(getProfileData(user));
        setIsEditing(false);
        setMessage("");
        setMessageType("");
    };

    // =====================================
    // LOADING
    // =====================================

// =====================================
// PROFILE LOADING SKELETON
// =====================================

if (loading) {
    return (
        <div className="customer-profile">

            <div className="customer-profile-heading">
                <div>
                    <h2>My Profile</h2>
                    <p>Manage your personal information and delivery addresses.</p>
                </div>
            </div>

            <div className="customer-profile-card profile-loading-card">

                {/* PROFILE BANNER SKELETON */}
                <div className="profile-skeleton-banner">

                    <div className="profile-skeleton-avatar skeleton-shimmer" />

                    <div className="profile-skeleton-banner-info">
                        <div className="profile-skeleton-line skeleton-shimmer profile-skeleton-eyebrow" />
                        <div className="profile-skeleton-line skeleton-shimmer profile-skeleton-name" />
                        <div className="profile-skeleton-line skeleton-shimmer profile-skeleton-email" />
                        <div className="profile-skeleton-badge skeleton-shimmer" />
                    </div>

                </div>

                {/* PERSONAL INFORMATION SKELETON */}
                <div className="profile-skeleton-section">

                    <div className="profile-skeleton-section-title">
                        <div className="profile-skeleton-icon skeleton-shimmer" />
                        <div className="profile-skeleton-line skeleton-shimmer profile-skeleton-heading" />
                    </div>

                    <div className="profile-skeleton-grid">
                        {[1, 2, 3, 4].map((item) => (
                            <div key={item} className="profile-skeleton-field">
                                <div className="profile-skeleton-line skeleton-shimmer profile-skeleton-label" />
                                <div className="profile-skeleton-input skeleton-shimmer" />
                            </div>
                        ))}
                    </div>

                </div>

                {/* SAVED ADDRESSES SKELETON */}
                <div className="profile-skeleton-section">

                    <div className="profile-skeleton-section-title">
                        <div className="profile-skeleton-icon skeleton-shimmer" />
                        <div className="profile-skeleton-line skeleton-shimmer profile-skeleton-heading" />
                    </div>

                    <div className="profile-skeleton-address">
                        <div className="profile-skeleton-line skeleton-shimmer profile-skeleton-address-title" />
                        <div className="profile-skeleton-line skeleton-shimmer profile-skeleton-address-line" />
                        <div className="profile-skeleton-line skeleton-shimmer profile-skeleton-address-line-short" />
                    </div>

                </div>

            </div>

        </div>
    );
}


    // =====================================
    // MAIN UI
    // =====================================

    return (
        <div className="customer-profile">

            <div className="customer-profile-heading">

                <div>
                    <h2>My Profile</h2>

                    <p>
                        Manage your personal information and delivery addresses.
                    </p>
                </div>

                {!isEditing && (
                    <button
                        type="button"
                        className="profile-edit-btn"
                        onClick={() => {
                            setMessage("");
                            setMessageType("");
                            setIsEditing(true);
                        }}
                    >
                        <Edit3 size={16} />
                        Edit Profile
                    </button>
                )}

            </div>

            <div className="customer-profile-card">

                {/* PROFILE BANNER */}

                <div className="customer-profile-banner">

                    <div className="profile-photo-wrapper">

                        {formData.profileImage ? (
                            <img
                                src={formData.profileImage}
                                alt="Profile"
                                className="customer-profile-photo"
                            />
                        ) : (
                            <div className="customer-profile-avatar">
                                <User size={38} />
                            </div>
                        )}

                        {isEditing && (
                            <>
                                <button
                                    type="button"
                                    className="profile-camera-btn"
                                    onClick={handleImageClick}
                                    title="Change profile photo"
                                >
                                    <Camera size={17} />
                                </button>

                                <input
                                    type="file"
                                    accept="image/*"
                                    ref={fileInputRef}
                                    className="profile-image-input"
                                    onChange={handleImageChange}
                                />
                            </>
                        )}

                    </div>

                    <div className="customer-profile-banner-info">

                        <span className="profile-eyebrow">
                            KONFiZ CUSTOMER
                        </span>

                        <h3>
                            {formData.name || "Your Name"}
                        </h3>

                        <p>
                            {formData.email || "Your email address"}
                        </p>

                        <span className="profile-account-badge">
                            Customer Account
                        </span>

                        {isEditing && (
                            <p className="profile-photo-hint">
                                <ImageIcon size={14} />
                                Image must be under 2 MB
                            </p>
                        )}

                    </div>

                </div>

                {/* MESSAGE */}

                {message && (
                    <div
                        className={`customer-profile-message ${
                            messageType === "success" ? "success" : "error"
                        }`}
                    >
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    {/* PERSONAL INFORMATION */}

                    <div className="customer-profile-section">

                        <div className="customer-profile-section-title">
                            <User size={19} />
                            <h3>Personal Information</h3>
                        </div>

                        <div className="customer-profile-grid">

                            <div className="profile-field">

                                <label>Full Name</label>

                                {isEditing ? (
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        placeholder="Enter your full name"
                                    />
                                ) : (
                                    <div className="profile-value">
                                        <User size={17} />
                                        {formData.name || "Not added"}
                                    </div>
                                )}

                            </div>

                            <div className="profile-field">

                                <label>Email Address</label>

                                {isEditing ? (
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        placeholder="Enter your email"
                                    />
                                ) : (
                                    <div className="profile-value">
                                        <Mail size={17} />
                                        {formData.email || "Not added"}
                                    </div>
                                )}

                            </div>

                            <div className="profile-field">

                                <label>Mobile Number</label>

                                {isEditing ? (
                                    <input
                                        type="tel"
                                        name="mobile"
                                        value={formData.mobile}
                                        maxLength={10}
                                        onChange={(e) => {
                                            const value = e.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 10);

                                            setFormData((prev) => ({
                                                ...prev,
                                                mobile: value
                                            }));
                                        }}
                                        placeholder="Enter 10-digit mobile number"
                                    />
                                ) : (
                                    <div className="profile-value">
                                        <Phone size={17} />
                                        {formData.mobile || "Not added"}
                                    </div>
                                )}

                            </div>

                            <div className="profile-field">

                                <label>Member Since</label>

                                <div className="profile-value">
                                    <Calendar size={17} />
                                    {memberSince || "Not available"}
                                </div>

                            </div>

                        </div>

                    </div>

                    {/* SAVED ADDRESSES */}

                    <div className="customer-profile-section">

                        <div className="customer-profile-section-title">
                            <MapPin size={19} />
                            <h3>Saved Addresses</h3>
                        </div>

                        {formData.addresses.map((item, index) => (
                            <div
                                className="profile-address-card"
                                key={item._id || index}
                            >

                                <div className="profile-address-heading">

                                    <h4>
                                        Address {index + 1}
                                    </h4>

                                    <div className="profile-address-actions">

                                        {item.isDefault && (
                                            <span className="profile-default-badge">
                                                <Star size={13} />
                                                Default
                                            </span>
                                        )}

                                        {isEditing && (
                                            <button
                                                type="button"
                                                className="profile-remove-address-btn"
                                                onClick={() =>
                                                    handleRemoveAddress(index)
                                                }
                                                title="Remove address"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        )}

                                    </div>

                                </div>

                                {isEditing ? (
                                    <div className="customer-profile-grid">

                                        <div className="profile-field profile-field-full">

                                            <label>
                                                House / Street / Area
                                            </label>

                                            <textarea
                                                rows={3}
                                                value={item.address}
                                                onChange={(e) =>
                                                    handleAddressChange(
                                                        index,
                                                        "address",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Enter house number, street and area"
                                            />

                                        </div>

                                        <div className="profile-field">

                                            <label>City</label>

                                            <input
                                                type="text"
                                                value={item.city}
                                                onChange={(e) =>
                                                    handleAddressChange(
                                                        index,
                                                        "city",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Enter city"
                                            />

                                        </div>

                                        <div className="profile-field">

                                            <label>State</label>

                                            <input
                                                type="text"
                                                value={item.state}
                                                onChange={(e) =>
                                                    handleAddressChange(
                                                        index,
                                                        "state",
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Enter state"
                                            />

                                        </div>

                                        <div className="profile-field">

                                            <label>PIN Code</label>

                                            <input
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={6}
                                                value={item.pincode}
                                                onChange={(e) =>
                                                    handleAddressChange(
                                                        index,
                                                        "pincode",
                                                        e.target.value
                                                            .replace(/\D/g, "")
                                                            .slice(0, 6)
                                                    )
                                                }
                                                placeholder="6-digit PIN code"
                                            />

                                        </div>

                                        <div className="profile-field profile-field-full">

                                            <label className="profile-default-option">

                                                <input
                                                    type="radio"
                                                    name="defaultAddress"
                                                    checked={item.isDefault}
                                                    onChange={() =>
                                                        handleSetDefaultAddress(index)
                                                    }
                                                />

                                                Set as default delivery address

                                            </label>

                                        </div>

                                    </div>
                                ) : (
                                    <div className="profile-address-value">

                                        <MapPin size={17} />

                                        <div>
                                            <p> {item.address || "Address not added"}  </p>

                                            <p>
                                                {[item.city, item.state]
                                                    .filter(Boolean)
                                                    .join(", ")}

                                                {item.pincode
                                                    ? ` - ${item.pincode}`
                                                    : ""}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}

                        {isEditing && formData.addresses.length < 4 && (
                            <button
                                type="button"
                                className="profile-add-address-btn"
                                onClick={handleAddAddress}
                            >
                                <Plus size={17} />
                                Add Another Address
                            </button>
                        )}

                        {isEditing && (
                            <p className="profile-address-hint">
                                You can save up to 4 delivery addresses.
                                Select one as your default address.
                            </p>
                        )}

                    </div>

                    {/* ACCOUNT INFORMATION */}

                    <div className="customer-profile-account-info">

                        <div className="profile-account-icon">
                            <User size={20} />
                        </div>

                        <div>

                            <h4>Account Information</h4>

                            <p>
                                Your profile information is used for
                                your KONFiZ customer account and orders.
                            </p>

                        </div>

                    </div>

                    {/* ACTION BUTTONS */}

                    {isEditing && (
                        <div className="customer-profile-actions">

                            <button
                                type="button"
                                className="profile-cancel-btn"
                                onClick={handleCancel}
                                disabled={saving}
                            >
                                <X size={17} />
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="profile-save-btn"
                                disabled={saving}
                            >
                                <Save size={17} />
                                {saving ? "Saving..." : "Save Changes"}
                            </button>

                        </div>
                    )}

                </form>

            </div>

        </div>
    );
};

export default Profile;
