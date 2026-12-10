import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/navber";
import "../style/privacyPolicy.css";
import Footer from "../components/footer";
import PopularProducts from "../components/popularProducts";
const PrivacyPolicy = () => {
  return (
    <>
      <Navbar />
        <main className="privacy-page">
        {/* HERO SECTION */}
        <section className="privacy-hero">
          <div className="privacy-hero-content">
            <span className="privacy-eyebrow">YOUR PRIVACY MATTERS</span>

            <h1>Privacy Policy</h1>

            <p>
              Your trust means everything to us. Learn how KONFiZ collects,
              uses, and protects your personal information.
            </p>
          </div>
        </section>

        {/* MAIN CONTENT */}
        <section className="privacy-main">
          <div className="privacy-container">

            <div className="privacy-intro">
              <h2>Your Privacy, Our Responsibility</h2>

              <p>
                Welcome to KONFiZ. We respect your privacy and are committed
                to protecting your personal information when you visit our
                website, create an account, or purchase our products.
              </p>

              <p>
                This Privacy Policy explains what information we collect,
                why we collect it, how we use it, and the choices available
                to you.
              </p>
            </div>


            {/* CONTACT SECTION */}
            <div className="privacy-contact">
              <div className="privacy-contact-icon">✉</div>

              <div>
                <h3>Have Questions About Your Privacy?</h3>

                <p>
                  If you have questions, requests, or concerns about how
                  KONFiZ handles your personal information, please contact us.
                </p>

                <Link to="/contact" className="privacy-contact-btn">
                  Contact KONFiZ
                  <span>→</span>
                </Link>
              </div>
            </div>


          </div>
        </section>
           <PopularProducts />

      </main>
      
      <Footer />
    </>
  );
};

export default PrivacyPolicy;