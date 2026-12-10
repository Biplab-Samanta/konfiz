
import React, { useEffect, useState } from "react";
import { Search, ArrowRight, Clock, IceCream, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Navbar from "../../components/navber.js";
import Footer from "../../components/footer.js";

import frontProductSchema from "./frontProductschema.js";

import "../../style/extra/frontProduct.css";
import "../../style/comingSoon.css";

function FrontProduct() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    // PRODUCT DETAIL NAVIGATION
    const makeSlug = (name) =>
        name?.toLowerCase().trim().replace(/\s+/g, "-");

    const openProduct = (product) => {
        navigate(`/products/details/${makeSlug(getName(product))}`);
    };

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch(
                    "https://api.konfiz.in/api/products"
                );

                if (!response.ok) {
                    throw new Error("Unable to fetch products");
                }

                const data = await response.json();

                setProducts(
                    Array.isArray(data)
                        ? data
                        : data.products || data.data || []
                );
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    const getImage = (product) => {
        const fields = frontProductSchema.product.imageFields;

        for (const field of fields) {
            const value = product[field];

            if (typeof value === "string" && value) return value;

            if (Array.isArray(value) && value.length) {
                const first = value[0];

                if (typeof first === "string") return first;

                return first?.url || first?.image || "";
            }
        }

        return "";
    };

    const getName = (product) => {
        return (
            product.name ||
            product.productName ||
            "Ice Cream"
        );
    };

    const getPrice = (product) => {
        return (
            product.price ??
            product.sizes?.[0]?.price ??
            product.pricing?.sizes?.[0]?.price ??
            0
        );
    };

    const getOfferPrice = (product) => {
        return (
            product.offerPrice ??
            product.sizes?.[0]?.offerPrice ??
            product.pricing?.sizes?.[0]?.offerPrice ??
            null
        );
    };

    const filteredProducts = products.filter((product) =>
        getName(product).toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <Navbar />

            <main className="front-product">

                {/* COMING SOON BANNER */}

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

                            <a
                                href="#our-products"
                                className="coming-button"
                            >
                                Explore Products
                                <ArrowRight size={18} />
                            </a>

                            <span className="coming-note">
                                <Clock size={16} />
                                Stay tuned for our launch!
                            </span>

                        </div>

                    </div>

                    <div className="coming-hero-visual">

                        <div className="coming-circle">

                            <div className="coming-circle-inner">

                                <IceCream
                                    size={100}
                                    strokeWidth={1.2}
                                />

                                <span>KONFiZ</span>

                                <small>
                                    ICE CREAM & HAPPINESS
                                </small>

                            </div>

                        </div>

                        <span className="coming-decoration decor-one">
                            🍦
                        </span>

                        <span className="coming-decoration decor-two">
                            🍓
                        </span>

                        <span className="coming-decoration decor-three">
                            🍫
                        </span>

                    </div>

                </section>

                {/* EXISTING SEARCH */}

                <section className="fp-search" id="our-products">

                    <div className="fp-search-box">

                        <Search size={20} />

                        <input
                            type="text"
                            placeholder={
                                frontProductSchema.search.placeholder
                            }
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                        {search && (
                            <button onClick={() => setSearch("")}>
                                Clear
                            </button>
                        )}

                    </div>

                </section>

                {/* EXISTING PRODUCTS SECTION */}

                <section className="fp-products">

                    <div className="fp-products-heading">
                        <h2>Our Products</h2>

                        <span>
                            {filteredProducts.length} Products
                        </span>
                    </div>

                    {loading ? (
                        <p className="fp-message">
                            Loading products...
                        </p>
                    ) : filteredProducts.length === 0 ? (
                        <p className="fp-message">
                            No products found.
                        </p>
                    ) : (
                        <div className="fp-product-grid">

                            {filteredProducts.map((product, index) => (
                                <div
                                    className="fp-product-card"
                                    key={product._id || product.id || index}
                                    onClick={() => openProduct(product)}
                                    style={{ cursor: "pointer" }}
                                >

                                    {/* PRODUCT IMAGE */}

                                    <div
                                        className="fp-product-image"
                                        onClick={() => openProduct(product)}
                                        role="link"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (
                                                e.key === "Enter" ||
                                                e.key === " "
                                            ) {
                                                e.preventDefault();
                                                openProduct(product);
                                            }
                                        }}
                                    >
                                        {getImage(product) ? (
                                            <img
                                                src={getImage(product)}
                                                alt={getName(product)}
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div className="fp-no-image">
                                                No Image
                                            </div>
                                        )}
                                    </div>

                                    {/* PRODUCT DETAILS */}

                                    <div className="fp-product-details">

                                        <h3
                                            onClick={() => openProduct(product)}
                                            style={{ cursor: "pointer" }}
                                        >
                                            {getName(product)}
                                        </h3>

                                        <div className="fp-product-price">

                                            {getOfferPrice(product) > 0 &&
                                                getOfferPrice(product) < getPrice(product) ? (
                                                <>
                                                    <span className="fp-offer-price">
                                                        ₹{getOfferPrice(product)}
                                                    </span>

                                                    <span className="fp-original-price">
                                                        ₹{getPrice(product)}
                                                    </span>

                                                    <span className="fp-discount">
                                                        {Math.round(
                                                            ((getPrice(product) - getOfferPrice(product)) /
                                                                getPrice(product)) * 100
                                                        )}% OFF
                                                    </span>
                                                </>
                                            ) : (
                                                <span className="fp-offer-price">
                                                    ₹{getPrice(product)}
                                                </span>
                                            )}

                                        </div>

                                    </div>

                                </div>
                            ))}

                        </div>
                    )}

                </section>

            </main>

            <Footer />
        </>
    );
}

export default FrontProduct;
