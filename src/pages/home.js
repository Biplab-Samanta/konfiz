
import React, { useEffect, useState } from "react";
// import { Link } from "react-router-dom";


// component parts 
import Navbar from "../components/navber";
import Footer from "../components/footer";

import HeroSlider from "../components/heroSlider";
import DynamicVideo from "../components/DynamicVideo";
import ProductGallery from "../components/productGallery/productGallery";
import TestimonialSection from "../components/testimonials/testimonial_components";
import WhyChooseUs from "../components/whyChooseUs";
import ReachOut from "../components/ReachOut";



// schema 
import videoSchema from "../data/videoschema";

// css part 
import "../../src/App.css";

// API CONFIGURATION
import { API_URL } from "../config/api.js";

// HOME COMPONENT

function Home() {

    // STATES

    const [products, setProducts] = useState([]);
    const [productsLoading, setProductsLoading] = useState(true);

    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");


    // PRODUCT SLUG HELPER

    const generateSlug = (name = "") => {

        return name
            .toString()
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");

    };
    // FETCH PRODUCTS FROM MONGODB

    useEffect(() => {

        const fetchProducts = async () => {

            try {

                setProductsLoading(true);

                const response = await fetch(`${API_URL}/products`);

                if (!response.ok) {
                    throw new Error("Failed to fetch products");
                }

                const data = await response.json();

                const productList = Array.isArray(data)
                    ? data
                    : Array.isArray(data.products)
                        ? data.products
                        : [];

                // Normalize MongoDB product IDs
                const normalizedProducts = productList.map(product => ({
                    ...product,
                    id: product._id || product.id
                }));

                setProducts(normalizedProducts);

            } catch (error) {

                console.error("Home product loading error:", error);

                setProducts([]);

            } finally {

                setProductsLoading(false);

            }

        };

        fetchProducts();

    }, []);

    // BEST SELLING PRODUCTS

    const popularProducts = products
        .filter(product =>
            product.status !== "inactive" &&
            product.status !== false &&
            product.available !== false
        )
        .sort((a, b) => {

            const aFeatured =
                a.isPopular === true || a.featured === true;

            const bFeatured =
                b.isPopular === true || b.featured === true;

            return Number(bFeatured) - Number(aFeatured);

        })
        .slice(0, 4);

    // NEWSLETTER SUBSCRIPTION

    const subscribe = (e) => {

        e.preventDefault();

        if (!email.trim()) return;

        setMessage("Thank you! You're on our sweet list with love.");

        setEmail("");

    };

    // RENDER

    return (

        <div className="home-page">

            <Navbar />

            <HeroSlider />

            {/* POPULAR PRODUCTS */}

            {/* <section className="popular-products" id="products">

                <div className="section-heading">

                    <span className="eyebrow">
                        OUR BEST COLLECTION
                    </span>

                    <h2>
                        Best Selling <span>Products</span>
                    </h2>

                    <p>
                        Discover the flavours everyone loves.
                    </p>

                </div>

                {productsLoading ? (

                    <div className="no-products">
                        <h3>Loading our delicious collection...</h3>
                    </div>

                ) : popularProducts.length > 0 ? (

                    <div className="product-grid">

                        {popularProducts.map((product) => {

                            const productSlug =
                                product.slug || generateSlug(product.name);

                            return (

                                <Link
                                    to={`/products/details/${productSlug}`}
                                    className="product-card"
                                    key={product._id || product.id}
                                >

                                    <div className="product-image">

                                        <img
                                            src={product.image}
                                            alt={product.name}
                                            loading="lazy"
                                        />

                                        {(product.tag || product.isPopular) && (

                                            <span className="product-tag">
                                                {product.tag || "Popular"}
                                            </span>

                                        )}

                                    </div>

                                    <div className="product-info">

                                        <h3>{product.name}</h3>

                                        <p>
                                            {product.description ||
                                                "Deliciously made with love, just for you."}
                                        </p>

                                        <div className="product-card-bottom">

                                            <span className="product-price">
                                                ₹{product.price}
                                            </span>

                                            <span className="product-view-link">
                                                View Product →
                                            </span>

                                        </div>

                                    </div>

                                </Link>

                            );

                        })}

                    </div>

                ) : (

                    <div className="no-products">

                        <h3>
                            Our delicious collection is coming soon!
                        </h3>

                        <p>
                            We are preparing something special for you.
                        </p>

                    </div>

                )}

                <div className="view-all-products">

                    <Link to="/products" className="primary-btn">
                        Explore All Products →
                    </Link>

                </div>

            </section> */}

            {/* category slider need */}


            {/*   VIDEO SECTION */}

            <DynamicVideo video={videoSchema.home} />


            {/* product slider need */}


            {/*  WHY CHOOSE US */}
            <WhyChooseUs />
            

            {/*  B2C TESTIMONIALS */}
            <TestimonialSection type="b2c" layout="cards" limit={8} />

            {/*  PRODUCT GALLERY */}
            <ProductGallery />          

            {/*  REACH OUT */}
            <ReachOut />

            {/*  FOOTER */}
            <Footer />

        </div>

    );

}

export default Home;
