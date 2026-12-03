import logo from "../images/brands/logo-1.webp";

// HERO SLIDER
import Icecream from "../images/banner/pngtree-strawberry-ice-cream-cone-png.png";
import IcecreamA from "../images/banner/pngtree-strawberry-ice-cream-scoops-in-a-ceramic-bowl-png-image_19959097.png";
import IcecreamB from "../images/banner/pngtree-strawberry-sweet-ice-cream-on-scoop.png";

// // BANNERS
// import offerBanner from "../assets/images/banners/offer-banner.jpg";
// import summerBanner from "../assets/images/banners/summer-banner.jpg";
// import icecreamBanner from "../images/banner/sundae-a-la-creme-glacee-maison-.jpg";

// // CATEGORIES
// import cones from "../assets/images/categories/cones.jpg";
// import tubs from "../assets/images/categories/tubs.jpg";
// import familyPacks from "../assets/images/categories/family-packs.jpg";
// import sundaes from "../assets/images/categories/sundaes.jpg";

// // ABOUT
// import ourStory from "../assets/images/about/our-story.jpg";

// // GENERAL
// import delivery from "../assets/images/general/delivery.jpg";
// import quality from "../assets/images/general/quality.jpg";


const imageSchema = {

    brand: {
        logo: {
            src: logo,
            alt: "KONFiZ Ice Cream Logo"
        }
    },

    images: {

        // HERO SLIDER
        slider: [
            {
                id: 1,
                src: IcecreamA,
                alt: "Strawberry ice cream scoops in a ceramic bowl"
            },
            {
                id: 2,
                src: IcecreamB,
                alt: "Strawberry sweet ice cream on a scoop"
            },
            {
                id: 3,
                src: Icecream,
                alt: "Strawberry ice cream cone"
            }
        ],

        // BANNERS
        // banners: {
        //     offers: {
        //         src: offerBanner,
        //         alt: "KONFiZ special offers"
        //     },
        //     summer: {
        //         src: summerBanner,
        //         alt: "KONFiZ summer special"
        //     },
        //     icecream: {
        //         src: icecreamBanner,
        //         alt: "Delicious homemade ice cream sundae"
        //     }
        // },

        // // CATEGORIES
        // categories: {
        //     cones: { src: cones, alt: "Ice cream cones" },
        //     tubs: { src: tubs, alt: "Ice cream tubs" },
        //     familyPacks: { src: familyPacks, alt: "Family ice cream packs" },
        //     sundaes: { src: sundaes, alt: "Ice cream sundaes" }
        // },

        // // ABOUT
        // about: {
        //     story: {
        //         src: ourStory,
        //         alt: "KONFiZ our story"
        //     }
        // },

        // GENERAL
        // general: {
        //     delivery: {
        //         src: delivery,
        //         alt: "Ice cream delivery"
        //     },
        //     quality: {
        //         src: quality,
        //         alt: "Quality ice cream ingredients"
        //     }
        // }
    }
};

export default imageSchema;