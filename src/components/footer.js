
import React, {  } from "react";
import { Link } from "react-router-dom";
import DynamicIcon from "./dynamicIcon";
import imageSchema from "../data/imageschema";

import "../style/footer.css";

<<<<<<< HEAD
function Footer() {   
    return (
        <footer className="konfiz-footer">        
=======
function Footer() {

   
    return (
        <footer className="konfiz-footer">

         


>>>>>>> 7fea076005068c1ba4c7eacabe6edef4fcbf3a18
            {/* MAIN FOOTER */}
            <div className="footer-main">

                {/* BRAND */}
                <div className="footer-brand">
                    <Link to="/" className="footer-logo">
                        <span className="footer-logo-icon"> <img
                            src={imageSchema.brand.logo.src}
                            alt={imageSchema.brand.logo.alt}
                            className="navbar-logo"
                        /></span>

                    </Link>

                    <p className="footer-tagline">
                        ICE CREAM & HAPPINESS
                    </p>

                    <p className="footer-description">
                        Bringing smiles, happiness and delicious
                        moments with every scoop. Made with love,
                        served with happiness!
                    </p>

                    
                </div>


                {/* QUICK LINKS */}
                <div className="footer-column">
                    <h3>Quick Links</h3>
                    <ul>
                          <li><Link to="/contact">Contact Us</Link></li>
                        <li><Link to="/products">Our Products</Link></li>
                        <li><Link to="/franchise">Franchise</Link></li>
                        <li><Link to="/cart">My Cart</Link></li>
                    </ul>
                </div>              


                {/* CUSTOMER SUPPORT */}
                <div className="footer-column">
                    <h3>Customer Care</h3>
                    <ul>
                        <li><Link to="/faq">FAQs</Link></li>
                        <li><Link to="/cart">Track Cart</Link></li>
                        <li><Link to="/privacy-policy">Privacy Policy</Link></li>
                        <li><Link to="/terms-and-conditions">Terms & Conditions</Link></li>
                    </ul>
                </div>


                {/* CONTACT */}
                <div className="footer-column footer-contact">
                    <h3>Get in Touch</h3>
                    <p><DynamicIcon
                        name="location"
                        size={14}
                    /> West Bengal, India</p>
                    <p>
                        <DynamicIcon
                            name="email"
                            size={14}
                        />
                        <a href="mailto:smg.biplab@gmail.com">
                            smg.biplab@gmail.com
                        </a>
                    </p>

                    <p>
                        <DynamicIcon
                            name="phone"
                            size={14}
                        />
                        <a href="tel:+919230967112">
                            +91 9230967112
                        </a>
                    </p>

                    <p><DynamicIcon
                        name="clock"
                        size={14}
                    /> Mon – Sun: 10 AM – 10 PM</p>
                </div>

                {/* social links  */}
                <div className="footer-column">
                    <h3>Social Links</h3>
                    <div className="footer-socials">
                        <a href="#"
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Instagram">
                            <svg
                                className="social-icon instagram-icon"
                                width="24px"
                                height="24px"
                                viewBox="0 0 24 24"
                                role="img"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <title>Instagram icon</title>
                                <path
                                    fill="currentColor"
                                    d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm0 2A3.8 3.8 0 0 0 4 7.8v8.4A3.8 3.8 0 0 0 7.8 20h8.4a3.8 3.8 0 0 0 3.8-3.8V7.8A3.8 3.8 0 0 0 16.2 4H7.8ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.25-3.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5Z"
                                />
                            </svg>
                            Instagram
                        </a>

                        <a href="#"
                            target="_blank"
                            rel="noreferrer"
                            aria-label="Facebook">
                            <svg width="24px" height="24px" viewBox="0 0 24 24" role="img" xmlns="http://www.w3.org/2000/svg">
                            <title>Facebook icon</title>
                            <path fill="currentColor" 
                            d="M23.9981 11.9991C23.9981 5.37216 18.626 0 11.9991 0C5.37216 0 0 5.37216 0 11.9991C0 17.9882 4.38789 22.9522 10.1242 23.8524V15.4676H7.07758V11.9991H10.1242V9.35553C10.1242 6.34826 11.9156 4.68714 14.6564 4.68714C15.9692 4.68714 17.3424 4.92149 17.3424 4.92149V7.87439H15.8294C14.3388 7.87439 13.8739 8.79933 13.8739 9.74824V11.9991H17.2018L16.6698 15.4676H13.8739V23.8524C19.6103 22.9522 23.9981 17.9882 23.9981 11.9991Z" /></svg>
                            Facebook
                        </a>

                        <a href="#"
                            target="_blank"
                            rel="noreferrer"
                            aria-label="YouTube">
                            <svg
                                className="social-icon youtube-icon"
                                width="24px"
                                height="24px"
                                viewBox="0 0 24 24"
                                role="img"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <title>YouTube icon</title>
                                <path
                                    fill="currentColor"
                                    d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"
                                />
                            </svg>
                            YouTube
                        </a>
                    </div>
                </div>

<<<<<<< HEAD
=======

                {/* QUICK LINKS */}
                <div className="footer-column">
                    <h3>Quick Links</h3>

                    <ul>
                          <li><Link to="/contact">Contact Us</Link></li>
                        <li><Link to="/products">Our Products</Link></li>
                        <li><Link to="/our-story">Our Story</Link></li>
                        <li><Link to="/cart">My Cart</Link></li>
                    </ul>
                </div>              


                {/* CUSTOMER SUPPORT */}
                <div className="footer-column">
                    <h3>Customer Care</h3>

                    <ul>
                        <li><Link to="/faq">FAQs</Link></li>
                        <li><Link to="/orders">Track Order</Link></li>
                        <li><Link to="/privacy-policy">Privacy Policy</Link></li>
                        <li><Link to="/terms-and-conditions">Terms & Conditions</Link></li>
                    </ul>
                </div>


                {/* CONTACT */}
                <div className="footer-column footer-contact">
                    <h3>Get in Touch</h3>

                    <p><DynamicIcon
                        name="location"
                        size={14}
                    /> West Bengal, India</p>

                    <p>
                        <DynamicIcon
                            name="email"
                            size={14}
                        />
                        <a href="mailto:smg.biplab@gmail.com">
                            smg.biplab@gmail.com
                        </a>
                    </p>

                    <p>
                        <DynamicIcon
                            name="phone"
                            size={14}
                        />
                        <a href="tel:+919230967112">
                            +91 9230967112
                        </a>
                    </p>

                    <p><DynamicIcon
                        name="clock"
                        size={14}
                    /> Mon – Sun: 10 AM – 10 PM</p>
                </div>

>>>>>>> 7fea076005068c1ba4c7eacabe6edef4fcbf3a18
            </div>


            {/* BOTTOM FOOTER */}
            <div className="footer-bottom">
                <p> © {new Date().getFullYear()} KONFiZ. All Rights Reserved. </p>
                <p className="footer-made">  Made with Love for Ice Cream Lovers </p>
                <div className="footer-payment">
                    <span>We Accept:</span>
                    <strong>UPI</strong>
                    <strong>VISA</strong>
                    <strong>RuPay</strong>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
