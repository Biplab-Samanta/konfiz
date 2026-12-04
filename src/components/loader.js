
import React from "react";
import "../style/loader.css";

// import iceCreamLoader from "../images/loader_images/loader.gif";
import imageSchema from "../data/imageschema";

function Loader() {
    return (
        <div className="konfiz-loader">
            <div className="logo">
                <img
                    src={imageSchema.brand.logo.src}
                    alt={imageSchema.brand.logo.alt}
                    className="navbar-logo"
                />
            </div>
            <br />
            {/* <div><img
                src={iceCreamLoader}
                alt="Loading"
                className="loader-icecream"
            /></div> */}


        </div>
    );
}

export default Loader;
