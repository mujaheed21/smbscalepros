# smbscalepros.com

Full-service digital marketing agency site for SMB Scale Pros. Includes an SVG S-and-arrow logo, eight service areas, engagement options, delivery process, team, FAQs, and a project brief builder. Open index.html to preview, or serve this directory with any static web host. No build step, database, or API keys are required.

The brief builder runs locally in the browser and copies the output; it does not submit enquiries. The photos are AI-generated illustrations, not client projects. The included Outfit font is distributed under the license in outfit-OFL.txt.

After changing `styles.css`, `script.js`, or `logo-mark.svg`, run `python3 scripts/version_assets.py` before committing. This updates their content-based URL versions in `index.html`, preventing the host's seven-day asset cache from mixing old styles or logos with a new page.
