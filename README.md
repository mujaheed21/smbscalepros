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

## Search indexing and deployment

The preferred origin is `https://smbscalepros.com`. The build regenerates `sitemap.xml` with all published canonical pages. Upload it and `robots.txt` to the public document root along with the site. Also upload the hidden `.htaccess` file: it permanently redirects www, HTTP and explicit index.html URLs to the preferred URLs on Hostinger's Apache/LiteSpeed hosting. If the server already has an `.htaccess`, merge these rules before other rewrites and preserve its existing cache/security settings. Confirm redirects on the live host after deployment; Python's preview server does not process `.htaccess`.

The initial December 28 export contained **9** examples of “Alternate page with proper canonical tag”. Eight were www duplicates; the homepage `?service=seo` URL is an intentional query variant. Keep query parameters working for form preselection and keep its canonical pointing to the clean homepage. The replacement report in `audit/` contains the remaining **2** URLs under “Page with redirect”: `http://smbscalepros.com/` and `http://www.smbscalepros.com/`. Together these account for all 11 reported exclusions. Alternate and redirect URLs should not be indexed separately; these reports alone do not establish whether their canonical pages are indexed.

Live checks on December 30 confirmed both HTTP URLs permanently redirect to `https://smbscalepros.com/`, which returns HTTP 200. The www HTTP URL first redirects to HTTPS www, then to the preferred non-www URL. That extra hosting-level hop does not prevent reaching the canonical homepage, and no redirect loop was found. Keep these redirects in place; “Page with redirect” is expected for these URLs.

After deployment, submit `https://smbscalepros.com/sitemap.xml` in Google Search Console. Inspect the clean non-www URLs, check Google's selected canonical, and request indexing for any canonical pages that are missing. Redirected URLs may instead appear as “Page with redirect”; that is expected. Google must recrawl before reports change, and indexing is not guaranteed.
