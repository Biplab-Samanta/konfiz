import React from "react";
// component parts 
import Navbar from "../components/navber";
import Footer from "../components/footer";
import FAQ from "../components/faq";


function Faq() {
    return (
       <>
       <Navbar/>
       <main>
          {/* FAQ*/}
        
                    <FAQ
                        heading="Frequently Asked Questions"
                        subheading="Everything you need to know about enjoying KONFiZ."
                        limit={10}
                    />
       </main>
       <Footer />
       </>
    );
}

export default Faq;
