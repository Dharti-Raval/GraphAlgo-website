"""Audit a static build and its URL prefix before uploading to Pages."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import os
import xml.etree.ElementTree as ET

root = Path("out")
base = os.getenv("NEXT_PUBLIC_BASE_PATH", "").rstrip("/") + "/"
origin = os.getenv("NEXT_PUBLIC_SITE_URL", "https://dharti-raval.github.io/GraphAlgo-website").rstrip("/")
links, ids, urls, errors, external = [], {}, set(), set(), set()


class Page(HTMLParser):
    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        if "id" in fields:
            ids[file].add(fields["id"])
        if fields.get("rel") == "canonical":
            self.canonical = fields.get("href")
        elif tag in ("link","a","img","script"):
            url = fields.get("href") or fields.get("src")
            if url:
                links.append((file, url))


for file in root.rglob("*.html"):
    ids[file] = set()
    parser = Page()
    parser.feed(file.read_text(encoding="utf8"))
    if "404" not in file.parts and file.name == "index.html":
        path = file.parent.relative_to(root).as_posix()
        expected = origin + "/" + (path + "/" if path != "." else "")
        urls.add(expected)
        if getattr(parser, "canonical", None) != expected:
            errors.add("Canonical mismatch " + str(file))

for file, url in links:
    link = urlsplit(url)
    if link.scheme:
        external.add(url)
        continue
    path = unquote(link.path)
    if not path:
        dest = file
    else:
        if not path.startswith(base):
            errors.add("Outside base " + path)
            continue
        dest = root / path[len(base):]
        if dest.is_dir():
            dest /= "index.html"
    if not dest.is_file() or (link.fragment and unquote(link.fragment) not in ids.get(dest, set())):
        errors.add("Missing " + str(dest) + "#" + link.fragment)
sitemap = {el.text for el in ET.parse(root / "sitemap.xml").iterfind(".//{*}loc")}
errors.update(urls ^ sitemap)
print(len(urls), "pages,", len(links), "references. External links", sorted(external))
for error in sorted(errors):
    print(error)
raise SystemExit(bool(errors))
