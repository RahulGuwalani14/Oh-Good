# OH GOOD! — Website

Live at **https://www.ohgoodindia.com** (Vercel project `ohgood`).

Premium static website for **OH GOOD!**, bulk gifting from Bhopal, delivering PAN India.
*Thoughtful Gifting for Every Occasion.*

Plain HTML, CSS and JavaScript. No build step, no framework, no database. It can be hosted on GitHub Pages, Netlify, Vercel or any web host.

## Pages

| File | Page |
| --- | --- |
| `index.html` | Home |
| _(collections)_ | Corporate, Marriage Return Favours and Festive Gifting are sections of the Home page
| `about.html` | About Us |
| `contact.html` | Contact Us (with general enquiry form) |

The header, footer, product cards and the **Enquire Now** form are shared across all pages and come from `js/main.js`.

## 1. Turn on email enquiries (required)

Both forms send through [Web3Forms](https://web3forms.com), a free form-to-email service. No server is needed.

1. Open https://web3forms.com and enter **ohgoodindia@gmail.com** under "Create your Access Key".
2. Web3Forms emails an access key to that inbox. Copy it.
3. In the admin, open Site Settings and paste the key into "Web3Forms access key" (or edit `data/settings.json`).
4. Publish the change. Submit one test enquiry and check the inbox (and the spam folder the first time).

Until the key is set, the forms show an error with your phone and email instead of pretending to send. The free plan has a monthly submission allowance that comfortably covers enquiry volumes; see web3forms.com for current limits.

Every product enquiry email contains: product name, quantity (50 / 100 / 200 / 500 units, or the custom number entered under "Others"), name, company, phone, email, additional remarks and the page it came from. Replying to the email replies to the customer.

## 2. Add your logo

Save your logo as `images/brand/logo.png` (a transparent PNG about 400px wide works well, or use an SVG and change the file name in `js/config.js`). It appears in the header and footer exactly as supplied. Until the file is there, the site shows the words "OH GOOD!" in text.

Optionally add a square `images/brand/favicon.png` (512×512) for the browser tab icon.

## 3. Manage products

All products live in **`data/products.json`**. Each product looks like this:

```js
{
  id: "diwali-hamper",                       // unique, lowercase, no spaces
  name: "Diwali Gift Hamper",
  category: "festive",                       // "corporate" | "wedding" | "festive"
  description: "Sweets, dry fruits, diyas and festive décor…",
  image: "images/products/diwali-hamper.jpg",
  customisation: "Logo or family name, greeting card",   // "" to hide
  price: "",                                 // "" hides price (default)
  featured: true                             // true = also shown on the homepage
},
```

- **Add**: copy a block, paste it below, change the values.
- **Edit**: change the text between the quotes.
- **Remove**: delete the whole block.
- **Homepage**: the first three products with `featured: true` in each category appear on the homepage.

You can edit the file directly on GitHub: open it, click the pencil icon, make changes, and "Commit changes".

## 4. Replace placeholder images

Placeholder images are the beige SVGs that say "Replace with…". Upload your photos and point to them:

- **Products**: upload to `images/products/`, then set the product's `image` in the admin (or `data/products.json`). Portrait 4:5 photos around 1200×1500px look best. Keep each file under ~300 KB (use https://squoosh.app to compress).
- **Category banners**: `images/banners/corporate.svg`, `wedding.svg`, `festive.svg` (used on the homepage tiles and at the top of each category page). Landscape, about 2000×1250px.
- **Homepage**: `hero-main.svg` (portrait), `hero-detail.svg` (square), `custom-gifting.svg` (landscape).
- **About page**: `about.svg` (portrait).

To swap one, upload your photo (e.g. `corporate.jpg`) and change the matching `src="images/banners/corporate.svg"` in the HTML, or the `banner` path in `js/categories.js`.

## 5. Contact details and social links

Phone, email, location, Instagram and LinkedIn are in the admin under Site Settings (`data/settings.json`). **Set your LinkedIn URL there**; it currently points to linkedin.com.

## Colours and fonts

Defined at the top of `css/style.css`:

- Deep maroon `#4a031b` (primary, matched to the logo), ivory `#f8f4ec` (background), muted sand and taupe neutrals.
- Headings: Cormorant Garamond. Body: Jost. Both from Google Fonts.

## Preview locally

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Admin panel (`/admin`)

A hidden **Catalogue Manager** at **https://www.ohgoodindia.com/admin**. To reach it from the website, click the small **lock icon** at the bottom right of the footer.

- **Products**: photo grid with category filters and search. Add, edit, hide, delete and reorder products (arrows on each card); upload photos (resized automatically).
- **Homepage**: replace the hero photos on the homepage (stored in `data/settings.json` under `homeImages`).
- **Categories**: add, rename, reorder or delete collections, each with a banner photo, tagline and introduction. New categories appear as their own section on the homepage, with a menu link that scrolls to it, and in the footer automatically. A category can only be deleted once it has no products.
- **Settings**: phone, email, location, Instagram, LinkedIn and the Web3Forms key.
- Changes are kept in the page until you click **Publish to website**, which saves everything to this GitHub repo in one commit. The live site updates in about a minute.

Sign-in uses GitHub. Only GitHub accounts with write access to `RahulGuwalani14/Oh-Good` can publish. To give someone else access, add them as a collaborator on the repo.

Data files: `data/products.json`, `data/categories.json`, `data/settings.json`; photos in `images/products/` and `images/banners/`.

One-time setup: a GitHub OAuth App ("OH GOOD! Admin") whose callback URLs are `https://www.ohgoodindia.com/api/callback` (plus the ohgoodindia.com, ohgood-gamma.vercel.app and oh-good.vercel.app equivalents), with its Client ID and Client Secret saved in the Vercel project **ohgood** as `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`. The admin page signs in through that project (`AUTH_BASE` in `admin/admin.js`).
