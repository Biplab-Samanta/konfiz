
import React, { useState } from "react";

import Navbar from "../components/navber";
import Footer from "../components/footer";
import PopularProducts from "../components/popularProducts";

import "../style/franchise.css";

function Franchise() {

    // =============================================
    // FORM SUBMISSION STATE
    // =============================================

    const [loading, setLoading] = useState(false);

    const [message, setMessage] = useState({
        type: "",
        text: ""
    });

    const FRANCHISE_API =
        `${process.env.REACT_APP_API_URL || "https://api.konfiz.in"}/api/franchise`;

    // =============================================
    // HANDLE FORM SUBMISSION
    // =============================================

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        setLoading(true);

        setMessage({
            type: "",
            text: ""
        });

        try {
            const form = e.currentTarget;

            // Collect all form fields and uploaded images
            const formData = new FormData(form);

            // Ensure consent is sent as boolean-compatible string
            formData.set("consent", "true");

            const response = await fetch(FRANCHISE_API, {
                method: "POST",
                credentials: "include",
                body: formData
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Application submission failed."
                );
            }

            // Success message
            setMessage({
                type: "success",
                text:
                    "Your franchise application has been submitted successfully! Our team will contact you soon."
            });

            // Clear form after successful submission
            form.reset();

            // Scroll to success message
            window.scrollTo({
                top:
                    document.getElementById("franchise-application")
                        ?.offsetTop - 100 || 0,
                behavior: "smooth"
            });

        } catch (error) {
            console.error("Franchise submission error:", error);

            setMessage({
                type: "error",
                text:
                    error.message ||
                    "Something went wrong. Please try again."
            });

        } finally {
            setLoading(false);
        }
    };

    // =============================================
    // COMPONENT UI
    // =============================================

    return (
        <>
            <Navbar />

            <main className="franchise-page">

                {/* ================= BANNER ================= */}

                <section className="franchise-banner">

                    <div className="franchise-banner-overlay"></div>

                    <div className="franchise-banner-content">

                        <span className="franchise-tag">
                            GROW WITH KONFiZ
                        </span>

                        <h1>
                            Own Your Dream.
                            <span> Spread Happiness.</span>
                        </h1>

                        <p>
                            Become a KONFiZ franchise partner and bring
                            happiness to your city with delicious ice creams.
                            Build your own business with a brand that
                            believes in ICE CREAM & HAPPINESS.
                        </p>

                        <a
                            href="#franchise-application"
                            className="franchise-banner-btn"
                        >
                            APPLY FOR FRANCHISE
                            <span>→</span>
                        </a>

                    </div>

                    <div className="franchise-banner-bottom">
                        <span>YOUR BUSINESS JOURNEY STARTS HERE</span>
                    </div>

                </section>


                {/* ================= WHY KONFIZ ================= */}

                <section className="franchise-benefits">

                    <div className="franchise-benefits-heading">

                        <span className="franchise-section-label">
                            WHY JOIN KONFiZ
                        </span>

                        <h2>
                            A Sweet Opportunity
                            <span> To Grow</span>
                        </h2>

                        <p>
                            Let's make every scoop an opportunity
                            to create happiness.
                        </p>

                    </div>

                    <div className="franchise-benefits-grid">

                        <div className="franchise-benefit-card">

                            <div className="franchise-benefit-icon">
                                🍦
                            </div>

                            <h3>Loved Ice Creams</h3>

                            <p>
                                Bring delicious ice cream experiences
                                to customers in your city.
                            </p>

                        </div>

                        <div className="franchise-benefit-card">

                            <div className="franchise-benefit-icon">
                                🤝
                            </div>

                            <h3>Brand Partnership</h3>

                            <p>
                                Become part of the KONFiZ brand
                                and its growing business journey.
                            </p>

                        </div>

                        <div className="franchise-benefit-card">

                            <div className="franchise-benefit-icon">
                                📍
                            </div>

                            <h3>Growing Opportunities</h3>

                            <p>
                                Explore business opportunities
                                in your preferred location.
                            </p>

                        </div>

                        <div className="franchise-benefit-card">

                            <div className="franchise-benefit-icon">
                                💡
                            </div>

                            <h3>Business Guidance</h3>

                            <p>
                                Discuss your franchise plans
                                and requirements with our team.
                            </p>

                        </div>

                    </div>

                </section>


                {/* ================= FRANCHISE APPLICATION ================= */}

                <section
                    className="franchise-application"
                    id="franchise-application"
                >

                    <div className="franchise-form-heading">

                        <span className="franchise-section-label">
                            JOIN OUR FAMILY
                        </span>

                        <h2>
                            Franchise Application
                            <span> Form</span>
                        </h2>

                        <p>
                            Interested in becoming a KONFiZ franchise
                            partner? Fill in your details below.
                            Our team will get in touch with you.
                        </p>

                    </div>


                    <form
                        className="franchise-form"
                        onSubmit={handleSubmit}
                    >

                        {/* SUBMISSION MESSAGE */}

                        {message.text && (
                            <div
                                className={`franchise-message ${message.type}`}
                                role="alert"
                            >
                                {message.text}
                            </div>
                        )}


                        {/* PERSONAL INFORMATION */}

                        <div className="franchise-form-section">

                            <h3>
                                <span>01</span>
                                Personal Information
                            </h3>

                            <div className="franchise-form-grid">

                                <div className="franchise-field">

                                    <label>First Name *</label>

                                    <input
                                        type="text"
                                        name="firstName"
                                        placeholder="Enter first name"
                                        required
                                    />

                                </div>

                                <div className="franchise-field">

                                    <label>Last Name *</label>

                                    <input
                                        type="text"
                                        name="lastName"
                                        placeholder="Enter last name"
                                        required
                                    />

                                </div>

                                <div className="franchise-field">

                                    <label>Email Address *</label>

                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="Enter email address"
                                        required
                                    />

                                </div>

                                <div className="franchise-field">

                                    <label>Mobile Number *</label>

                                    <input
                                        type="tel"
                                        name="mobile"
                                        placeholder="10 digit mobile number"
                                        pattern="[6-9][0-9]{9}"
                                        maxLength="10"
                                        required
                                    />

                                </div>

                                <div className="franchise-field">

                                    <label>City *</label>

                                    <input
                                        type="text"
                                        name="city"
                                        placeholder="Enter your city"
                                        required
                                    />

                                </div>

                                <div className="franchise-field">

                                    <label>State *</label>

                                    <input
                                        type="text"
                                        name="state"
                                        placeholder="Enter your state"
                                        required
                                    />

                                </div>

                                <div className="franchise-field">

                                    <label>PIN Code *</label>

                                    <input
                                        type="text"
                                        name="pinCode"
                                        placeholder="Enter 6 digit PIN code"
                                        pattern="[0-9]{6}"
                                        maxLength="6"
                                        required
                                    />

                                </div>

                            </div>

                        </div>


                        {/* BUSINESS EXPERIENCE */}

                        <div className="franchise-form-section">

                            <h3>
                                <span>02</span>
                                Business / Work Experience
                            </h3>

                            <div className="franchise-form-grid">

                                <div className="franchise-field full-width">

                                    <label>Current Job / Business *</label>

                                    <input
                                        type="text"
                                        name="occupation"
                                        placeholder="Enter your current occupation"
                                        required
                                    />

                                </div>

                                <div className="franchise-field full-width">

                                    <label>
                                        Have you ever owned a business
                                        or franchise? *
                                    </label>

                                    <div className="franchise-radio">

                                        <label>
                                            <input
                                                type="radio"
                                                name="businessExperience"
                                                value="Yes"
                                                required
                                            />
                                            Yes
                                        </label>

                                        <label>
                                            <input
                                                type="radio"
                                                name="businessExperience"
                                                value="No"
                                            />
                                            No
                                        </label>

                                    </div>

                                </div>

                                <div className="franchise-field full-width">

                                    <label>
                                        Describe your business experience
                                    </label>

                                    <textarea
                                        name="businessDetails"
                                        rows="4"
                                        placeholder="Describe your previous business or franchise experience..."
                                    />

                                </div>

                            </div>

                        </div>


                        {/* LOCATION INFORMATION */}

                        <div className="franchise-form-section">

                            <h3>
                                <span>03</span>
                                Location Information
                            </h3>

                            <div className="franchise-form-grid">

                                <div className="franchise-field full-width">

                                    <label>
                                        Do you have a location readily available? *
                                    </label>

                                    <div className="franchise-radio">

                                        <label>
                                            <input
                                                type="radio"
                                                name="locationAvailable"
                                                value="Yes"
                                                required
                                            />
                                            Yes
                                        </label>

                                        <label>
                                            <input
                                                type="radio"
                                                name="locationAvailable"
                                                value="No"
                                            />
                                            No
                                        </label>

                                    </div>

                                </div>

                                <div className="franchise-field">

                                    <label>Shop Area (Square Feet)</label>

                                    <input
                                        type="number"
                                        name="shopArea"
                                        min="1"
                                        placeholder="Example: 500"
                                    />

                                </div>

                                <div className="franchise-field">

                                    <label>Proposed City *</label>

                                    <input
                                        type="text"
                                        name="proposedCity"
                                        placeholder="Enter proposed city"
                                        required
                                    />

                                </div>

                                <div className="franchise-field full-width">

                                    <label>Proposed Location Address</label>

                                    <textarea
                                        name="address"
                                        rows="3"
                                        placeholder="Enter proposed shop address"
                                    />

                                </div>

                                <div className="franchise-field full-width">

                                    <label>
                                        Upload Location Photographs
                                        <small>(Optional)</small>
                                    </label>

                                    <input
                                        type="file"
                                        name="locationImages"
                                        accept="image/jpeg,image/png,image/webp"
                                        multiple
                                    />

                                    <small>
                                        Upload photographs of your proposed
                                        franchise location.
                                    </small>

                                </div>

                            </div>

                        </div>


                        {/* INVESTMENT INFORMATION */}

                        <div className="franchise-form-section">

                            <h3>
                                <span>04</span>
                                Investment Information
                            </h3>

                            <div className="franchise-form-grid">

                                <div className="franchise-field">

                                    <label>Expected Investment *</label>

                                    <select
                                        name="investment"
                                        defaultValue=""
                                        required
                                    >

                                        <option value="" disabled>
                                            Select investment range
                                        </option>

                                        <option value="Below 5 Lakhs">
                                            Below ₹5 Lakhs
                                        </option>

                                        <option value="5-10 Lakhs">
                                            ₹5 - ₹10 Lakhs
                                        </option>

                                        <option value="10-15 Lakhs">
                                            ₹10 - ₹15 Lakhs
                                        </option>

                                        <option value="15-20 Lakhs">
                                            ₹15 - ₹20 Lakhs
                                        </option>

                                        <option value="Above 20 Lakhs">
                                            Above ₹20 Lakhs
                                        </option>

                                    </select>

                                </div>

                                <div className="franchise-field">

                                    <label>Expected Starting Date *</label>

                                    <input
                                        type="date"
                                        name="startDate"
                                        required
                                    />

                                </div>

                            </div>

                        </div>


                        {/* DECLARATION */}

                        <div className="franchise-declaration">

                            <label>

                                <input
                                    type="checkbox"
                                    name="consent"
                                    required
                                />

                                <span>
                                    I confirm that the information provided
                                    above is accurate and complete. I agree
                                    to be contacted by KONFiZ regarding
                                    franchise opportunities.
                                </span>

                            </label>

                        </div>


                        {/* SUBMIT BUTTON */}

                        <button
                            type="submit"
                            className="franchise-submit"
                            disabled={loading}
                        >

                            {loading
                                ? "Submitting..."
                                : "Submit Application"
                            }

                            {!loading && <span>→</span>}

                        </button>

                    </form>

                </section>


                {/* ================= PRODUCTS ================= */}

                <PopularProducts />

            </main>

            <Footer />
        </>
    );
}

export default Franchise;
