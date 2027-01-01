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
    linkedin = home.select_one('.site-footer a[rel~="me"][href^="https://www.linkedin.com/company/"]')
    if linkedin:
        org["sameAs"] = [linkedin["href"]]
    publisher = ref(org["@id"])
    site = {"@type": "WebSite", "@id": base + "#website", "url": base,
            "name": org["name"], "publisher": publisher, "inLanguage": "en"}
    blog = urljoin(base, "blog/")
    founders = []
    for person in home.select(".founders .person"):
        member = {"@type": "Person", "name": text(person.h3), "jobTitle": text(person.p)}
        if person.img:
            member["image"] = urljoin(base, person.img["src"])
        if person.select_one(".founder-bio"):
            member["description"] = text(person.select_one(".founder-bio"))
        founders.append(member)
    services = {}
    for card in home.select(".service-card"):
        link = urljoin(base, card.a["href"])
        services[link] = {"@type": "Service", "@id": link + "#service", "url": link,
                          "name": text(card.h3), "description": text(card.p), "provider": publisher}
    for path in [root / "index.html", root / "team/index.html", root / "contact/index.html", root / "agencies/index.html",
                 *(root / "services").glob("*/index.html"), *(root / "blog").rglob("index.html")]:
        html = path.read_text()
        doc = BeautifulSoup(html, "html.parser")
        url = doc.select_one("link[rel=canonical]")["href"]
        page = {"@type": "WebPage", "@id": url + "#webpage", "url": url,
                "name": text(doc.title), "isPartOf": ref(site["@id"]),
                "description": doc.select_one('meta[name=description]')["content"],
                "inLanguage": "en"}
        graph = [org.copy(), site, page]
        if url == base:
            graph[0]["founder"] = founders
            page["mainEntity"] = publisher
            graph.extend(services.values())
            page["about"] = [ref(service["@id"]) for service in services.values()]
            page["hasPart"] = [{"@type": "Question", "name": text(d.summary),
                                "acceptedAnswer": {"@type": "Answer", "text": text(d.p)}}
                               for d in doc.select("#faq details")]
            video = doc.select_one("#film video")
            page["video"] = {"@type": "VideoObject", "name": text(doc.select_one("#intro-heading")),
                             "description": text(doc.select_one("#film p:not(.kicker)")),
                             "thumbnailUrl": urljoin(base, video["poster"]),
                             "contentUrl": urljoin(base, video["src"]),
                             "uploadDate": "2026-12-22", "duration": "PT30S",
                             "publisher": publisher}
        else:
            trail = [("Home", base)]
            if url.startswith(blog):
                trail.append(("Blog", blog))
            if url in services:
                service = services[url]
                graph.append(service)
                page["mainEntity"] = ref(service["@id"])
                trail.append((service["name"], url))
            elif url == urljoin(base, "team/"):
                page["@type"] = "AboutPage"
                page["mainEntity"] = publisher
                graph[0]["founder"] = founders
                trail.append(("Our team", url))
            elif url == urljoin(base, "contact/"):
                page["@type"] = "ContactPage"
                page["mainEntity"] = publisher
                graph[0]["contactPoint"] = {"@type": "ContactPoint", "contactType": "sales",
                                            "email": org["email"], "url": url}
                trail.append(("Contact us", url))
            elif url == urljoin(base, "agencies/"):
                trail.append(("Agency partnerships", url))
            elif url == blog:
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
