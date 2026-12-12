
/*  All reusable website videos are managed here.
Product videos are excluded. */

import homeVideo from "../images/banner/large.mp4";


const videoSchema = {

    home: {
        id: "home-showcase",
        src: homeVideo,
        title: "Taste the Euphoria of Authentic Gelato",
        description: "",
        layout: "wide",
        aspectRatio: "16/9",
        autoplay: true,
        muted: true,
        loop: true,
        controls: false,
        overlay: true,
        buttonText: "Explore Products",
        buttonLink: "/products"
    }

};

export default videoSchema;
