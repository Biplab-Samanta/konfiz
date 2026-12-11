
import React, { useEffect, useState } from "react";
import Marquee from "react-fast-marquee";
import Slider from "react-slick";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// COMPONENTS
import Navbar from "../components/navber";
import Footer from "../components/footer";

import HeroSlider from "../components/heroSlider";
import DynamicVideo from "../components/DynamicVideo";
import ProductGallery from "../components/productGallery/productGallery";
import TestimonialSection from "../components/testimonials/testimonial_components";
import WhyChooseUs from "../components/whyChooseUs";
import ReachOut from "../components/ReachOut";

// SCHEMAS
import videoSchema from "../data/videoschema";
import imageSchema from "../data/imageschema.js";

// CSS
import "../../src/App.css";

// API CONFIGURATION
import { PRODUCT_API } from "../config/api.js";


// ==========================================
// CATEGORY DATA
// ==========================================

const categoryImages = imageSchema.images.categories;

const categories = [
    {
        name: "Gelato",
        image: categoryImages.Gelato.src,
        link: "/products/gelato",
    },
    {
        name: "Kulfi",
        image: categoryImages.tubs.src,
        link: "/products/kulfi",
    },
    {
        name: "Sorbet",
        image: categoryImages.familyPacks.src,
        link: "/products/sorbet",
    },
    {
        name: "Popsicles",
        image: categoryImages.sundaes.src,
        link: "/products/popsicles",
    },
    {
        name: "Chocolates",
        image: categoryImages.sundaes.src,
        link: "/products/popsicles",
    },
    {
        name: "Bread and Buns",
        image: categoryImages.sundaes.src,
        link: "/products/popsicles",
    },
    {
        name: "Cookies",
        image: categoryImages.sundaes.src,
        link: "/products/popsicles",
    },
    {
        name: "Dip and Spread",
        image: categoryImages.sundaes.src,
        link: "/products/popsicles",
    },
];


// ==========================================
// SLIDER ARROWS
// ==========================================

const NextArrow = ({ onClick }) => (
    <button
        type="button"
        className="category-arrow category-next"
        onClick={onClick}
        aria-label="Next slide"
    >
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 100 100"
            width="100"
            height="100"
        >
            <polyline
                points="43,31 61,50 43,69"
                fill="none"
                stroke="#16294A"
                strokeWidth="4"
                strokeLinecap="butt"
                strokeLinejoin="miter"
            />
        </svg>
    </button>
);

const PrevArrow = ({ onClick }) => (
    <button
        type="button"
        className="category-arrow category-prev"
        onClick={onClick}
        aria-label="Previous slide"
    >
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 100 100"
            width="100"
            height="100"
        >
            <polyline
                points="57,31 39,50 57,69"
                fill="none"
                stroke="#16294A"
                strokeWidth="4"
                strokeLinecap="butt"
                strokeLinejoin="miter"
            />
        </svg>
    </button>
);


// ==========================================
// GET SLIDES COUNT FROM ACTUAL VIEWPORT
// ==========================================

const getSlidesToShow = (width) => {

    if (width <= 600) {
        return 1;
    }

    if (width <= 992) {
        return 2;
    }

    if (width <= 1200) {
        return 3;
    }

    return 4;
};


// ==========================================
// SLIDER SETTINGS
// ==========================================

const getSliderSettings = (totalItems, slidesToShow) => ({

    dots: false,
    arrows: true,
    infinite: totalItems > slidesToShow,
    speed: 600,

    slidesToShow: slidesToShow,
    slidesToScroll: 1,

    autoplay: false,
    variableWidth: false,
    adaptiveHeight: false,

    swipe: true,
    touchMove: true,
    swipeToSlide: false,

    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,

});


// ==========================================
// HOME COMPONENT
// ==========================================

