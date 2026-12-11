
import logo from "../images/brands/logo-1.webp";

// =============================================
// HERO SLIDER IMAGES
// =============================================

import IcecreamC from "../images/banner/pngtree-strawberry-ice-cream-cone-png.png";
import IcecreamA from "../images/banner/pngtree-strawberry-ice-cream-scoops-in-a-ceramic-bowl-png-image_19959097.png";
import IcecreamB from "../images/banner/pngtree-strawberry-sweet-ice-cream-on-scoop.png";

// =============================================
// CATEGORY IMAGES
// =============================================

import Gelato from "../images/gallery/ice_cream_1.jpg";
import tubs from "../images/banner/pngtree-strawberry-ice-cream-scoops-in-a-ceramic-bowl-png-image_19959097.png";
import familyPacks from "../images/banner/pngtree-strawberry-sweet-ice-cream-on-scoop.png";
import sundaes from "../images/banner/pngtree-strawberry-ice-cream-cone-png.png";

// =============================================
// IMAGE SCHEMA
// =============================================

const imageSchema = {

    // BRAND
    brand: {
        logo: {
            src: logo,
            alt: "KONFiZ Ice Cream Logo"
        }
    },

    // ALL IMAGES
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
                src: IcecreamC,
                alt: "Strawberry ice cream cone"
            }
        ],

        // CATEGORIES
        categories: {
            Gelato: {
                src: Gelato,
                alt: "Ice cream cones"
            },

            tubs: {
                src: tubs,
                alt: "Ice cream tubs"
            },

            familyPacks: {
                src: familyPacks,
                alt: "Family ice cream packs"
            },

            sundaes: {
                src: sundaes,
                alt: "Ice cream sundaes"
            }
        }

        // ABOUT and GENERAL image sections
        // can be added here later.
    }
};

export default imageSchema;
