
const frontProductSchema = {
    banner: {
        title: "Discover Your Favourite Flavours",
        subtitle: "ICE CREAM & HAPPINESS",
        description: "Find your happiness in every scoop."
    },

    search: {
        placeholder: "Search your favourite ice cream..."
    },

    product: {
        fields: ["image", "name", "price", "offerPrice"],

        imageFields: ["image", "images", "gallery"],

        nameFields: ["name", "productName"],

        priceFields: [
            "price",
            "sizes.0.price",
            "pricing.sizes.0.price"
        ],

        offerPriceFields: [
            "offerPrice",
            "sizes.0.offerPrice",
            "pricing.sizes.0.offerPrice"
        ]
    }
};

export default frontProductSchema;