function Home() {

    const [products, setProducts] = useState([]);
    const [productsLoading, setProductsLoading] = useState(true);

    // Wait until the actual browser viewport is measured.
    const [viewportWidth, setViewportWidth] = useState(null);


    // ======================================
    // INITIAL VIEWPORT + RESIZE HANDLING
    // ======================================

    useEffect(() => {

        let animationFrame;

        const updateViewport = () => {

            cancelAnimationFrame(animationFrame);

            animationFrame = requestAnimationFrame(() => {
                setViewportWidth(window.innerWidth);
            });

        };

        // Measure before rendering either slider.
        updateViewport();

        window.addEventListener("resize", updateViewport);

        return () => {

            cancelAnimationFrame(animationFrame);

            window.removeEventListener("resize", updateViewport);

        };

    }, []);


    // ======================================
    // FETCH PRODUCTS
    // ======================================

    useEffect(() => {

        const fetchProducts = async () => {

            try {

                setProductsLoading(true);

                const apiUrl = `${PRODUCT_API}/products`;

                console.log("Fetching products from:", apiUrl);

                const response = await fetch(apiUrl);

                console.log("API Status:", response.status);

                const result = await response.json();

                console.log("Products API Response:", result);

                if (!response.ok) {
                    throw new Error(
                        result.message || `API Error: ${response.status}`
                    );
                }

                const productList = Array.isArray(result)
                    ? result
                    : Array.isArray(result.products)
                        ? result.products
                        : Array.isArray(result.data)
                            ? result.data
                            : Array.isArray(result.data?.products)
                                ? result.data.products
                                : [];

                console.log("Products received:", productList.length);

                console.log("Product list:", productList);

                setProducts(productList);

            } catch (error) {

                console.error("Product Fetch Error:", error);

                setProducts([]);

            } finally {

                setProductsLoading(false);

            }

        };

        fetchProducts();

    }, []);


    // ======================================
    // BRAND MARQUEE DATA
    // ======================================

    const brands = [
        {
            name: "Zomato",
            logo: "https://niccms.tinglabs.in/uploads/zomato_ae45d7b6fb_1f3bc71e46.svg",
            link: "https://www.zomato.com/"
        },
        {
            name: "Zepto",
            logo: "https://niccms.tinglabs.in/uploads/zepto_e4497e9ce8_8c4181cef7.svg",
            link: "https://www.zeptonow.com/"
        },
        {
            name: "Blinkit",
            logo: "https://niccms.tinglabs.in/uploads/blinkit_3c950d77b9_810ee4619a.svg",
            link: "https://blinkit.com/"
        },
        {
            name: "Swiggy",
            logo: "https://niccms.tinglabs.in/uploads/swiggy_7cfb5872be_99ce559c06.svg",
            link: "https://www.swiggy.com/"
        }
    ];


    // ======================================
    // CALCULATE RESPONSIVE SLIDES
    // ======================================

    const slidesToShow =
        viewportWidth !== null
            ? getSlidesToShow(viewportWidth)
            : 1;

    const categorySettings = getSliderSettings(
        categories.length,
        slidesToShow
    );

    const productSettings = getSliderSettings(
        products.length,
        slidesToShow
    );


    // ======================================
    // RENDER
    // ======================================

    return (

        <div className="home-page">

            <Navbar />

            <HeroSlider />


            {/* CATEGORY SLIDER */}

            <section className="category-slider-section">

                <div className="category-slider-heading">

                    <span>EXPLORE KONFiZ</span>

                    <h2>Discover Our Categories</h2>

                    <p>Find your favourite frozen happiness.</p>

                </div>

                {viewportWidth !== null && (

                    <Slider
                        key={`category-slider-${slidesToShow}`}
                        {...categorySettings}
                        className="category-slider"
                    >

                        {categories.map((category) => (

                            <div
                                key={category.name}
                                className="category-slide"
                            >

                                <a
                                    href={category.link}
                                    className="category-card"
                                >

                                    <div className="category-image-wrap">

                                        <img
                                            src={category.image}
                                            alt={category.name}
                                            loading="lazy"
                                        />

                                    </div>

                                    <h3 className="cat-name">
                                        {category.name}
                                    </h3>

                                </a>

                            </div>

                        ))}

                    </Slider>

                )}

            </section>


            {/* VIDEO SECTION */}

            <DynamicVideo video={videoSchema.home} />


            {/* PRODUCT SLIDER */}

            <section className="product-slider-section">

                <div className="product-slider-heading">

                    <div>

                        <span>MADE WITH HAPPINESS</span>

                        <h2>Our Favourite Flavours</h2>

                        <p>
                            Explore our delicious ice cream collection.
                        </p>

                    </div>

                </div>


                {productsLoading ? (

                    <p className="product-slider-message">
                        Loading delicious products...
                    </p>

                ) : products.length === 0 ? (

                    <p className="product-slider-message">
                        No products available right now.
                    </p>

                ) : viewportWidth === null ? (

                    <p className="product-slider-message">
                        Loading products...
                    </p>

                ) : (

                    <Slider
                        key={`product-slider-${slidesToShow}`}
                        {...productSettings}
                        className="product-slider"
                    >

                        {products.map((product) => {

                            const firstSize =
                                product.sizes?.[0] ||
                                product.pricing?.sizes?.[0];

                            const image =
                                product.image ||
                                product.images?.[0] ||
                                product.gallery?.[0];

                            const price =
                                firstSize?.price ?? product.price;

                            const offerPrice =
                                firstSize?.offerPrice ?? product.offerPrice;

                            const hasOffer =
                                offerPrice != null &&
                                price != null &&
                                Number(offerPrice) < Number(price);


                            return (

                                <div
                                    className="product-slide"
                                    key={product._id}
                                >

                                    <div className="product-card">

                                        <a
                                            href={`/product/${product._id}`}
                                            className="product-image-wrap"
                                        >

                                            {image && (

                                                <img
                                                    src={image}
                                                    alt={product.name}
                                                    loading="lazy"
                                                />

                                            )}

                                        </a>


                                        <div className="product-card-content">

                                            <h3>{product.name}</h3>


                                            <div className="slider-product-price">

                                                {hasOffer ? (

                                                    <>

                                                        <span className="slider-offer-price">
                                                            ₹{offerPrice}
                                                        </span>

                                                        <s className="slider-original-price">
                                                            ₹{price}
                                                        </s>

                                                    </>

                                                ) : (

                                                    <span className="slider-offer-price">
                                                        ₹{price}
                                                    </span>

                                                )}

                                            </div>


                                            <a
                                                href={`/product/${product._id}`}
                                                className="product-view-btn"
                                            >
                                                View Product
                                            </a>

                                        </div>

                                    </div>

                                </div>

                            );

                        })}

                    </Slider>

                )}

            </section>


            {/* WHY CHOOSE US */}

            <WhyChooseUs />


            {/* BRAND MARQUEE */}

            <section className="brand-marquee-section">

                <Marquee
                    speed={90}
                    direction="left"
                    gradient={true}
                    pauseOnHover={false}
                    loop={0}
                    autoFill={true}
                >

                    {brands.map((brand) => (

                        <a
                            href={brand.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="brand-marquee-item"
                            key={brand.name}
                            aria-label={`Visit ${brand.name}`}
                        >

                            <img
                                src={brand.logo}
                                alt={brand.name}
                                loading="lazy"
                            />

                        </a>

                    ))}

                </Marquee>

            </section>


            {/* B2C TESTIMONIALS */}

            <TestimonialSection
                type="b2c"
                layout="cards"
                limit={8}
            />


            {/* PRODUCT GALLERY */}

            <ProductGallery />


            {/* REACH OUT */}

            <ReachOut />


            {/* FOOTER */}

            <Footer />

        </div>

    );

}

export default Home;
