
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState
} from "react";

import { API_URL } from "../config/api.js";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

// =====================================
// HELPERS
// =====================================

const getProductId = (product) => {
    return String(
        product?._id ||
        product?.productId ||
        product?.id ||
        ""
    ).trim();
};

const getGstRate = (product) => {
    const value = product?.gstRate;

    if (value === null || value === undefined || value === "") {
        return 0;
    }

    const rate = Number(value);

    return Number.isFinite(rate) && rate >= 0 ? rate : 0;
};

const getPrice = (item) => {
    const price = Number(item?.price);
    return Number.isFinite(price) && price >= 0 ? price : 0;
};

const getQuantity = (item) => {
    const quantity = Number(item?.quantity);
    return Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
};

const roundMoney = (amount) => {
    return Math.round((amount + Number.EPSILON) * 100) / 100;
};

const getCartStorageKey = (customerId) => {
    return customerId
        ? `konfiz_cart_${customerId}`
        : "konfiz_cart_guest";
};

// =====================================
// PROVIDER
// =====================================

export const CartProvider = ({ children, customerId }) => {
    const [cart, setCart] = useState([]);
    const [products, setProducts] = useState([]);
    const [productsLoaded, setProductsLoaded] = useState(false);
    const [loadedKey, setLoadedKey] = useState("");
    const [taxType, setTaxType] = useState("intra");

    const cartKey = getCartStorageKey(customerId);

    // =====================================
    // FETCH PRODUCTS FROM MONGODB
    // =====================================

    const fetchProducts = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/products`, {
                method: "GET",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error(
                    `Product API error: ${response.status}`
                );
            }

            const result = await response.json();

            // Support different API response structures
            const productList = Array.isArray(result)
                ? result
                : Array.isArray(result.products)
                    ? result.products
                    : Array.isArray(result.data)
                        ? result.data
                        : Array.isArray(result.data?.products)
                            ? result.data.products
                            : [];

            console.log("CART: PRODUCTS FROM MONGODB", productList);

            setProducts(productList);

            return productList;

        } catch (error) {
            console.error("CART: PRODUCT FETCH ERROR", error);
            return [];

        } finally {
            setProductsLoaded(true);
        }
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    // =====================================
    // LOAD CUSTOMER CART
    // =====================================

    useEffect(() => {
        try {
            const savedCart = localStorage.getItem(cartKey);
            const parsedCart = savedCart
                ? JSON.parse(savedCart)
                : [];

            setCart(Array.isArray(parsedCart) ? parsedCart : []);

        } catch (error) {
            console.error("CART: LOAD ERROR", error);
            setCart([]);
        }

        setLoadedKey(cartKey);

    }, [cartKey]);

    // =====================================
    // SAVE CART
    // =====================================

    useEffect(() => {
        if (loadedKey !== cartKey) return;

        try {
            localStorage.setItem(
                cartKey,
                JSON.stringify(cart)
            );
        } catch (error) {
            console.error("CART: SAVE ERROR", error);
        }

    }, [cart, cartKey, loadedKey]);

    // =====================================
    // FIND DATABASE PRODUCT
    // =====================================

    const findDatabaseProduct = useCallback((cartItem, productList = products) => {
        const cartProductId = getProductId(cartItem);

        if (!cartProductId) return null;

        return productList.find((databaseProduct) => {
            const databaseId = getProductId(databaseProduct);

            return databaseId === cartProductId;
        }) || null;

    }, [products]);

    // =====================================
    // REFRESH GST FROM MONGODB
    // =====================================

    useEffect(() => {
        if (!productsLoaded || loadedKey !== cartKey) return;
        if (products.length === 0 || cart.length === 0) return;

        setCart((previousCart) => {
            let changed = false;

            const updatedCart = previousCart.map((item) => {
                const databaseProduct = findDatabaseProduct(
                    item,
                    products
                );

                if (!databaseProduct) {
                    console.warn(
                        "CART: PRODUCT NOT FOUND IN DATABASE",
                        getProductId(item)
                    );

                    return item;
                }

                const databaseGstRate = getGstRate(databaseProduct);
                const databaseId = getProductId(databaseProduct);

                console.log("CART: GST MATCH", {
                    productId: databaseId,
                    productName: databaseProduct.name,
                    gstRate: databaseGstRate
                });

                if (
                    Number(item.gstRate) === databaseGstRate &&
                    String(item._id || "") === databaseId
                ) {
                    return item;
                }

                changed = true;

                return {
                    ...item,
                    _id: databaseId,
                    gstRate: databaseGstRate
                };
            });

            return changed ? updatedCart : previousCart;
        });

    }, [
        products,
        productsLoaded,
        loadedKey,
        cartKey,
        cart.length,
        findDatabaseProduct
    ]);

    // =====================================
    // ADD TO CART
    // =====================================

    const addToCart = useCallback((product) => {
        const productId = getProductId(product);

        if (!productId) {
            console.error(
                "CART: PRODUCT ID MISSING",
                product
            );
            return;
        }

        const databaseProduct = findDatabaseProduct(
            product,
            products
        );

        if (!databaseProduct) {
            console.warn(
                "CART: PRODUCT NOT FOUND IN DATABASE WHILE ADDING",
                productId
            );
        }

        // Prefer GST directly from MongoDB
        const gstRate = databaseProduct
            ? getGstRate(databaseProduct)
            : getGstRate(product);

        const newItem = {
            ...product,
            id: productId,
            _id: databaseProduct?._id || product._id || productId,
            gstRate,
            quantity: getQuantity(product) || 1
        };

        console.log("CART: ADDING PRODUCT", {
            productId,
            productName: newItem.name,
            gstRate: newItem.gstRate,
            quantity: newItem.quantity
        });

        setCart((previousCart) => {
            const existingIndex = previousCart.findIndex(
                (item) => getProductId(item) === productId
            );

            if (existingIndex !== -1) {
                return previousCart.map((item, index) => {
                    if (index !== existingIndex) return item;

                    return {
                        ...item,
                        gstRate,
                        quantity:
                            getQuantity(item) + newItem.quantity
                    };
                });
            }

            return [...previousCart, newItem];
        });

    }, [products, findDatabaseProduct]);

    // =====================================
    // REMOVE FROM CART
    // =====================================

    const removeFromCart = useCallback((productId) => {
        const id = String(productId);

        setCart((previousCart) =>
            previousCart.filter(
                (item) =>
                    getProductId(item) !== id &&
                    String(item.cartItemId || "") !== id
            )
        );

    }, []);

    // =====================================
    // INCREASE QUANTITY
    // =====================================

    const increaseQuantity = useCallback((productId) => {
        const id = String(productId);

        setCart((previousCart) =>
            previousCart.map((item) =>
                getProductId(item) === id ||
                String(item.cartItemId || "") === id
                    ? {
                        ...item,
                        quantity: getQuantity(item) + 1
                    }
                    : item
            )
        );

    }, []);

    // =====================================
    // DECREASE QUANTITY
    // =====================================

    const decreaseQuantity = useCallback((productId) => {
        const id = String(productId);

        setCart((previousCart) =>
            previousCart
                .map((item) => {
                    if (
                        getProductId(item) === id ||
                        String(item.cartItemId || "") === id
                    ) {
                        return {
                            ...item,
                            quantity: Math.max(
                                0,
                                getQuantity(item) - 1
                            )
                        };
                    }

                    return item;
                })
                .filter((item) => getQuantity(item) > 0)
        );

    }, []);

    // =====================================
    // CLEAR CART
    // =====================================

    const clearCart = useCallback(() => {
        setCart([]);
    }, []);

    // =====================================
    // REFRESH PRODUCTS AND GST
    // =====================================

    const refreshCartProducts = useCallback(async () => {
        return await fetchProducts();
    }, [fetchProducts]);

    // =====================================
    // SUBTOTAL
    // =====================================

    const subTotal = useMemo(() => {
        return roundMoney(
            cart.reduce((total, item) => {
                return total + getPrice(item) * getQuantity(item);
            }, 0)
        );
    }, [cart]);

    // =====================================
    // GST PER PRODUCT
    // =====================================

    const totalTax = useMemo(() => {
        return roundMoney(
            cart.reduce((total, item) => {
                const taxableAmount =
                    getPrice(item) * getQuantity(item);

                const gstRate = getGstRate(item);

                const gstAmount =
                    taxableAmount * gstRate / 100;

                return total + gstAmount;
            }, 0)
        );
    }, [cart]);

    // =====================================
    // CGST / SGST / IGST
    // =====================================

    const cgst = taxType === "intra"
        ? roundMoney(totalTax / 2)
        : 0;

    const sgst = taxType === "intra"
        ? roundMoney(totalTax / 2)
        : 0;

    const igst = taxType === "inter"
        ? totalTax
        : 0;

    // =====================================
    // GRAND TOTAL
    // =====================================

    const grandTotal = roundMoney(subTotal + totalTax);

    // =====================================
    // TOTAL QUANTITY
    // =====================================

    const totalQuantity = useMemo(() => {
        return cart.reduce(
            (total, item) => total + getQuantity(item),
            0
        );
    }, [cart]);

    // =====================================
    // CONTEXT VALUES
    // =====================================

    const value = {
        cart,
        setCart,

        products,
        productsLoaded,

        fetchProducts,
        refreshCartProducts,

        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,

        taxType,
        setTaxType,

        subTotal,
        totalTax,
        cgst,
        sgst,
        igst,
        grandTotal,
        totalQuantity
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};
