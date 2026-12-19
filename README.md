# KONOHA website

Static site (HTML, CSS, JS). No build step. English and Bangla toggle built in.

## Files
- `index.html` : all page content (English text)
- `js/i18n.js` : Bangla translations (same keys as the `data-i18n` attributes)
- `js/config.js` : the 2 settings you must fill in
- `css/style.css` : design
- `assets/logo.png` : logo

## 1. Contact form emails (Web3Forms, free)
1. Go to https://web3forms.com and create an access key using the client's email address.
2. Paste it into `js/config.js` as `WEB3FORMS_ACCESS_KEY`.
3. Every form submission now arrives in that inbox with name, email, phone, client type, service and message. Hitting "Reply" answers the visitor directly.

## 2. Calendly booking + Google Calendar invites
1. The client creates a free Calendly account and an event, e.g. "Free discovery call (30 min)".
2. In Calendly: Integrations > Calendar connection > connect her Google Calendar. Calendly then adds every booking to her Google Calendar and emails invites to both her and the guest automatically.
3. Paste the event link into `js/config.js` as `CALENDLY_URL`.

## 3. Deploy to Vercel
1. Push this folder to a GitHub repo.
2. vercel.com > Add New > Project > import the repo > Framework preset: **Other** > Deploy.
3. You get a free `*.vercel.app` address.
4. Custom domain later: Project > Settings > Domains > add the domain and follow the DNS steps.

Note: Vercel's free Hobby plan is for non-commercial use. Once this is the live business site, move it to Vercel Pro or a host whose free tier allows commercial sites (Netlify, Cloudflare Pages).

## Adding the founder photo
Put `founder.jpg` in `assets/`, then in `index.html` replace `<span>MS</span>` inside `.photo-frame` with:
`<img src="assets/founder.jpg" alt="Marziya Sultana" />`

## Editing text
Change English in `index.html`, then change the matching key in `js/i18n.js` for Bangla.
