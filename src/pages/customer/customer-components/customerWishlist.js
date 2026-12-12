
import React, { useEffect, useState, useCallback} from "react";
import { Heart, ShoppingCart, Trash2, ImageOff} from "lucide-react";

import { useCart } from "../../../context/cartcontext";
import { useAuth } from "../../../context/authContext";
import { API_URL } from "../../../config/api.js";

import "../../../style/customer/wishlist.css";

const CustomerWishlist = () => {

    const { user } = useAuth();
    const { addToCart } = useCart();

    const [wishlist, setWishlist] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // CUSTOMER ID

    const customerId =
        user?.customerId ||
        user?.id ||
        user?._id ||
        user?.customer?._id ||
        "";

    // WISHLIST STORAGE KEY

    const wishlistKey = customerId
        ? `konfiz_wishlist_${customerId}`
        : "";

    // GET PRODUCT ID

    const getProductId = (product) => {
        return String(
            product?._id ||
            product?.id ||
            product?.sku ||
            product?.productId ||
            ""
        );
    };

    // GET IMAGE

    const getImage = (product) => {

        const image =
            product?.image ||
            product?.images?.[0] ||
            product?.imageUrl ||
            product?.thumbnail ||
            "";

        if (typeof image === "string") {
            return image;
        }

        return (
            image?.url ||
            image?.secure_url ||
            image?.src ||
            ""
        );
    };

    // GET PRICE

    const getPrice = (product) => {

        const price =
            product?.offerPrice ??
            product?.sizes?.[0]?.price ??
            product?.pricing?.sizes?.[0]?.price ??
            product?.price ??
            0;

        return Number(price) || 0;
    };

    // READ WISHLIST FROM LOCAL STORAGE

    const readWishlist = useCallback(() => {

        if (!wishlistKey) {
            setWishlist([]);
            return;
        }

        try {

            const savedWishlist = localStorage.getItem(wishlistKey);

            const parsedWishlist = savedWishlist
                ? JSON.parse(savedWishlist)
                : [];

            setWishlist(
                Array.isArray(parsedWishlist)
                    ? parsedWishlist
                    : []
            );

        } catch (err) {

            console.error("Wishlist storage error:", err);
            setWishlist([]);

        }

    }, [wishlistKey]);

    // FETCH PRODUCTS FROM MONGODB

    const fetchProducts = useCallback(async () => {

        try {

            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/products`,
                {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store"
                }
            );

            const result = await response.json();

            if (!response.ok || result.success === false) {
                throw new Error(
                    result.message || "Unable to fetch products."
                );
            }

            const productList = Array.isArray(result)
                ? result
                : Array.isArray(result.products)
                    ? result.products
                    : Array.isArray(result.data?.products)
                        ? result.data.products
                        : [];

            setProducts(productList);

        } catch (err) {

            console.error("Product fetch error:", err);
            setError(err.message || "Unable to load products.");

        } finally {

            setLoading(false);

        }

    }, []);

    // INITIAL LOAD

    useEffect(() => {

        if (!customerId) {
            setWishlist([]);
            setProducts([]);
            setLoading(false);
            return;
        }

        readWishlist();
        fetchProducts();

    }, [customerId, readWishlist, fetchProducts]);

    // LISTEN FOR WISHLIST UPDATES

    useEffect(() => {

        if (!wishlistKey) return;

        const handleWishlistUpdate = () => {
            readWishlist();
        };

        window.addEventListener(
            "konfiz-wishlist-updated",
            handleWishlistUpdate
        );

        window.addEventListener(
            "storage",
            handleWishlistUpdate
        );

        return () => {

            window.removeEventListener(
                "konfiz-wishlist-updated",
                handleWishlistUpdate
            );

            window.removeEventListener(
                "storage",
                handleWishlistUpdate
            );

        };

    }, [wishlistKey, readWishlist]);

    // MATCH WISHLIST WITH MONGODB PRODUCTS

    const wishlistProducts = wishlist
        .map((item) => {

            const wishlistId = String(
                item?.id ||
                item?.productId ||
                ""
            );

            const product = products.find(
                (p) => getProductId(p) === wishlistId
            );

            return product || null;

        })
        .filter(Boolean);

    // REMOVE FROM WISHLIST

    const handleRemove = (productId) => {

        try {

            const updatedWishlist = wishlist.filter(
                (item) =>
                    String(item.id || item.productId) !==
                    String(productId)
            );

            localStorage.setItem(
                wishlistKey,
                JSON.stringify(updatedWishlist)
            );

            setWishlist(updatedWishlist);

            window.dispatchEvent(
                new Event("konfiz-wishlist-updated")
            );

        } catch (err) {

            console.error("Remove wishlist error:", err);

            alert("Unable to remove product from wishlist.");

        }

    };

    // ADD TO CART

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

    // LOADING

    if (loading) {

        return (
            <div className="customer-wishlist">
                <div className="wishlist-loading">
                    Loading your wishlist...
                </div>
            </div>
        );

    }

    // NOT LOGGED IN

    if (!customerId) {

        return (
            <div className="customer-wishlist">
                <div className="wishlist-empty">
                    <Heart size={45} strokeWidth={1.4} />

                    <h3>Please login first</h3>

                    <p>
                        Login to view your favourite KONFiZ products.
                    </p>
                </div>
            </div>
        );

    }

    // MAIN UI

    return (

        <div className="customer-wishlist">

            {/* HEADER */}

            <div className="wishlist-heading">

                <div>
                    <h2>My Wishlist</h2>

                    <p>
                        Your favourite KONFiZ ice creams.
                    </p>
                </div>

                <span className="wishlist-count">
                    <Heart size={16} />

                    {wishlist.length} Products
                </span>

            </div>

            {/* ERROR */}

            {error && (

                <div className="wishlist-error">

                    {error}

                    <button
                        type="button"
                        onClick={fetchProducts}
                    >
                        Retry
                    </button>

                </div>

            )}

            {/* EMPTY WISHLIST */}

            {!error && wishlist.length === 0 && (

                <div className="wishlist-empty">

                    <Heart size={45} strokeWidth={1.4} />

                    <h3>Your wishlist is empty</h3>

                    <p>
                        Save your favourite ice creams here for later.
                    </p>

                </div>

            )}

            {/* PRODUCTS NOT FOUND */}

            {!error &&
                wishlist.length > 0 &&
                wishlistProducts.length === 0 && (

                    <div className="wishlist-empty">

                        <ImageOff size={40} />

                        <h3>Products unavailable</h3>

                        <p>
                            Your saved products could not be found.
                        </p>

                    </div>

                )}

            {/* WISHLIST PRODUCTS */}

            {wishlistProducts.length > 0 && (

                <div className="wishlist-grid">

                    {wishlistProducts.map((product) => {

                        const productId = getProductId(product);
                        const image = getImage(product);
                        const price = getPrice(product);

                        return (

                            <div
                                className="wishlist-card"
                                key={productId}
                            >

                                {/* IMAGE */}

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

                                    {/* REMOVE */}

                                    <button
                                        type="button"
                                        className="wishlist-remove"
                                        onClick={() =>
                                            handleRemove(productId)
                                        }
                                        aria-label="Remove from wishlist"
                                    >
                                        <Trash2 size={17} />
                                    </button>

                                </div>

                                {/* PRODUCT DETAILS */}

                                <div className="wishlist-card-info">

                                    <h3>
                                        {product.name || product.itemName}
                                    </h3>

                                    {product.flavour && (
                                        <p>{product.flavour}</p>
                                    )}

                                    <strong>
                                        ₹{price.toFixed(2)}
                                    </strong>

                                    {/* ADD TO CART */}

                                    <button
                                        type="button"
                                        className="wishlist-cart-button"
                                        onClick={() =>
                                            handleAddToCart(product)
                                        }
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
