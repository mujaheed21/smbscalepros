"""Generate the static blog from trusted editorial Markdown."""
from datetime import date
from hashlib import sha256
from html import escape
from pathlib import Path
from string import Template
import json
import re
import xml.etree.ElementTree as ET

import markdown
from structured_data import generate

root = Path(__file__).resolve().parents[1]
home = (root / "index.html").read_text()
template = Template((root / "scripts/article.html").read_text())
version = sha256((root / "blog/blog.css").read_bytes()).hexdigest()[:12]
base = "https://smbscalepros.com"
published_urls = {base + "/"}


def shared(fragment):
    fragment = re.sub(r'((?:href|src)=")(?!/|[a-z]+:)', r'\1/', fragment)
    return fragment.replace('href="/#main"', 'href="#main"').replace('href="/#top"', 'href="/"')


social = json.loads((root / "scripts/social.json").read_text())


def preview(url, title, summary, kind):
    if url in social:
        headline, description, category, first, last = social[url]
        title = escape(headline if "SMB Scale Pros" in headline else headline + " | SMB Scale Pros")
        summary = escape(description)
        alt = escape(f"SMB Scale Pros — {category}. {first} {last}")
        slug = url.strip("/").replace("/", "-") or "home"
    else:
        # New posts can publish before custom artwork is available.
        title += " | SMB Scale Pros"
        slug = "home"
        alt = "SMB Scale Pros — More qualified leads. More profitable jobs."
    path = f"images/social/{slug}.jpg"
    digest = sha256((root / path).read_bytes()).hexdigest()[:12]
    image = f"{base}/{path}?v={digest}"
    return f"""<meta property="og:url" content="{base}{url}">
<meta property="og:site_name" content="SMB Scale Pros">
<meta property="og:type" content="{kind}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{summary}">
<meta property="og:image" content="{image}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{summary}">
<meta name="twitter:image" content="{image}">
<meta name="twitter:image:alt" content="{alt}">"""


home = re.sub(r'<meta property="og:url".*?(?=<link rel="icon")',
              lambda _: preview("/", "", "", "website") + "\n    ", home, count=1, flags=re.S)

portraits = {}
for slug, name, initials in [
    ("mujahid", "Mujahid Khalid", "MK"),
    ("mustapha", "Mustapha Adam", "MA"),
    ("dokaji", "Huzaifa Dokaji", "HD"),
]:
    photo = next((root / "images/team" / (slug + ext)
                  for ext in (".webp", ".jpg", ".jpeg", ".png")
                  if (root / "images/team" / (slug + ext)).is_file()), None)
    portrait = f'<span aria-hidden="true">{initials}</span>'
    if photo:
        url = "/" + photo.relative_to(root).as_posix()
        url += "?v=" + sha256(photo.read_bytes()).hexdigest()[:12]
        portrait = f'<picture class="portrait {slug}"><img src="{url}" alt="{name}" loading="lazy"></picture>'
        portraits[name] = portrait
    home = re.sub(f'<span aria-hidden="true">{initials}</span>|<picture class="portrait {slug}">.*?</picture>',
                  portrait, home)
(root / "index.html").write_text(home)

header = shared(home[home.index("<body"):home.index("<main")])
footer = shared(home[home.index("<footer"):]).replace('href="/"', 'href="#top"')
assets = shared(home[home.index('<link rel="icon"'):home.index("</head>")])


def publish(url, title, summary, content, kind="article"):
    published_urls.add(base + url)
    folder = root / url.lstrip("/")
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "index.html").write_text(f"""<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | SMB Scale Pros</title>
<meta name="description" content="{summary}">
<link rel="canonical" href="{base}{url}">
{preview(url, title, summary, kind)}
{assets}<link rel="stylesheet" href="/blog/blog.css?v={version}">
</head>
{header}<main class="shell journal" id="main">{content}</main>
{footer}""")


def load(path):
    meta, heading, summary, body = path.read_text().split("\n\n", 3)
    info, *fields = meta.splitlines()
    category, day, image, alt, *video = info.split(" | ")
    seo = dict(field.split(": ", 1) for field in fields)
    for key in ("SEO title", "Description", "CTA"):
        if not seo.get(key, "").strip():
            raise ValueError(f"{path} needs a {key} field")

    assert (root / image.lstrip("/")).is_file(), image
    if video:
        clip = f"/blog/media/{video[0]}.mp4"
        assert (root / clip.lstrip("/")).is_file() and "[video]" in body
        body = body.replace("[video]", f'<video controls playsinline preload="metadata" aria-label="Silent recap of the steps above" src="{clip}"></video>')
    return dict(seo_title=escape(seo["SEO title"]),
                description=escape(seo["Description"] + " " + seo["CTA"]),
                category=escape(category), date=day, image=image, alt=escape(alt),
                title=escape(heading.removeprefix("# ")), summary=escape(summary),
                published=date.fromisoformat(day).strftime("%B %d, %Y"),
                url=f"/blog/{path.stem}/", body=markdown.markdown(body, extensions=["tables"]))


