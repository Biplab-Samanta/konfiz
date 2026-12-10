import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/navber";
import "../style/tremsCondition.css";
import Footer from "../components/footer";
import PopularProducts from "../components/popularProducts.js";
const TermsConditions = () => {
  return (
    <>
      <Navbar />

      <main className="terms-page">
        {/* HERO SECTION */}
        <section className="terms-hero">
          <div className="terms-hero-content">
            <span className="terms-eyebrow">
              KONFiZ · ICE CREAM & HAPPINESS
            </span>

            <h1>Terms & Conditions</h1>

            <p>
              A little clarity for a happier shopping experience.
              Please read these terms before placing an order with us.
            </p>

            {/* <span className="terms-updated">
              Last updated: December 2, 2026
            </span> */}
          </div>
        </section>

        {/* TERMS CONTENT */}
        <section className="terms-content">
          <div className="terms-intro">         

            <p>
              These Terms and Conditions govern your access to and use
              of the KONFiZ website, including browsing our products,
              creating an account, and purchasing our ice cream and
              related products.
            </p>
            <p>add the content</p>
          </div>

       

          <div className="terms-section">
            <span className="terms-number">1</span>

            <div>
              <h2>Governing Law and Disputes</h2>

              <p>
                These terms are governed by the laws of India.
                Any dispute will be handled by the courts or
                other authorities having jurisdiction under
                applicable law.
              </p>

              <p>
                Nothing in this section prevents a customer
                from exercising their statutory consumer
                rights or using any legally available
                dispute-resolution mechanism.
              </p>
            </div>
          </div>

          {/* CONTACT SECTION */}
          <div className="terms-contact">
            <div className="terms-contact-icon">♡</div>

            <h2>Questions about our terms?</h2>

            <p>
              We are happy to help. If you have any questions
              about these Terms and Conditions, please contact
              our customer support team.
            </p>

            <Link to="/contact" className="terms-contact-button">
              Contact KONFiZ
            </Link>
          </div>

          <div className="terms-footer-note">
            <p>
              Thank you for choosing KONFiZ. We look forward
              to making your day a little sweeter!
            </p>

            <Link to="/" className="terms-home-link">
              ← Back to Home
            </Link>
          </div>
        </section>

        <PopularProducts />
      </main>
      <Footer />
    </>
  );
};

export default TermsConditions;