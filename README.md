# tododrive.com — coming soon site

Plain HTML, CSS and a little JavaScript. No build step and no frameworks. It makes no third-party requests: the font is self-hosted and there's no analytics.

```
index.html          /          Home: hero + sync demo, what syncs, sync direction, teams, sign-up
pricing.html        /pricing   Planned pricing with monthly/yearly toggle
faq.html            /faq       Questions
notify.html         /notify    Waitlist sign-up page (the header button goes here)
privacy.html        /privacy   Short privacy notice for the waitlist
404.html                       Not-found page
favicon.svg
robots.txt
sitemap.xml
_redirects          Old Laravel URLs → new pages (Cloudflare Pages / Netlify format)
assets/
  styles.css
  main.js           Waitlist form, pricing toggle, sync demo
  fonts/            Hanken Grotesk (SIL Open Font License, see OFL.txt)
```

## Before you go live

1. **Waitlist form.** Connected to Formspree (`https://formspree.io/f/mbgygywp`, set as `WAITLIST_ENDPOINT` in `assets/main.js`). Each sign-up sends `email`, `source` (the page: `home`, `hero`, `pricing`, `faq` or `notify`) and an email subject line. Sign-ups appear in the Formspree dashboard and are emailed to the form's owner. Set `WAITLIST_ENDPOINT` to `""` to switch the form back to preview mode, where nothing is sent.
2. **Formspree in the privacy page:** `privacy.html` names Formspree and says data may be stored in the US. Check that matches your Formspree account.
3. **Check the copy you're committing to:** planned prices, "We plan to offer a free trial on every plan", and the FAQ answer about Pipedrive plan requirements.
4. If you add analytics later, update the privacy page. It currently says there are no trackers or cookies.

## URLs

Pages are plain `.html` files, and every link uses the clean address (`/pricing`, not `/pricing.html`). Cloudflare Pages, Netlify and GitHub Pages all serve `pricing.html` at `/pricing` automatically, and Cloudflare and Netlify also redirect `/pricing.html` to `/pricing`. Every asset and link path starts with `/`, so the site must be served from the domain root.

The header and footer are repeated in each page. If you change the navigation, change it in all six files.

## Previewing locally

Use a server that understands clean URLs, for example:

```
npx serve .
```

Then open http://localhost:3000. (Python's `http.server` won't resolve `/pricing` to `pricing.html`.)

## Hosting

Any static host works. Cloudflare Pages is a natural fit because the domain is already on Cloudflare: point it at this folder with no build command, and `_redirects` and `404.html` are picked up automatically. On Netlify the same two files work as-is. On other hosts, set up the redirects in their own format.

## Design notes

- Colours: page `#FFFFFF`, sage bands `#EEF3EC`, text `#17241C`, muted `#5D6B62`, brand green `#166534` (kept from the original logo), highlighter `#F3E37C` (status dot and focus ring on green only).
- Type: Hanken Grotesk 300 for large headings, 400–600 elsewhere.
- The demo in the hero is the one loud element. Everything else is deliberately quiet.