def card(post, feature=False):
    return f"""<a class="story {'feature' if feature else ''}" href="{post['url']}">
<img src="{post['image']}" alt="" loading="{'eager' if feature else 'lazy'}">
<div><span class="badge">{post['category']}</span>
<h2>{post['title']}</h2><p>{post['summary']}</p><strong>Read article →</strong></div></a>"""


posts = sorted(map(load, sorted((root / "posts").glob("*.md"))),
               key=lambda post: post["date"], reverse=True)
intro = "Practical SEO lessons, case studies and success stories for small business owners."
listing = f"""<p class="eyebrow"><span></span> SMB SCALE PROS BLOG</p>
<h1>Search skills for small businesses</h1><p class="intro">{intro}</p>
<div class="stories">{''.join(card(p, i == 0) for i, p in enumerate(posts))}</div>"""
publish("/blog/", "Small Business SEO Guides &amp; Case Studies",
        "Learn how to improve local visibility, write page titles and track qualified leads. Browse our SEO guides and case studies for small businesses.", listing, "website")
for i, post in enumerate(posts):
    others = posts[i+1:] + posts[:i]
    content = template.substitute(post, related="".join(map(card, others[:2])))
    publish(post["url"], post["seo_title"], post["description"], content)

for path in sorted((root / "scripts/pages").glob("*.md")):
    title, description, photo, label, body = path.read_text().split("\n", 4)
    team = path.stem == "team"
    url = "/team/" if team else f"/services/{path.stem}/"
    image = f"/images/{photo}.webp"
    contact = "/contact/" if team else f"/contact/?service={path.stem}"
    visual = "" if team else f'<img class="cover" src="{image}" alt="">'
    if team:
        intro, details = body.split("\n\n## ", 1)
        headline, story = intro.split("\n\n", 1)

        def founding_story(tag, link=""):
            return f"""<header class="origin">
          <div><p class="kicker">{escape(label)}</p>
          <{tag}>{markdown.markdown(headline[2:])[3:-4]}</{tag}></div>
          <div>{markdown.markdown(story)}{link}</div>
        </header>"""

        link = '<a class="text-link" href="/team/">Meet the team ↗</a>'
        home = re.sub(r"(?<=<!-- founding story -->).*?(?=<!-- end founding story -->)",
                      lambda _: "\n    " + founding_story("h2", link) + "\n    ", home, flags=re.S)
        (root / "index.html").write_text(home)
        *members, editorial = details.removeprefix("## ").split("\n## ")
        profiles = ""
        for member in members:
            name, bio = member.split("\n", 1)
            profiles += f"""<section class="profile">{portraits[name]}
              <div><h2>{escape(name)}</h2>{markdown.markdown(bio)}</div>
            </section>"""
        content = f"""<article class="team-page">
        {founding_story("h1")}
        {profiles}
        <section class="prose">{markdown.markdown('## ' + editorial)}</section>
        <a class="button" href="{contact}">Contact the team ↗</a>
        </article>"""
        publish(url, escape(title), escape(description), content, "website")
        continue
    headline, lead, details = body.split("\n\n", 2)
    details = markdown.markdown(details)
    action = "Talk to a Founder"
    if path.stem == "agencies":
        url = "/agencies/"
        contact = "/contact/?service=seo&amp;stage=agency"
        action = "Discuss a partnership"
    content = f"""<article class="detail">
    <header class="detail-head">
      <div><p class="badge">{escape(label)}</p>
      <h1>{escape(headline.removeprefix('# '))}</h1>
      <p class="lede">{escape(lead)}</p>
      <a class="button" href="{contact}">{action} ↗</a></div>{visual}
    </header>
    <div class="prose">{details}
      <a class="button" href="{contact}">{action} ↗</a>
    </div></article>"""
    publish(url, escape(title), escape(description), content, "website")

# Keep the detailed form and CAPTCHA configuration identical across both pages.
start = home.index('<form class="brief-form" id="brief-form"')
form = home[start:home.index("</form>", start) + len("</form>")]
form = form.replace('value="Homepage detailed enquiry"', 'value="Contact page"')
contact_page = Template((root / "scripts/contact.html").read_text())
publish("/contact/", "Contact Us – Talk to a Founder",
        "Need help with website design, paid ads or local SEO? Tell the founders of SMB Scale Pros about your goals and request a tailored proposal today.",
        contact_page.substitute(form=form), "website")

generate(root)

# Use this build's published routes so retired or template pages cannot leak in.
ET.register_namespace("", "http://www.sitemaps.org/schemas/sitemap/0.9")
sitemap = ET.Element("{http://www.sitemaps.org/schemas/sitemap/0.9}urlset")
for url in sorted(published_urls):
    entry = ET.SubElement(sitemap, "{http://www.sitemaps.org/schemas/sitemap/0.9}url")
    ET.SubElement(entry, "{http://www.sitemaps.org/schemas/sitemap/0.9}loc").text = url
ET.indent(sitemap)
ET.ElementTree(sitemap).write(root / "sitemap.xml", encoding="utf-8", xml_declaration=True)
