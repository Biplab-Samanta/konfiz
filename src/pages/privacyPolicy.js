import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/navber";
import "../style/privacyPolicy.css";
import Footer from "../components/footer";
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

            <div className="privacy-section">
              <span className="privacy-number">01</span>
              <div>
                <h3>Information We Collect</h3>

                <p>
                  When you use KONFiZ, we may collect the following
                  information:
                </p>

                <ul>
                  <li>
                    <strong>Personal details:</strong> Your name, email
                    address, and mobile number.
                  </li>

                  <li>
                    <strong>Account information:</strong> Login details and
                    account-related information.
                  </li>

                  <li>
                    <strong>Delivery information:</strong> Your saved
                    addresses, city, state, and PIN code.
                  </li>

                  <li>
                    <strong>Order information:</strong> Products purchased,
                    order history, delivery details, and transaction status.
                  </li>

                  <li>
                    <strong>Technical information:</strong> Browser type,
                    device information, IP address, and website usage data
                    where collected.
                  </li>
                </ul>
              </div>
            </div>

            <div className="privacy-section">
              <span className="privacy-number">02</span>
              <div>
                <h3>How We Use Your Information</h3>

                <p>We use your information to:</p>

                <ul>
                  <li>Create and manage your KONFiZ customer account.</li>
                  <li>Process and confirm your orders.</li>
                  <li>Deliver products to your selected address.</li>
                  <li>Provide order updates and customer support.</li>
                  <li>Manage saved delivery addresses.</li>
                  <li>Improve our website, products, and services.</li>
                  <li>Prevent fraudulent or unauthorized activities.</li>
                  <li>Send important service-related communications.</li>
                </ul>
              </div>
            </div>

            <div className="privacy-section">
              <span className="privacy-number">03</span>
              <div>
                <h3>Customer Account & Saved Addresses</h3>

                <p>
                  When you create a KONFiZ account, we store the information
                  required to manage your account and provide our services.
                </p>

                <p>
                  You may save multiple delivery addresses in your account
                  for personal use or for sending orders to someone else.
                  Your saved addresses are used only for account management
                  and order delivery purposes.
                </p>

                <p>
                  Please ensure that the delivery details you provide are
                  accurate and that you have permission to use another
                  person's address and contact information.
                </p>
              </div>
            </div>

            <div className="privacy-section">
              <span className="privacy-number">04</span>
              <div>
                <h3>Payment Information</h3>

                <p>
                  KONFiZ may offer online payment facilities through
                  third-party payment service providers such as Razorpay.
                </p>

                <p>
                  Your payment transactions are handled by the applicable
                  payment provider according to its security and privacy
                  practices.
                </p>

                <p>
                  We may receive transaction details such as payment status,
                  transaction reference, and order payment confirmation.
                  We do not intend to store your complete card or banking
                  credentials on our website.
                </p>
              </div>
            </div>

            <div className="privacy-section">
              <span className="privacy-number">05</span>
              <div>
                <h3>Sharing of Information</h3>

                <p>
                  We do not sell your personal information. We may share
                  relevant information with trusted service providers when
                  necessary to operate our business, including:
                </p>

                <ul>
                  <li>Payment gateways for processing payments.</li>
                  <li>Delivery and logistics partners for order delivery.</li>
                  <li>Technology and hosting providers for website operations.</li>
                  <li>Authorities where disclosure is required by law.</li>
                </ul>

                <p>
                  We aim to share only the information necessary for the
                  relevant service.
                </p>
              </div>
            </div>

            <div className="privacy-section">
              <span className="privacy-number">06</span>
              <div>
                <h3>Cookies & Website Usage</h3>

                <p>
                  Our website may use cookies or similar technologies to
                  support essential website functions, remember preferences,
                  maintain sessions, and understand website usage.
                </p>

                <p>
                  You can manage cookies through your browser settings.
                  Disabling certain cookies may affect some website features.
                </p>
              </div>
            </div>

            <div className="privacy-section">
              <span className="privacy-number">07</span>
              <div>
                <h3>Data Security</h3>

                <p>
                  We take reasonable technical and organizational measures
                  to protect your personal information against unauthorized
                  access, alteration, disclosure, or loss.
                </p>

                <p>
                  However, no internet transmission or electronic storage
                  system can be guaranteed to be completely secure.
                </p>
              </div>
            </div>

            <div className="privacy-section">
              <span className="privacy-number">08</span>
              <div>
                <h3>Your Privacy Rights</h3>

                <p>
                  Subject to applicable law, you may request to:
                </p>

                <ul>
                  <li>Access the personal information associated with your account.</li>
                  <li>Correct inaccurate or incomplete information.</li>
                  <li>Request deletion of eligible personal information.</li>
                  <li>Update your saved delivery addresses.</li>
                  <li>Withdraw consent where processing is based on consent.</li>
                  <li>Raise a privacy-related concern or complaint.</li>
                </ul>

                <p>
                  Certain information may need to be retained where required
                  for legal, accounting, security, or legitimate business
                  purposes.
                </p>
              </div>
            </div>

            <div className="privacy-section">
              <span className="privacy-number">09</span>
              <div>
                <h3>Third-Party Websites</h3>

                <p>
                  Our website may contain links to third-party websites
                  or services. KONFiZ is not responsible for the privacy
                  practices or content of those external websites.
                </p>

                <p>
                  We recommend reviewing their privacy policies before
                  sharing your personal information.
                </p>
              </div>
            </div>

            <div className="privacy-section">
              <span className="privacy-number">10</span>
              <div>
                <h3>Children's Privacy</h3>

                <p>
                  Our website is not intended to knowingly collect personal
                  information directly from children without appropriate
                  authorization. If you believe a child has provided
                  personal information inappropriately, please contact us.
                </p>
              </div>
            </div>

            <div className="privacy-section">
              <span className="privacy-number">11</span>
              <div>
                <h3>Changes to This Privacy Policy</h3>

                <p>
                  We may update this Privacy Policy from time to time to
                  reflect changes in our services, business practices, or
                  applicable legal requirements.
                </p>

                <p>
                  Any updated version will be published on this page with
                  its revised update date.
                </p>
              </div>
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
      </main>
      
      <Footer />
    </>
  );
};

export default PrivacyPolicy;