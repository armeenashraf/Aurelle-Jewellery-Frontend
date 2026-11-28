// ONE place for store details. Change the name, contact info, currency and categories here.
export const SITE = {
  name: "Aurelle",
  tagline: "Jewellery made to be handed down.",
  email: "hello@aurelle.example",
  phone: "+92 300 0000000",
  city: "Karachi, Pakistan",

  // Animations. Set to true to switch most motion off for visitors whose computer has
  // "reduce motion" / "show animations" turned off. Left false so the full show always plays.
  respectReducedMotion: false,

  currency: "Rs",
  locale: "en-PK",

  // Keep these equal to backend/config/constants.js
  freeShippingOver: 100000,
  shippingFee: 500,

  // The "slug" must match the categories in backend/config/constants.js
  categories: [
    { slug: "rings", label: "Rings", blurb: "Solitaires, bands and cocktail rings" },
    { slug: "necklaces", label: "Necklaces", blurb: "Pendants, chains and rivières" },
    { slug: "earrings", label: "Earrings", blurb: "Studs, hoops and jhumkas" },
    { slug: "bracelets", label: "Bracelets", blurb: "Bangles and tennis bracelets" },
  ],

  paymentMethods: [
    { value: "cod", label: "Cash on delivery", note: "Pay when your order arrives." },
    {
      value: "bank-transfer",
      label: "Bank transfer",
      note: "We email our account details right after you order.",
    },
  ],
};

export const formatPrice = (n) => `${SITE.currency} ${Number(n || 0).toLocaleString(SITE.locale)}`;
