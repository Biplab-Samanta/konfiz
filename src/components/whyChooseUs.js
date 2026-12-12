 
import React from "react";
import "../style/whychooseus.css";

const features = [
    {
        icon: "",
        title: "Made with Pure Milk",
        description: "Rich, creamy goodness made from pure milk"
    },
    {
        icon: "",
        title: "No Added Preservatives",
        description: " Enjoy the natural goodness without added preservatives"
    },
    {
        icon: "",
        title: "Made with Real Fruits",
        description: "Authentic fruit flavours made using real fruit"
    },
    {
        icon: "",
        title: "Rich & Creamy Texture",
        description: "Smooth, velvety texture for a truly indulgent experience"
    },
    {
        icon: "",
        title: "Authentic Taste & Premium Quality",
        description: "A delicious gelato experience crafted for those who love quality and great taste"
    },
    {
        icon: "",
        title: "Freshly Made",
        description: "Every batch is freshly made to deliver delightful taste and quality in every serving"
    }
];

const WhyChooseUs = () => {
    return (
        <section className="why-choose-section">

            <div className="why-choose-heading">
                <span className="why-subtitle">THE KONFIZ DIFFERENCE</span>

                <h2>Scoop Up Your </h2>
                <p> With pure milk fat, enjoy the creamy gelato with silkier and smoother mouthfeel </p>
            </div>

            <div className="why-choose-grid">
                {features.map((item, index) => (
                    <div className="why-choose-card" key={index}>
                        <div className="why-icon">
                            {item.icon}
                        </div>

                        <h3>{item.title}</h3>

                        <p>{item.description}</p>
                    </div>
                ))}
            </div>

        </section>
    );
};

export default WhyChooseUs;
