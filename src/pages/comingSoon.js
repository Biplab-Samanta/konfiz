
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clock, IceCream, Sparkles } from "lucide-react";

import Navbar from "../components/navber.js";
import Footer from "../components/footer.js";

import "../style/comingSoon.css";

const API_URL =
    process.env.REACT_APP_API_URL ||
    (process.env.NODE_ENV === "production"
        ? "https://api.konfiz.in/api"
        : "http://localhost:5000/api");

const ComingSoon = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

   
useEffect(() => {
    const loadProducts = async () => {
        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/products`);

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const result = await response.json();

            const productList = Array.isArray(result)
                ? result
                : result.products || result.data || [];

            const popularProducts = productList.filter(product =>
                product.isPopular === true ||
                product.isFeatured === true ||
                product.popular === true ||
                product.featured === true
            );

            setProducts(
                (popularProducts.length > 0
                    ? popularProducts
                    : productList
                ).slice(0, 4)
            );

        } catch (error) {
            console.error("KONFiZ Product Fetch Error:", error);

            // Keep Coming Soon page working even if API fails
            setProducts([]);

        } finally {
            setLoading(false);
        }
    };

    loadProducts();
}, []);


    const getImage = (product) => {
        const image =
            product.image ||
            product.images?.[0] ||
            product.thumbnail;

        if (!image) return "";

        if (image.startsWith("http")) return image;

        const backendURL = API_URL.replace(/\/api\/?$/, "");

        return `${backendURL}/${image.replace(/^\/+/, "")}`;
    };

    const getPrice = (product) => {
        return (
            product.price ??
            product.sizes?.[0]?.price ??
            product.pricing?.sizes?.[0]?.price ??
            null
        );
    };

    return (
        <>
            <Navbar />

            <main className="coming-soon-page">

                {/* HERO SECTION */}
                <section className="coming-hero">

                    <div className="coming-hero-content">

                        <span className="coming-label">
                            <Sparkles size={16} />
                            SOMETHING DELICIOUS IS COMING
                        </span>

                        <h1>
                            Happiness Is
                            <span> Coming Soon!</span>
                        </h1>

                        <p className="coming-description">
                            Get ready to experience a world of creamy
                            indulgence, delightful flavours and unforgettable
                            moments with KONFiZ.
                        </p>

                        <div className="coming-actions">
                            <Link to="/products" className="coming-button">
                                Explore Products
                                <ArrowRight size={18} />
                            </Link>

                            <span className="coming-note">
                                <Clock size={16} />
                                Stay tuned for our launch!
                            </span>
                        </div>

                    </div>

                    <div className="coming-hero-visual">
                        <div className="coming-circle">
                            <div className="coming-circle-inner">
                                <IceCream size={100} strokeWidth={1.2} />
                                <span>KONFiZ</span>
                                <small>ICE CREAM & HAPPINESS</small>
                            </div>
                        </div>

                        <span className="coming-decoration decor-one">🍦</span>
                        <span className="coming-decoration decor-two">🍓</span>
                        <span className="coming-decoration decor-three">🍫</span>
                    </div>

                </section>

                {/* POPULAR PRODUCTS */}
                <section className="coming-products">

                    <div className="coming-section-heading">
                        <span>OUR DELICIOUS COLLECTION</span>
                        <h2>Popular Products</h2>
                        <p>
                            A little preview of the happiness waiting for you.
                        </p>
                    </div>

                    {loading ? (
                        <div className="coming-product-message">
                            Loading delicious products...
                        </div>
                    ) : products.length > 0 ? (

                        <div className="coming-product-grid">

                            {products.map((product, index) => {
                                const image = getImage(product);
                                const price = getPrice(product);

                                return (
                                    <article
                                        className="coming-product-card"
                                        key={product._id || product.id || index}
                                    >
                                        <div className="coming-product-image">

                                            {image ? (
                                                <img
                                                    src={image}
                                                    alt={product.name || product.title}
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="coming-image-placeholder">
                                                    🍨
                                                </div>
                                            )}

                                            <span className="coming-product-tag">
                                                Popular
                                            </span>

                                        </div>

                                        <div className="coming-product-info">

                                            <h3>
                                                {product.name || product.title}
                                            </h3>

                                            <p>
                                                {product.shortDescription ||
                                                    product.description ||
                                                    "A delicious KONFiZ creation made to bring happiness."}
                                            </p>

                                            {price !== null && (
                                                <div className="coming-product-price">
                                                    ₹{price}
                                                </div>
                                            )}

                                        </div>
                                    </article>
                                );
                            })}

                        </div>

                    ) : (
                        <div className="coming-product-message">
                            Our delicious collection is getting ready!
                        </div>
                    )}

                    <div className="coming-bottom-action">
                        <Link to="/products">
                            Discover All Products
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                </section>

                {/* BOTTOM BANNER */}
                <section className="coming-bottom-banner">
                    <h2>Stay Sweet. Stay Excited.</h2>
                    <p>
                        Something wonderful is being prepared just for you.
                    </p>
                    <span>ICE CREAM & HAPPINESS</span>
                </section>

            </main>

            <Footer />
        </>
    );
};

export default ComingSoon;
