# Ping n Pixels

Studio site for Umesh, Jaswanth and Sanath. Plain HTML, CSS and JavaScript with no build step, plus one Vercel function that emails briefs.

Live: https://agency-beryl-zeta-87.vercel.app/

## Run it

    python -m http.server 8000

Then open http://localhost:8000. The function does not run this way, so the form uses the visitor's email app. Use `vercel dev` to run both.

## Turn on direct sending

Without these the "Email this brief" button opens the visitor's email app. Set them in Vercel under Settings, Environment Variables, then redeploy:

- `RESEND_API_KEY`: a key from resend.com
- `BRIEF_TO`: where briefs go (separate several with commas)
- `BRIEF_FROM`: optional, such as `Ping n Pixels <hello@yourdomain>`. It needs a domain verified in Resend. Until then Resend only delivers to the address that owns the Resend account.

Turn on Web Analytics in the Vercel project's Analytics tab.

## Change it

- **Text and projects:** `index.html`
- **Colours:** the variables at the top of `style.css`
- **Contact email:** `TO` in `script.js`, and every `sanathchandra2005@gmail.com` in `index.html` and `privacy.html`
- **WhatsApp number:** `WHATSAPP` in `script.js`, and the `wa.me` links in `index.html`
- **Demo websites:** the `#demos` section in `index.html`, with screenshots in `assets/demos`
- **Domain:** replace `agency-beryl-zeta-87.vercel.app` in `index.html`, `privacy.html`, `robots.txt`, `sitemap.xml` and this file

The Anek typeface is by Ek Type, under the SIL Open Font License (`assets/fonts/OFL.txt`).
