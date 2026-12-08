/* =========================================================
   OH GOOD! — Built-in defaults
   Contact details, social links and the Web3Forms key are managed
   in the admin panel (/admin → Site Settings), which saves them to
   data/settings.json. Values there override the ones below.
   ========================================================= */

window.OHGOOD_CONFIG = {
  /* Web3Forms access key.
     1. Go to https://web3forms.com
     2. Enter ohgoodindia@gmail.com and click "Create Access Key".
     3. Copy the key from the email you receive and paste it below.
     Until a real key is set, the forms will show an error instead of sending. */
  web3formsAccessKey: "YOUR_WEB3FORMS_ACCESS_KEY",

  /* Where enquiries go (set on the Web3Forms side by the key above;
     shown on the site for reference). */
  email: "ohgoodindia@gmail.com",
  phone: "+91 7722813928",
  location: "Bhopal, Madhya Pradesh, India",

  social: {
    instagram: "https://www.instagram.com/ohgood.official/",
    /* Replace with your LinkedIn company or profile URL. */
    linkedin: "https://www.linkedin.com/"
  },

  /* Your logo. Put the file in images/brand/ and set its name here.
     If the file is missing, the site shows the name "OH GOOD!" as text. */
  logo: "images/brand/logo.png",

  /* Quantity options on the enquiry form. "Others" is always added last. */
  quantities: [50, 100, 200, 500]
};
