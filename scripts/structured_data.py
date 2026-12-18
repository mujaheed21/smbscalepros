"""Build static JSON-LD from the visible content of each published page."""
import json
import re
from urllib.parse import urljoin

from bs4 import BeautifulSoup


def text(node):
    return " ".join(node.get_text().split())


def ref(identifier):
    return {"@id": identifier}


def generate(root):
    home = BeautifulSoup((root / "index.html").read_text(), "html.parser")
    base = home.select_one('link[rel=canonical]')["href"]
    org = {"@type": "Organization", "@id": base + "#organization",
           "name": "SMB Scale Pros", "url": base,
           "logo": urljoin(base, home.select_one(".brand img")["src"]),
           "email": text(home.select_one(".contact-email"))}
    publisher = ref(org["@id"])
    site = {"@type": "WebSite", "@id": base + "#website", "url": base,
            "name": org["name"], "publisher": publisher, "inLanguage": "en"}
    blog = urljoin(base, "blog/")
    for path in [root / "index.html", *(root / "blog").rglob("index.html")]:
        html = path.read_text()
        doc = BeautifulSoup(html, "html.parser")
        url = doc.select_one("link[rel=canonical]")["href"]
        page = {"@type": "WebPage", "@id": url + "#webpage", "url": url,
                "name": text(doc.title), "isPartOf": ref(site["@id"]),
                "description": doc.select_one('meta[name=description]')["content"],
                "inLanguage": "en"}
        graph = [org.copy(), site, page]
        if url == base:
            graph[0]["founder"] = [{"@type": "Person", "name": text(h)}
                                    for h in doc.select(".founders h3")]
            page["mainEntity"] = publisher
            page["about"] = []
            for card in doc.select(".service-card"):
                link = base + "#" + card["id"]
                graph.append({"@type": "Service", "@id": link, "url": link,
                              "name": text(card.h3), "description": text(card.p),
                              "provider": publisher})
                page["about"].append(ref(link))
            page["hasPart"] = [{"@type": "Question", "name": text(d.summary),
                                "acceptedAnswer": {"@type": "Answer", "text": text(d.p)}}
                               for d in doc.select("#faq details")]
            video = doc.select_one(".agency-intro video")
            page["video"] = {"@type": "VideoObject", "name": text(doc.select_one("#intro-heading")),
                             "description": text(doc.select_one(".agency-intro p:not(.badge)")),
                             "thumbnailUrl": urljoin(base, video["poster"]),
                             "contentUrl": urljoin(base, video["src"]),
                             "uploadDate": "2026-12-18", "duration": "PT30S",
                             "publisher": publisher}
        else:
            trail = [("Home", base), ("Blog", blog)]
            if url == blog:
                page["@type"] = "CollectionPage"
                page["mainEntity"] = {"@type": "Blog", "@id": blog + "#blog",
                    "name": text(doc.h1), "url": blog, "publisher": publisher,
                    "blogPost": [ref(urljoin(base, a["href"]) + "#article")
                                 for a in doc.select(".stories a.story")]}
            else:
                trail.append((text(doc.h1), url))
                article = {"@type": "BlogPosting", "@id": url + "#article", "url": url,
                           "headline": text(doc.h1), "image": urljoin(base, doc.select_one(".cover")["src"]),
                           "description": text(doc.select_one(".reading .lede")),
                           "datePublished": doc.time["datetime"], "author": publisher,
                           "publisher": publisher, "inLanguage": "en",
                           "isPartOf": ref(blog + "#blog"), "mainEntityOfPage": ref(page["@id"])}
                page["mainEntity"] = ref(article["@id"])
                graph.append(article)
            page["breadcrumb"] = {"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": i, "name": label, "item": href}
                for i, (label, href) in enumerate(trail, 1)]}

        data = json.dumps({"@context": "https://schema.org", "@graph": graph},
                          ensure_ascii=False, indent=2).replace("<", r"\u003c")
        block = '<script type="application/ld+json" id="site-schema">\n' + data + '\n</script>\n'
        html = re.sub(r'<script type="application/ld\+json" id="site-schema">.*?</script>\n',
                      '', html, flags=re.S)
        path.write_text(html.replace('<title>', block + '<title>', 1))
