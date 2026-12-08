/* =========================================================
   OH GOOD! — Product catalogue
   ---------------------------------------------------------
   To ADD a product: copy one { ... } block, paste it, and change the values.
   To EDIT: change the text between the quotes.
   To REMOVE: delete the whole { ... } block (and its trailing comma).

   Fields
     id             unique, lowercase, no spaces (used in links)
     name           product name
     category       "corporate" | "wedding" | "festive"
     description    one or two short sentences
     image          path to the photo, e.g. "images/products/welcome-kit.jpg"
                    (square or 4:5 portrait photos look best, around 1200px wide)
     customisation  optional — what can be personalised; use "" to hide
     price          optional — leave "" to hide (no prices are shown by default)
     featured       true to show it on the homepage
   ========================================================= */

window.OHGOOD_CATEGORIES = {
  corporate: {
    title: "Corporate Gifting",
    page: "corporate-gifting.html",
    kicker: "For teams, clients & partners",
    intro: "Considered gifts that carry your brand with quiet confidence: from welcome kits for new joiners to hampers that thank your most valued clients.",
    banner: "images/banners/corporate.svg"
  },
  wedding: {
    title: "Marriage Return Favours",
    page: "marriage-return-favours.html",
    kicker: "For weddings & family celebrations",
    intro: "Return favours your guests will remember. Traditional craft, premium packaging and personal touches, prepared in the quantities your celebration needs.",
    banner: "images/banners/wedding.svg"
  },
  festive: {
    title: "Festive Gifting",
    page: "festive-gifting.html",
    kicker: "For Diwali & every festive season",
    intro: "Festive hampers and gift sets that bring warmth to every doorstep, for employees, clients, family and friends across India.",
    banner: "images/banners/festive.svg"
  }
};

window.OHGOOD_PRODUCTS = [
  /* ---------------- Corporate Gifting ---------------- */
  {
    id: "executive-hamper",
    name: "Executive Gift Hamper",
    category: "corporate",
    description: "A curated hamper of gourmet treats and desk essentials, presented in a rigid keepsake box.",
    image: "images/products/executive-hamper.svg",
    customisation: "Logo on box and ribbon, personalised note card",
    price: "",
    featured: true
  },
  {
    id: "employee-welcome-kit",
    name: "Employee Welcome Kit",
    category: "corporate",
    description: "Everything a new joiner needs on day one: bottle, diary, pen and essentials in a branded box.",
    image: "images/products/employee-welcome-kit.svg",
    customisation: "Company logo on every item, custom box sleeve",
    price: "",
    featured: true
  },
  {
    id: "insulated-bottle",
    name: "Insulated Steel Bottle",
    category: "corporate",
    description: "Double-wall stainless steel bottle that keeps drinks hot or cold for hours.",
    image: "images/products/insulated-bottle.svg",
    customisation: "Laser-engraved logo or name",
    price: "",
    featured: false
  },
  {
    id: "diary-pen-set",
    name: "Diary & Pen Set",
    category: "corporate",
    description: "A vegan-leather diary paired with a metal pen in a matching presentation box.",
    image: "images/products/diary-pen-set.svg",
    customisation: "Debossed logo, choice of cover colours",
    price: "",
    featured: true
  },
  {
    id: "desk-organiser",
    name: "Desk Organiser",
    category: "corporate",
    description: "A clean, structured organiser that keeps workspaces tidy, in wood or vegan leather.",
    image: "images/products/desk-organiser.svg",
    customisation: "Engraved or printed logo",
    price: "",
    featured: false
  },
  {
    id: "custom-corporate-set",
    name: "Customised Corporate Gift Set",
    category: "corporate",
    description: "Build your own set from our collection, styled and packed to match your brand.",
    image: "images/products/custom-corporate-set.svg",
    customisation: "Fully custom selection, packaging and branding",
    price: "",
    featured: false
  },

  /* ---------------- Marriage Return Favours ---------------- */
  {
    id: "dry-fruit-hamper",
    name: "Dry Fruit Hamper",
    category: "wedding",
    description: "Premium almonds, cashews and pistachios in an elegant reusable box.",
    image: "images/products/dry-fruit-hamper.svg",
    customisation: "Couple's names or initials on the lid, thank-you card",
    price: "",
    featured: true
  },
  {
    id: "premium-gift-box",
    name: "Premium Gift Box",
    category: "wedding",
    description: "A handsome keepsake box filled with sweets or treats of your choice.",
    image: "images/products/premium-gift-box.svg",
    customisation: "Box colour, inserts and printed message",
    price: "",
    featured: false
  },
  {
    id: "brass-copper-favour",
    name: "Brass & Copper Favours",
    category: "wedding",
    description: "Timeless brass and copper pieces, from diyas to tumblers, that guests treasure for years.",
    image: "images/products/brass-copper-favour.svg",
    customisation: "Engraving and festive packaging",
    price: "",
    featured: true
  },
  {
    id: "traditional-collection",
    name: "Traditional Gifting Collection",
    category: "wedding",
    description: "Handpicked traditional pieces that honour heritage and craft.",
    image: "images/products/traditional-collection.svg",
    customisation: "Theme-matched packaging",
    price: "",
    featured: false
  },
  {
    id: "custom-wedding-favour",
    name: "Customised Wedding Favours",
    category: "wedding",
    description: "Favours designed around your wedding theme, colours and story.",
    image: "images/products/custom-wedding-favour.svg",
    customisation: "Names, date, monogram and theme colours",
    price: "",
    featured: false
  },
  {
    id: "guest-welcome-hamper",
    name: "Guest Welcome Hamper",
    category: "wedding",
    description: "A warm welcome for out-of-town guests, waiting in their rooms on arrival.",
    image: "images/products/guest-welcome-hamper.svg",
    customisation: "Itinerary card, names and welcome note",
    price: "",
    featured: true
  },

  /* ---------------- Festive Gifting ---------------- */
  {
    id: "diwali-hamper",
    name: "Diwali Gift Hamper",
    category: "festive",
    description: "Sweets, dry fruits, diyas and festive décor, beautifully assembled for Diwali.",
    image: "images/products/diwali-hamper.svg",
    customisation: "Logo or family name, greeting card",
    price: "",
    featured: true
  },
  {
    id: "dry-fruit-box",
    name: "Dry Fruit Gift Box",
    category: "festive",
    description: "Assorted premium dry fruits in a festive box with compartments.",
    image: "images/products/dry-fruit-box.svg",
    customisation: "Printed sleeve and message",
    price: "",
    featured: true
  },
  {
    id: "festive-gift-set",
    name: "Premium Festive Gift Set",
    category: "festive",
    description: "A refined set of gourmet treats and keepsakes for the festive season.",
    image: "images/products/festive-gift-set.svg",
    customisation: "Choice of contents and packaging",
    price: "",
    featured: true
  },
  {
    id: "decorative-gifting",
    name: "Traditional & Decorative Gifting",
    category: "festive",
    description: "Decorative urlis, diyas and torans that brighten homes and offices.",
    image: "images/products/decorative-gifting.svg",
    customisation: "Festive packaging and tags",
    price: "",
    featured: false
  },
  {
    id: "festive-corporate-hamper",
    name: "Customised Festive Corporate Hamper",
    category: "festive",
    description: "Festive hampers for employees and clients, branded with your company identity.",
    image: "images/products/festive-corporate-hamper.svg",
    customisation: "Logo, brand colours and personalised notes",
    price: "",
    featured: false
  }
];
