
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../config/api";
import "../style/popularProduct.css";

// =====================================
// CREATE PRODUCT SLUG
// =====================================

const createSlug = (name) => {
    return name
        ?.toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "";
};

// =====================================
// POPULAR PRODUCTS COMPONENT
// =====================================

const PopularProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const fetchProducts = async () => {
            try {
                const response = await fetch(`${API_URL}/products`);

                if (!response.ok) {
                    throw new Error(
                        `Failed to fetch products: ${response.status}`
                    );
                }

                const data = await response.json();

                const productList = Array.isArray(data)
                    ? data
                    : Array.isArray(data.products)
                        ? data.products
                        : [];

                const popularProducts = productList
                    .filter((product) =>
                        product.status !== "inactive" &&
                        product.status !== false &&
                        product.available !== false
                    )
                    .sort((a, b) => {
                        const aPopular = Boolean(
                            a.isPopular || a.featured
                        );

                        const bPopular = Boolean(
                            b.isPopular || b.featured
                        );

                        return Number(bPopular) - Number(aPopular);
                    })
                    .slice(0, 4);

                if (isMounted) {
                    setProducts(popularProducts);
                }

            } catch (error) {
                if (isMounted) {
                    console.error(
                        "Popular products error:",
                        error
                    );
                    setProducts([]);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchProducts();

        return () => {
            isMounted = false;
        };
    }, []);

    // =====================================
    // LOADING STATE
    // =====================================

    if (loading) {
        return (
            <section className="popular-products-section">
                <div className="popular-products-heading">
                    <span>OUR CUSTOMER FAVOURITES</span>
                    <h2>Popular Products</h2>
                    <p>Discover the flavours everyone loves!</p>
                </div>

                <p className="popular-products-message">
                    Loading delicious products...
                </p>
            </section>
        );
    }

    // =====================================
    // MAIN UI
    // =====================================

    return (
        <section className="popular-products-section">

            <div className="popular-products-heading">
                <span>OUR CUSTOMER FAVOURITES</span>
                <h2>Popular Products</h2>
                <p>Discover the flavours everyone loves!</p>
            </div>

            {products.length > 0 ? (

                <div className="popular-products-grid">

                    {products.map((product) => {

                        const productSlug =
                            product.slug || createSlug(product.name);

                        const productId =
                            product._id || product.id || productSlug;

                        const productImage =
                            product.image ||
                            product.images?.[0] ||
                            "/placeholder.png";

                        const productPrice =
                            product.price ??
                            product.sizes?.[0]?.price ??
                            "";

                        return (
                            <Link
                                to={`/products/${productSlug}`}
                                className="popular-product-card"
                                key={productId}
                            >

                                <div className="popular-product-image">
                                    <img
                                        src={productImage}
                                        alt={
                                            product.name ||
                                            "KONFiZ Ice Cream"
                                        }
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>

                                <div className="popular-product-info">

                                    <h3>
                                        {product.name}
                                    </h3>

                                    {product.description && (
                                        <p>
                                            {product.description}
                                        </p>
                                    )}

                                    {productPrice !== "" && (
                                        <span className="popular-product-price">
                                            ₹{productPrice}
                                        </span>
                                    )}

                                    <span className="popular-product-link">
                                        View Product →
                                    </span>

                                </div>

                            </Link>
                        );
                    })}

                </div>

            ) : (

                <p className="popular-products-message">
                    Our popular products will be available soon.
                </p>

            )}

            <Link
                to="/products"
                className="popular-view-all"
            >
                Explore All Products →
            </Link>

        </section>
    );
};

export default PopularProducts;
