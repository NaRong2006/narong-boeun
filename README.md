# Boeun Narong · Portfolio

[View the live portfolio](https://narong2006.github.io/narong-boeun/)

A responsive, single-page developer portfolio built with React, TypeScript, Vite, Tailwind CSS, React Three Fiber, Drei, Three.js, Framer Motion and GSAP ScrollTrigger. It uses local fonts and assets and can be hosted as a static site.

![Portfolio sharing image](public/social.png)

## Local setup

Use Node.js 24 or newer and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. The default site needs no API keys or environment file.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server with hot reload |
| `npm run lint` | Check the source with ESLint |
| `npm run typecheck` | Check application and test types without emitting JavaScript |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Serve the existing production build locally |
| `npm test` | Run the Playwright browser tests against a production build |

## Testing

```sh
npx playwright install chromium
npm run build
npm test
```

Playwright starts a preview on port 4173 or reuses the local preview there. Set `PLAYWRIGHT_CHANNEL=chrome` to use installed Google Chrome instead of Playwright's Chromium. In PowerShell, run `$env:PLAYWRIGHT_CHANNEL = "chrome"` before `npm test`.

Tests cover navigation after layout changes, the mobile menu, skill filters, project dialogs, the CV download, theme persistence, reduced motion, form validation, clipboard handling and email draft encoding. The contact test intercepts submissions to verify acceptance, rejection and pending activation without sending email.

To inspect the interactive scene, open the home section and drag horizontally. The left and right arrow keys rotate the focused model. Home resets its orientation. The pause button switches to a static image. Also check the layout with reduced motion enabled and with WebGL disabled.

## Updating content and assets

| File | What to change |
| --- | --- |
| `src/data/profile.ts` | Personal details, roles, links, biography, section names, education and qualities |
| `src/data/projects.ts` | Project copy, features, technologies, year, status and optional URLs or screenshots |
| `src/data/skills.ts` | Technical categories, labels, icons and colors |
| `src/sections/About.tsx` | Expandable development focus areas |
| `src/assets/avatar.webp` | Hero portrait, currently 168 × 216 and cropped to a circle in CSS |
| `src/assets/boeun-narong.webp` | About portrait, currently 770 × 990 |
| `public/Boeun-Narong-CV.pdf` | Downloadable one-page CV. Replace it when the profile or experience changes |
| `public/favicon.svg`, `public/social.png` | BN. brand mark and 1200 × 630 social preview |
| `src/styles/global.css` | Typography, color tokens, shared controls and light theme |
| `src/components/three/` | Interactive processor geometry, shaders, lighting, particles, pointer and keyboard behavior |
| `public/core.webp`, `public/core-small.webp` | Transparent 1050 px and 760 px square renders of the scene |

Both portraits use the supplied formal photograph with the navy tie. Refresh the static social preview when changing the portrait. The mobile and web projects link to [the Flutter shopping app](https://github.com/NaRong2006/final_etec) and [the store administration frontend](https://github.com/NaRong2006/mini-store-front).

Each project starts with a labeled concept illustration in `src/assets/`. To use real screenshots, put optimized images under `public/projects/` and add a `screenshots` array to the relevant project. Each entry takes a `src` path beginning with `/projects/` and descriptive `alt` text. The first image becomes the card and dialog preview. Additional images appear in the dialog. Provide `repository` and `demo` only for verified public HTTPS destinations. Leave unknown dates, statuses and links out.

The 3D code loads when most of the model is visible or the pointer enters it. Rendering stops offscreen. Reduced motion, data saving, constrained hardware and unavailable WebGL use the static render. If the design changes, capture the canvas over transparency and export both WebP sizes. The social image is a separate static asset.

## Contact form

### EmailJS

Copy `.env.example` to `.env.local` if a local file does not exist. Fill in these three values from your [EmailJS dashboard](https://dashboard.emailjs.com/).

| Variable | Where to find it |
| --- | --- |
| `VITE_EMAILJS_PUBLIC_KEY` | Account settings, public key |
| `VITE_EMAILJS_TEMPLATE_ID` | Email Templates, the portfolio contact template |
| `VITE_EMAILJS_SERVICE_ID` | Email Services, the connected sending service |

Set the template's **To Email** to `boeunnarong2006@gmail.com`, **Reply To** to `{{reply_to}}` and **Subject** to `Portfolio · {{subject}}`. Use `{{name}}`, `{{email}}` and `{{message}}` in the body. The form also supplies `{{from_name}}`, `{{from_email}}` and `{{title}}`. Keep the recipient fixed in your dashboard.

Restart the development server or rebuild the preview after editing the file. Add the same three variables to your Vercel project and redeploy for the hosted site. Only use the public key in a Vite variable. Never add a private key or email password.

With all three values set, the form uses the [EmailJS send API](https://www.emailjs.com/docs/rest-api/send/). With a partial configuration it opens an email draft. Failed requests keep the message in the form and never forward it automatically through a second service.

### FormSubmit and custom endpoints

The default form submits the visitor's name, email, subject and message through [FormSubmit AJAX](https://formsubmit.co/ajax-documentation) to `profile.email` in `src/data/profile.ts`. The visitor's email supports replies. FormSubmit processes the submission and may retain it for up to 30 days.

**Activate the inbox before launch.** Check the recipient inbox and spam folder for FormSubmit's activation email after the first submission. Follow the confirmation link, then verify that a message submitted from the deployed domain reaches the inbox. A change of recipient requires activation again. See [FormSubmit's activation instructions](https://formsubmit.co/help).

The form clears its fields only when the service confirms acceptance. If the form needs activation, times out or receives an error, the visitor can still open a populated email draft. Service acceptance does not guarantee inbox delivery.

To replace FormSubmit, configure an endpoint you control in `.env.local` for development or in the Vercel project's environment variables for deployment.

```dotenv
VITE_CONTACT_ENDPOINT=/api/contact
```

This is an example path. The endpoint must exist separately. It should accept an HTTP POST with JSON fields `name`, `email`, `subject` and `message`, validate them server-side, apply rate limits and return a 2xx response only when the request has been accepted. For cross-origin endpoints, allow the site's origin and JSON requests. Custom endpoints time out after 15 seconds. Variables beginning with `VITE_` are visible in client code. Keep provider secrets on the server.

## Publishing to GitHub Pages

Push to `main` to run [the deployment workflow](https://github.com/NaRong2006/narong-boeun/actions/workflows/pages.yml). It installs locked dependencies, lints, type-checks and builds the site for `/narong-boeun/`, then publishes only `dist/`. To preview that path locally, run `npm run build -- --base=/narong-boeun/` followed by `npm run preview -- --base=/narong-boeun/`.

Under repository Settings, select GitHub Actions as the Pages source. Configure the three public EmailJS values as repository variables under Secrets and variables → Actions → Variables. Keep `.env.local` on your computer. After changing a variable, run the workflow again. If EmailJS restricts allowed origins, include `https://narong2006.github.io`.

## Deploying to Vercel

1. Push the repository to your Git provider and import it as a Vercel project with this directory as the root.
2. Select the Vite preset. Use `npm ci` for installation, `npm run build` for the build command and `dist` for the output directory. The included `vercel.json` sets static asset caching and response headers.
3. To use EmailJS, add all three EmailJS variables. Otherwise leave them empty for FormSubmit or set a custom contact endpoint. Rebuild after changing environment variables.
4. For a different public URL, update the canonical URL and Open Graph links in `index.html`, the URLs in `public/sitemap.xml` and `public/robots.txt`, and the website field in `src/data/profile.ts`. Check the website link in the downloadable CV as well.
5. Check the preview on desktop and mobile, test both CV links and confirm that contact behavior matches the configured delivery method before publishing.

See [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite) for platform-specific guidance.
