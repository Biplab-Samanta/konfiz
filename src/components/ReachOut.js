
import React, { useState } from "react";
import "../style/reachout.css";
import { reachout_API } from "../config/api.js";

const API_URL = reachout_API;

const initialForm = {
    name: "",
    email: "",
    phone: "",
    subject: "General Enquiry",
    message: ""
};

const ReachOut = () => {
    const [formData, setFormData] = useState(initialForm);

    const [loading, setLoading] = useState(false);

    const [status, setStatus] = useState({
        type: "",
        message: ""
    });

    // =====================================
    // HANDLE INPUT CHANGE
    // =====================================

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // =====================================
    // HANDLE FORM SUBMISSION
    // =====================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        setStatus({
            type: "",
            message: ""
        });

        // Required field validation
        if (
            !formData.name.trim() ||
            !formData.email.trim() ||
            !formData.message.trim()
        ) {
            setStatus({
                type: "error",
                message: "Please fill in all required fields."
            });

            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(formData.email.trim())) {
            setStatus({
                type: "error",
                message: "Please enter a valid email address."
            });

            return;
        }

        try {
            setLoading(true);

            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    phone: formData.phone.trim(),
                    subject: formData.subject,
                    message: formData.message.trim()
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to submit enquiry."
                );
            }

            // Success
            setStatus({
                type: "success",
                message: "Thank you! Your enquiry has been submitted successfully."
            });

            // Reset form
            setFormData(initialForm);

        } catch (error) {
            console.error("Reach Out form error:", error);

            setStatus({
                type: "error",
                message:
                    error.message || "Unable to submit your enquiry."
            });

        } finally {
            setLoading(false);
        }
    };

    // =====================================
    // COMPONENT UI
    // =====================================

    return (
        <section className="reachout-section">

            <div className="reachout-strip">

                {/* =================================
                    LEFT SIDE - CONTACT CONTENT
                ================================= */}

                <div className="reachout-info">

                    <span className="reachout-eyebrow">
                        GET IN TOUCH
                    </span>

                    <h2>
                        Let's Start a
                        <span> Conversation!</span>
                    </h2>

                    <p className="reachout-description">
                        Have a question about our products,
                        need assistance with an order, or
                        interested in working with us?

                        We'd love to hear from you.
                    </p>

                </div>

                {/* =================================
                    RIGHT SIDE - CONTACT FORM
                ================================= */}

                <div className="reachout-form-wrapper">

                    <form
                        className="reachout-form"
                        onSubmit={handleSubmit}
                        noValidate
                    >

                        <div className="reachout-grid">

                            {/* FULL NAME */}

                            <div className="reachout-field">

                                <input
                                    id="reachout-name"
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="Full Name *"
                                    maxLength={100}
                                    autoComplete="name"
                                    required
                                />

                            </div>

                            {/* EMAIL */}

                            <div className="reachout-field">

                                <input
                                    id="reachout-email"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Email Address *"
                                    maxLength={150}
                                    autoComplete="email"
                                    required
                                />

                            </div>

                            {/* PHONE */}

                            <div className="reachout-field">

                                <input
                                    id="reachout-phone"
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Phone Number"
                                    maxLength={20}
                                    autoComplete="tel"
                                />

                            </div>

                            {/* ENQUIRY TYPE */}

                            <div className="reachout-field">

                                <select
                                    id="reachout-subject"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                >

                                    <option value="General Enquiry">
                                        General Enquiry
                                    </option>

                                    <option value="Product Enquiry">
                                        Product Enquiry
                                    </option>

                                    <option value="Bulk Orders">
                                        Bulk Orders
                                    </option>

                                    <option value="Business Partnership">
                                        Business Partnership
                                    </option>

                                    <option value="Franchise Enquiry">
                                        Franchise Enquiry
                                    </option>

                                    <option value="Feedback / Suggestions">
                                        Feedback / Suggestions
                                    </option>

                                </select>

                            </div>

                            {/* MESSAGE */}

                            <div className="reachout-field reachout-message-field">

                                <textarea
                                    id="reachout-message"
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Write your message here..."
                                    rows={1}
                                    maxLength={3000}
                                    required
                                />

                            </div>

                            {/* SUBMIT BUTTON */}

                            <button
                                type="submit"
                                className="reachout-submit"
                                disabled={loading}
                            >
                                {loading
                                    ? "Submitting..."
                                    : "Send Message →"}
                            </button>

                        </div>

                        {/* =================================
                            SUCCESS / ERROR MESSAGE
                        ================================= */}

                        {status.message && (

                            <div
                                className={`reachout-status ${status.type}`}
                                role="status"
                                aria-live="polite"
                            >
                                {status.message}
                            </div>

                        )}

                    </form>

                </div>

            </div>

        </section>
    );
};

export default ReachOut;
