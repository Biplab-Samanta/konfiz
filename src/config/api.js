
// KONFiZ CENTRAL API CONFIGURATION
const BASE_URL =
    process.env.REACT_APP_API_URL ||
    (process.env.NODE_ENV === "production"
        ? "https://api.konfiz.in/api"
        : "http://localhost:5000/api");

// Main API URL
export const API_URL = BASE_URL;

// Individual API endpoints
// export const AUTH_API = `${BASE_URL}/auth`;
export const AUTH_API = `${BASE_URL}/auth`;
export const BLOG_API = `${BASE_URL}/blogs`;
export const PRODUCT_API = BASE_URL;
export const COUPON_API = `${BASE_URL}/coupons`;
export const ORDER_API = `${BASE_URL}/orders`;
export const reachout_API = `${BASE_URL}/reachout`;

// Default export
export default BASE_URL;
