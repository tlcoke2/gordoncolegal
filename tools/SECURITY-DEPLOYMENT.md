# Static website security controls

After each marketing `npm run build`, run:

    node tools/harden-static.mjs out

Use the copy of this tool from the production-pages branch in the marketing source project. Deploy the hardened out directory to production-pages using the existing deployment process. A normal static export without this step overwrites the HTML protections.

The tool adds a CSP meta element before resources on every HTML page and a strict-origin-when-cross-origin referrer meta element. Inline Next.js bootstrap scripts are individually SHA-256 authorised; arbitrary inline scripts, inline handlers and eval are not allowed. External scripts are restricted to the site's own origin. Browser requests may reach the existing Railway portal, including the enquiry form and assistant. Blog PDF frames may reach that portal. Images allow HTTPS origins because staff can publish externally hosted images. Inline styles remain permitted for the existing React UI.

This does NOT create HTTP response headers. GitHub Pages does not apply Next.js headers(), .htaccess or _headers settings. HSTS, frame-ancestors/X-Frame-Options, X-Content-Type-Options and Permissions-Policy require a configurable HTTP/CDN layer. CSP and Referrer-Policy header scanners will still report the missing HTTP headers despite the HTML protections.

Do not add frame-ancestors, X-Frame-Options or HSTS as HTML meta tags: those are not effective substitutes.

Do not use this marketing policy on the authenticated portal without inspecting its separate application requirements. Keep portal document responses embeddable by the marketing site.
