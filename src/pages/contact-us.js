
import React, {} from "react";
import Navbar from "../components/navber";
import Footer from "../components/footer";
import Reachout from "../../src/components/ReachOut";
import "../style/contact.css";


function Contact() {
    return (
        <div className="contact-page">

            <Navbar />

            <section className="contact-banner">
                <div className="contact-banner-content">
                    <span>WE WOULD LOVE TO HEAR FROM YOU</span>

                    <h1>
                        Get In <span>Touch</span>
                    </h1>

                    <p>
                        Every great connection starts with a conversation.
                        Let's make something wonderful together.
                    </p>

                    <div className="contact-breadcrumb">
                        <a href="/">Home</a>
                        <span>/</span>
                        <span>Contact Us</span>
                    </div>
                </div>
            </section>

            <Reachout />

            <Footer />

        </div>
    );
}

export default Contact;
