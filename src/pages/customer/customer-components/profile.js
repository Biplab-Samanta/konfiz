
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
    Image as ImageIcon
} from "lucide-react";

import "../../../style/customer/profile.css";

const getProfileData = (user) => ({
    name: user?.name || user?.fullName || "",
    email: user?.email || "",
    mobile: user?.mobile || user?.phone || "",
    address: typeof user?.address === "string" ? user.address : "",
    profileImage: user?.profileImage || user?.avatar || ""
});

const Profile = ({ user, onSave }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState(() => getProfileData(user));

    useEffect(() => {
        setFormData(getProfileData(user));
    }, [user]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // IMAGE UPLOAD AND PREVIEW
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setMessageType("error");
            setMessage("Please select a valid image.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setMessageType("error");
            setMessage("Image size must be less than 2 MB.");
            e.target.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onloadend = () => {
            setFormData((prev) => ({
                ...prev,
                profileImage: reader.result
            }));

            setMessage("");
        };

        reader.onerror = () => {
            setMessageType("error");
            setMessage("Unable to read the selected image.");
        };

        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim()) {
            setMessageType("error");
            setMessage("Please enter your full name.");
            return;
        }

        if (!formData.email.trim()) {
            setMessageType("error");
            setMessage("Please enter your email address.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setMessageType("error");
            setMessage("Please enter a valid email address.");
            return;
        }

        const cleanedMobile = formData.mobile.replace(/\D/g, "");

        if (cleanedMobile.length !== 10) {
            setMessageType("error");
            setMessage("Please enter a valid 10-digit mobile number.");
            return;
        }

        if (typeof onSave !== "function") {
            setMessageType("error");
            setMessage("Profile saving is not connected yet.");
            return;
        }

        try {
            setSaving(true);
            setMessage("");

            // Parent component must send this data to the backend.
            await onSave({
                ...formData,
                mobile: cleanedMobile
            });

            setMessageType("success");
            setMessage("Your profile has been updated successfully.");
            setIsEditing(false);
        } catch (error) {
            setMessageType("error");
            setMessage(error.message || "Unable to update your profile.");
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setFormData(getProfileData(user));
        setMessage("");
        setIsEditing(false);

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const registrationDate = user?.createdAt
        ? new Date(user.createdAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric"
        })
        : "Not available";

    const displayName = formData.name || "Customer";
    const firstLetter = displayName.charAt(0).toUpperCase();

    return (
        <div className="customer-profile">

            {/* PAGE HEADING */}
            <div className="customer-profile-heading">
                <div>
                    <span className="profile-eyebrow">MY ACCOUNT</span>
                    <h2>My Profile</h2>
                    <p>View and manage your personal information.</p>
                </div>

                {!isEditing && (
                    <button
                        type="button"
                        className="profile-edit-btn"
                        onClick={() => {
                            setMessage("");
                            setIsEditing(true);
                        }}
                    >
                        <Edit3 size={17} />
                        Edit Profile
                    </button>
                )}
            </div>

            {/* PROFILE SUMMARY */}
            <div className="customer-profile-card">

                <div className="customer-profile-banner">
                    <div className="profile-photo-wrapper">
                        {formData.profileImage ? (
                            <img
                                src={formData.profileImage}
                                alt="Customer profile"
                                className="customer-profile-photo"
                            />
                        ) : (
                            <div className="customer-profile-avatar">
                                {firstLetter}
                            </div>
                        )}

                        {isEditing && (
                            <>
                                <button
                                    type="button"
                                    className="profile-camera-btn"
                                    onClick={() => fileInputRef.current?.click()}
                                    aria-label="Upload profile photo"
                                >
                                    <Camera size={17} />
                                </button>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="profile-image-input"
                                    onChange={handleImageChange}
                                />
                            </>
                        )}
                    </div>

                    <div className="customer-profile-banner-info">
                        <h3>{displayName}</h3>
                        <p>{formData.email || "Email not added"}</p>
                        <span className="profile-account-badge">
                            KONFiZ Customer
                        </span>
                    </div>
                </div>

                {/* PERSONAL INFORMATION */}
                <form onSubmit={handleSubmit}>

                    <div className="customer-profile-section-title">
                        <div>
                            <h3>Personal Information</h3>
                            <p>
                                {isEditing
                                    ? "Update your details below."
                                    : "Your registered account information."}
                            </p>
                        </div>
                    </div>

                    <div className="customer-profile-grid">

                        {/* NAME */}
                        <div className="profile-field">
                            <label htmlFor="profile-name">
                                <User size={16} />
                                Full Name
                            </label>

                            {isEditing ? (
                                <input
                                    id="profile-name"
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    maxLength={100}
                                    required
                                />
                            ) : (
                                <div className="profile-value">
                                    {formData.name || "Not added"}
                                </div>
                            )}
                        </div>

                        {/* EMAIL */}
                        <div className="profile-field">
                            <label htmlFor="profile-email">
                                <Mail size={16} />
                                Email Address
                            </label>

                            {isEditing ? (
                                <input
                                    id="profile-email"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email"
                                    required
                                />
                            ) : (
                                <div className="profile-value">
                                    {formData.email || "Not added"}
                                </div>
                            )}
                        </div>

                        {/* MOBILE */}
                        <div className="profile-field">
                            <label htmlFor="profile-mobile">
                                <Phone size={16} />
                                Mobile Number
                            </label>

                            {isEditing ? (
                                <input
                                    id="profile-mobile"
                                    type="tel"
                                    name="mobile"
                                    value={formData.mobile}
                                    onChange={handleChange}
                                    placeholder="10-digit mobile number"
                                    maxLength={10}
                                    required
                                />
                            ) : (
                                <div className="profile-value">
                                    {formData.mobile || "Not added"}
                                </div>
                            )}
                        </div>

                        {/* ADDRESS */}
                        <div className="profile-field profile-field-full">
                            <label htmlFor="profile-address">
                                <MapPin size={16} />
                                Address
                            </label>

                            {isEditing ? (
                                <textarea
                                    id="profile-address"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter your complete address"
                                    rows={3}
                                    maxLength={500}
                                />
                            ) : (
                                <div className="profile-value profile-address-value">
                                    {formData.address || "Address not added"}
                                </div>
                            )}
                        </div>

                    </div>

                    {/* ACCOUNT DETAILS */}
                    <div className="customer-profile-account-info">
                        <div className="profile-account-icon">
                            <Calendar size={19} />
                        </div>

                        <div>
                            <span>Member Since</span>
                            <strong>{registrationDate}</strong>
                        </div>
                    </div>

                    {/* STATUS MESSAGE */}
                    {message && (
                        <div
                            className={`customer-profile-message ${messageType}`}
                            role="status"
                        >
                            {message}
                        </div>
                    )}

                    {/* EDIT ACTIONS */}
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

                    {!isEditing && (
                        <div className="profile-photo-hint">
                            <ImageIcon size={15} />
                            Your profile information is visible only to your account.
                        </div>
                    )}

                </form>
            </div>
        </div>
    );
};

export default Profile;
