import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/navber";
import "../style/tremsCondition.css";
import Footer from "../components/footer";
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
            <h2>Welcome to KONFiZ!</h2>

            <p>
              These Terms and Conditions govern your access to and use
              of the KONFiZ website, including browsing our products,
              creating an account, and purchasing our ice cream and
              related products.
            </p>

            <p>
              By using this website or placing an order, you agree to
              these Terms and Conditions. If you do not agree, please
              do not use our website or place an order.
            </p>
          </div>

          <div className="terms-section">
            <span className="terms-number">01</span>

            <div>
              <h2>About KONFiZ</h2>

              <p>
                KONFiZ is an online platform offering ice cream and
                related products for customers. References to
                "KONFiZ", "we", "us", or "our" mean the business
                operating this website.
              </p>

              <p>
                These terms apply to all visitors, registered
                customers, and anyone who purchases products through
                our website.
              </p>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">02</span>

            <div>
              <h2>Eligibility and Customer Accounts</h2>

              <p>
                You must be legally capable of entering into a binding
                agreement to place an order on our website.
              </p>

              <p>
                When creating an account, you agree to provide accurate,
                complete, and up-to-date information, including your
                name, contact details, and delivery address.
              </p>

              <ul>
                <li>
                  You are responsible for maintaining the
                  confidentiality of your login credentials.
                </li>
                <li>
                  You must notify us if you suspect unauthorized use
                  of your account.
                </li>
                <li>
                  You must not use another person's account without
                  their permission.
                </li>
                <li>
                  We may restrict or suspend accounts involved in
                  fraudulent or unlawful activity.
                </li>
              </ul>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">03</span>

            <div>
              <h2>Products and Product Information</h2>

              <p>
                We make reasonable efforts to display accurate product
                descriptions, prices, ingredients, images, sizes, and
                availability.
              </p>

              <p>
                However, product images and colours may vary slightly
                depending on your device or screen settings. Actual
                product appearance may differ from the images shown.
              </p>

              <p>
                Ice cream is a temperature-sensitive food product.
                Please follow the storage instructions provided with
                the product and contact us if you have questions about
                ingredients or allergens.
              </p>

              <p>
                Product availability may change without notice.
                We reserve the right to correct inaccurate information
                and discontinue products where necessary.
              </p>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">04</span>

            <div>
              <h2>Orders and Order Confirmation</h2>

              <p>
                When you place an order, you are making a request to
                purchase the selected products at the displayed price
                and under these terms.
              </p>

              <p>
                An order confirmation does not necessarily mean that
                your order has been finally accepted. We may need to
                verify payment, product availability, delivery
                information, or other order details.
              </p>

              <p>
                We reserve the right to reject or cancel an order
                where there is a genuine issue, including incorrect
                pricing, unavailable stock, suspected fraud, or
                delivery restrictions.
              </p>

              <p>
                If we cancel an order after payment has been received,
                any applicable refund will be processed in accordance
                with our refund policy and applicable law.
              </p>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">05</span>

            <div>
              <h2>Prices, Payments and Taxes</h2>

              <p>
                Product prices and applicable charges will be displayed
                during checkout. Prices may change without prior
                notice, but a price change will not alter an already
                accepted order.
              </p>

              <p>
                Applicable taxes, delivery charges, discounts, and
                other fees will be shown during checkout wherever
                applicable.
              </p>

              <p>
                Online payments are processed through the payment
                methods made available at checkout. We do not
                intentionally store complete payment card details
                on our website.
              </p>

              <p>
                You agree to provide accurate payment information and
                authorize the payment method used for your purchase.
                Orders may be held or cancelled if payment is
                unsuccessful or cannot be verified.
              </p>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">06</span>

            <div>
              <h2>Delivery and Shipping</h2>

              <p>
                We deliver to locations where our delivery service is
                available. Delivery availability, charges, and
                estimated delivery times will be communicated during
                checkout or through our order updates.
              </p>

              <p>
                Delivery estimates are approximate and may be affected
                by weather, traffic, operational issues, or other
                circumstances beyond our reasonable control.
              </p>

              <p>
                You are responsible for providing a complete and
                accurate delivery address and contact number.
              </p>

              <p>
                Please ensure someone is available to receive the
                order. For temperature-sensitive products, we
                recommend receiving and storing your order promptly.
              </p>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">07</span>

            <div>
              <h2>Cancellation, Returns and Refunds</h2>

              <p>
                Due to the perishable and temperature-sensitive
                nature of ice cream, returns may not be accepted
                once a product has been delivered, except where
                required by applicable law or our published policy.
              </p>

              <p>
                Cancellation requests must be made as soon as
                possible. An order may not be cancellable once
                preparation, dispatch, or delivery has started.
              </p>

              <p>
                If your order arrives damaged, incorrect, spoiled,
                or otherwise does not meet the applicable
                requirements, please contact us promptly with your
                order number and supporting photographs where
                appropriate.
              </p>

              <p>
                We will review eligible complaints and determine
                the appropriate resolution, which may include
                replacement, refund, or another remedy as required
                by applicable law.
              </p>

              <p>
                Any refund will be processed using the original
                payment method where possible. Processing times
                may depend on your bank or payment provider.
              </p>

              <p>
                These terms do not limit any consumer rights that
                cannot legally be excluded.
              </p>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">08</span>

            <div>
              <h2>Offers, Discounts and Coupons</h2>

              <p>
                Promotional offers, coupon codes, and discounts
                may be subject to specific conditions, validity
                periods, minimum order values, or product
                restrictions.
              </p>

              <p>
                Unless expressly stated otherwise, offers cannot
                be exchanged for cash or combined with other
                promotions.
              </p>

              <p>
                We reserve the right to withdraw or modify a
                promotion where necessary, subject to applicable
                law and any commitments already made to customers.
              </p>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">09</span>

            <div>
              <h2>Food Safety and Customer Responsibilities</h2>

              <p>
                Customers are responsible for reviewing product
                information, ingredients, and allergen information
                before consumption.
              </p>

              <p>
                Please keep ice cream frozen as instructed and
                avoid consuming products that appear damaged,
                improperly stored, or otherwise unsafe.
              </p>

              <p>
                If you have a food allergy or dietary concern,
                contact us before placing your order. We cannot
                guarantee that products are completely free from
                all allergens unless explicitly confirmed.
              </p>

              <p>
                Customers must not misuse our products, website,
                or delivery services.
              </p>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">10</span>

            <div>
              <h2>Website Use and Intellectual Property</h2>

              <p>
                All website content, including text, photographs,
                logos, graphics, designs, and branding, belongs
                to KONFiZ or its respective rights holders unless
                otherwise stated.
              </p>

              <p>
                You may not copy, reproduce, distribute, modify,
                or commercially use our content without prior
                written permission.
              </p>

              <p>
                You agree not to misuse the website, interfere
                with its operation, attempt unauthorized access,
                or use it for unlawful activities.
              </p>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">11</span>

            <div>
              <h2>Privacy and Personal Information</h2>

              <p>
                We collect and use customer information to
                process orders, provide delivery, manage accounts,
                communicate with customers, and improve our
                services.
              </p>

              <p>
                Personal information will be handled in
                accordance with applicable privacy and data
                protection laws and our privacy policy.
              </p>

              <p>
                Please avoid sharing sensitive personal or
                payment information through public channels.
              </p>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">12</span>

            <div>
              <h2>Limitation of Liability</h2>

              <p>
                To the extent permitted by applicable law,
                KONFiZ will not be responsible for indirect or
                consequential losses arising from the use of
                our website or services.
              </p>

              <p>
                Nothing in these terms excludes or limits
                liability that cannot legally be excluded
                or limited, including applicable consumer
                rights.
              </p>

              <p>
                We will make reasonable efforts to maintain
                the availability and security of our website,
                but uninterrupted or error-free operation
                cannot be guaranteed.
              </p>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">13</span>

            <div>
              <h2>Changes to These Terms</h2>

              <p>
                We may update these Terms and Conditions from
                time to time to reflect changes in our services,
                business practices, or legal requirements.
              </p>

              <p>
                Updated terms will be published on this page
                with a revised date. Your continued use of the
                website after changes are published constitutes
                acceptance of the updated terms, to the extent
                permitted by law.
              </p>
            </div>
          </div>

          <div className="terms-section">
            <span className="terms-number">14</span>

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
      </main>
      <Footer />
    </>
  );
};

export default TermsConditions;