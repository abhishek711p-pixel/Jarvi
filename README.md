# JAVI | Your Style Vault website

Static website (HTML, CSS, JavaScript). No build step.

## Run it locally
Open a terminal in this folder and run:

```
python3 -m http.server 8080
```

Then open http://localhost:8080 in Chrome. (Opening index.html directly also works, but a local server is closer to the live site.)

## Deploy
Upload the whole folder to any static host: Netlify, Vercel, GitHub Pages, Hostinger or cPanel. No server code is needed.

## What to replace before launch
1. **Photos.** Everything in `assets/img/` is a demo photo from Unsplash. Replace them with JAVI's own product photos, keeping the same file names, or update the paths.
2. **Products.** Edit `assets/js/catalogue.js`. Each product has a code, name, category (`saree` or `jewellery`), type, price and image. Leave price empty to show "Ask for price". The "Enquire" button sends the product name and code to WhatsApp automatically.
3. **Logo.** The nav uses a lotus mark drawn in code plus the JAVI wordmark. Swap in the official logo file if needed.
4. **Policies.** Fill the sections marked "To be completed by JAVI" in `policies.html`.
5. **Map link.** The "Get directions" button searches Google Maps for the Experience Centre. Replace it with the exact Google Maps link of the shop.

## Structure
- `index.html`: all sections (loader, hero, the vault, chapter, collection, blouse stitching, visit, Instagram, footer)
- `assets/css/style.css`: design system and layout
- `assets/js/main.js`: motion (GSAP ScrollTrigger, SplitText, Flip, Lenis smooth scroll)
- `assets/vendor/`: GSAP 3.13 and Lenis, stored locally so the site works without a CDN

WhatsApp number used everywhere: +91 90362 88679 (`window.JAVI_WHATSAPP` in catalogue.js and the links in index.html).
