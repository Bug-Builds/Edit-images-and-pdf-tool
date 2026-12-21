# Proofsheet

A browser-based toolbox for image editing, PDFs and order preparation. Published from main using GitHub Pages at https://bug-builds.github.io/Edit-images-and-pdf-tool/.
 
The coastal homepage supports paste, file drops, saved tools and recent tools. See `assets/studio.js` for file routing, `assets/batch.js` for reusable image settings, `assets/motion.js` for result handoffs and animation controls, and `assets/coast.css` for the visual theme.

## Development

Edit the shared HTML in `_source/page.html`, tool behaviour in `assets/tools.js`, seller utilities in `assets/seller.js`, and navigation in `assets/navigation.js`. Styles are split by area. Update routes, related links and tips in `_source/generate.cjs`. To regenerate the static landing pages, metadata and sitemap, run `node _source/generate.cjs` from the repository root. Commit the resulting HTML and assets together. No server-side code or paid services are needed. GitHub Pages skips the underscore-prefixed source directory.

Use a local HTTP server such as `python3 -m http.server 8080` for testing. Check home search, both seller tools, a PDF tool and one image tool. Reload a tool URL directly, test browser Back and confirm that shared links resolve beneath the repository path. The project robots file is informational because crawlers read robots.txt at the host root.

## Seller checks

Use synthetic data first. Try the built-in AWB sample, then paste a list with a duplicate, a leading zero and an invalid row. Check that invalid rows block export. The Nykaa cleaner uses extracted PDF text and a layout heuristic. Verify the removed pages, flagged quantities and proposed print sequence against the original before printing. Scanned documents may have no extractable text.

For a future change of domain, update the site URL in the generator and QR defaults, then regenerate. No custom domain is configured.
