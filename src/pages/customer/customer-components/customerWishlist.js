
import React, { useEffect, useState, useCallback } from "react";
import { Heart, ShoppingCart, Trash2, ImageOff } from "lucide-react";

import { useCart } from "../../../context/cartcontext";
import { useAuth } from "../../../context/authContext";
import { PRODUCT_API, API_URL } from "../../../config/api.js";

import "../../../style/customer/wishlist.css";

const CustomerWishlist = () => {
    const { user } = useAuth();
    const { addToCart } = useCart();

    const [wishlist, setWishlist] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const customerId =
        user?._id ||
        user?.id ||
        user?.customerId ||
        user?.customer?._id ||
        "";

    const getImage = (product) => {
        const image =
            product?.image ||
            product?.images?.[0] ||
            product?.imageUrl ||
            product?.thumbnail ||
            "";

        if (typeof image === "string") return image;

        return image?.url || image?.secure_url || image?.src || "";
    };

    const getPrice = (product) => {
        return (
            product?.price ||
            product?.sizes?.[0]?.price ||
            product?.pricing?.sizes?.[0]?.price ||
            0
        );
    };

    const getProductId = (product) => {
        return String(product?._id || product?.id || product?.productId || "");
    };

    const fetchWishlist = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/wishlist`,
                {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load wishlist.");
            }

            const products =
                data.wishlist ||
                data.products ||
                data.data?.wishlist ||
                [];

            setWishlist(products);

        } catch (err) {
            console.error("Wishlist fetch error:", err);
            setError(err.message || "Unable to load wishlist.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (customerId) {
            fetchWishlist();
        } else {
            setLoading(false);
        }
    }, [customerId, fetchWishlist]);

    const handleRemove = async (productId) => {
        try {
            const response = await fetch(
                `${API_URL}/wishlist/${productId}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to remove product.");
            }

            setWishlist((previous) =>
                previous.filter(
                    (product) => getProductId(product) !== String(productId)
                )
            );

        } catch (err) {
            console.error("Remove wishlist error:", err);
            alert(err.message || "Unable to remove product.");
        }
    };

    const handleAddToCart = async (product) => {
        try {
            if (!addToCart) {
                alert("Cart function is unavailable.");
                return;
            }

            await addToCart(product);
        } catch (err) {
            console.error("Add to cart error:", err);
            alert("Unable to add this product to cart.");
        }
    };

    if (loading) {
        return (
            <div className="customer-wishlist">
                <div className="wishlist-loading">
                    Loading your wishlist...
                </div>
            </div>
        );
    }

    return (
        <div className="customer-wishlist">

            <div className="wishlist-heading">
                <div>
                    <h2>My Wishlist</h2>
                    <p>Your favourite KONFiZ ice creams.</p>
                </div>

                <span className="wishlist-count">
                    <Heart size={16} />
                    {wishlist.length} Products
                </span>
            </div>

            {error && (
                <div className="wishlist-error">
                    {error}
                    <button onClick={fetchWishlist}>
                        Retry
                    </button>
                </div>
            )}

            {!error && wishlist.length === 0 && (
                <div className="wishlist-empty">
                    <Heart size={45} strokeWidth={1.4} />
                    <h3>Your wishlist is empty</h3>
                    <p>
                        Save your favourite ice creams here for later.
                    </p>
                </div>
            )}

            {wishlist.length > 0 && (
                <div className="wishlist-grid">

                    {wishlist.map((product) => {
                        const productId = getProductId(product);
                        const image = getImage(product);
                        const price = getPrice(product);

                        return (
                            <div
                                className="wishlist-card"
                                key={productId}
                            >
                                <div className="wishlist-image">

                                    {image ? (
                                        <img
                                            src={image}
                                            alt={product.name || "Ice cream"}
                                            onError={(e) => {
                                                e.currentTarget.style.display = "none";
                                            }}
                                        />
                                    ) : (
                                        <ImageOff size={35} />
                                    )}

                                    <button
                                        type="button"
                                        className="wishlist-remove"
                                        onClick={() => handleRemove(productId)}
                                        aria-label="Remove from wishlist"
                                    >
                                        <Trash2 size={17} />
                                    </button>
                                </div>

                                <div className="wishlist-card-info">
                                    <h3>{product.name || product.itemName}</h3>

                                    {product.flavour && (
                                        <p>{product.flavour}</p>
                                    )}

                                    <strong>
                                        ₹{Number(price).toFixed(2)}
                                    </strong>

                                    <button
                                        type="button"
                                        className="wishlist-cart-button"
                                        onClick={() => handleAddToCart(product)}
                                    >
                                        <ShoppingCart size={17} />
                                        Add to Cart
                                    </button>
                                </div>
                            </div>
                        );
                    })}

                </div>
            )}

        </div>
    );
};

export default CustomerWishlist;
