# smbscalepros.com

Digital marketing agency site for SMB Scale Pros. Includes an SVG S-and-arrow logo, Website Design & Development, Paid Search & Social Ads and Local & Technical SEO, engagement options, delivery process, team, FAQs, and a contact form. Open index.html to preview, or serve this directory with any static web host. No build step, database, or API keys are required.

Enquiries go to Formspree form moewnwba. Review them in the form’s Submissions tab. The photos are AI-generated illustrations, not client projects. The included Outfit font is distributed under the license in outfit-OFL.txt.

After changing `styles.css`, `script.js`, or `logo-mark.svg`, run `python3 scripts/version_assets.py` before committing. This updates their content-based URL versions in `index.html`, preventing the host's seven-day asset cache from mixing old styles or logos with a new page.

## Publishing a blog post

Copy `scripts/post-template.md` to `posts/your-article-slug.md`. The filename becomes the permanent URL at `/blog/your-article-slug/`. Keep the blank lines between metadata, headline, summary and body. The first line contains category, ISO publication date, cover image path and alternative text separated by spaced pipes. Use plain text for the headline and summary and Markdown for the body. Only use trusted editorial content.

For an optional video, place an MP4 in `blog/media/`, append ` | filename` without the extension to the metadata line, and add `[video]` on a line by itself between paragraphs. Include a text equivalent for silent visuals and captions for speech. Credit external studies and label fictional examples.

Install Python Markdown once with `python3 -m pip install Markdown beautifulsoup4`. Run `python3 scripts/build_blog.py` after editing posts, the shared homepage navigation, asset versions or blog styles. The newest article leads the listing, with filenames breaking date ties. Articles publish immediately when deployed, regardless of date. Edit `scripts/article.html` for the shared layout. Preview with `python3 -m http.server 8000` at http://localhost:8000/blog/. Commit the source and generated blog pages together. When retiring a post, remove its generated folder too.

The blog build also regenerates Schema.org JSON-LD for the homepage and blog from published HTML. Run it after editing services, founders, FAQs or the homepage video. Update the video publication date and duration in scripts/structured_data.py if replacing the film.

Edit service and team copy in `scripts/pages/` and run `python3 scripts/build_blog.py` to refresh all generated pages and structured data. Keep the first four lines for title, description, image stem and label. Replace the marked sample bios with approved details when available.
