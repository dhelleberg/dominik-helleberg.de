"""One-time migration. Run from the repository root with Python 3.13."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
import hashlib
from html import unescape
from io import BytesIO
import json
from pathlib import Path
import re
from urllib.parse import urlparse
import xml.etree.ElementTree as ET

from bs4 import BeautifulSoup
from markdownify import markdownify
from PIL import Image
import requests
import piexif

CACHE = Path(".cache")
POSTS = Path("src/content/posts")
MEDIA = Path("public/archive-media")
WP = "https://blog.dominik-helleberg.de"
BLOGGER = "https://helleberg.blogspot.com"
SOURCES = {
    "wordpress.json": WP + "/wp-json/wp/v2/posts?per_page=100&_embed=wp:term",
    "blogger.xml": BLOGGER + "/feeds/posts/default?max-results=100",
}


def sources():
    for name, url in SOURCES.items():
        path = CACHE / name
        if not path.exists():
            response = requests.get(url, timeout=30)
            response.raise_for_status()
            if int(response.headers.get("X-WP-TotalPages", 1)) > 1:
                raise ValueError("This archive now exceeds the single WordPress page")
            path.write_bytes(response.content)
    for post in json.loads((CACHE / "wordpress.json").read_bytes()):
        terms = post["_embedded"]["wp:term"]
        yield dict(title=unescape(post["title"]["rendered"]), source=post["link"],
                   date=post["date_gmt"] + "Z", tags=[unescape(t["name"]) for group in terms for t in group],
                   html=post["content"]["rendered"])
    root = ET.parse(CACHE / "blogger.xml")
    entries = root.findall("{*}entry")
    if len(entries) != int(root.findtext("{*}totalResults")):
        raise ValueError("Incomplete Blogger feed")
    for entry in entries:
        yield dict(title=entry.findtext("{*}title") or "CLOSED!",
                   date=entry.findtext("{*}published"),
                   source=entry.find("{*}link[@rel='alternate']").get("href"),
                   tags=[t.get("term") for t in entry.findall("{*}category")],
                   html=entry.findtext("{*}content"))


def key(url):
    path = urlparse(url).path.replace(".htmlv", ".html")
    return path.removesuffix(".html").strip("/")


def public_path(path):
    if path.suffix == ".jpg":
        with Image.open(path) as image:
            gps = image.getexif().get(34853)
        if gps:
            metadata = piexif.load(str(path))
            metadata["GPS"] = {}
            piexif.insert(piexif.dump(metadata), str(path))
    return "/" + str(path.relative_to("public"))


def download(url):
    # Check the file format, not just HTTP status. Some retired hosts return HTML.
    digest = hashlib.sha256(url.encode()).hexdigest()[:20]
    existing = next(MEDIA.glob(digest + ".*"), None)
    if existing:
        return public_path(existing)
    try:
        r = requests.get(url, timeout=15)
        r.raise_for_status()
        with Image.open(BytesIO(r.content)) as im:
            ext = {"JPEG": "jpg", "PNG": "png", "GIF": "gif", "WEBP": "webp"}[im.format]
            im.verify()
        dest = MEDIA / f"{digest}.{ext}"
        dest.write_bytes(r.content)
        return public_path(dest)
    except (requests.RequestException, OSError, KeyError) as err:
        print(f"Unavailable {url[:105]}: {str(err)[:80]}")
        return None


def candidates(img):
    src = img["src"].replace("http://", "https://")
    original = img.parent.get("href", "").replace("http://", "https://")
    if urlparse(original).hostname == urlparse(src).hostname:
        yield original.replace("/s1600-h/", "/s1600/")
    yield src


def convert(soup, paths, files, missing):
    for image in soup.select("img"):
        choices = list(candidates(image))
        local = [files[u] for u in choices if files[u]]
        anchor = image.find_parent("a")
        if local:
            image["src"] = local[-1]
            if anchor and len(choices) > 1:
                anchor["href"] = local[0]
        else:
            missing.append(choices[-1])
            if anchor:
                anchor.unwrap()
            image.replace_with(" [Photo unavailable in the original archive] ")
    for tag in soup.select("object,iframe"):
        url = tag.get("src") or tag.param["value"]
        link = soup.new_tag("a", href=url.replace("http://", "https://"))
        link.string = "Original " + ("video" if tag.name == "object" else "Google Fusion Tables visualization")
        tag.replace_with(link)
    for a in soup.select("a[href]"):
        url = urlparse(a["href"])
        if url.hostname in ("helleberg.blogspot.com", "helleberg.blogspot.de", "blog.dominik-helleberg.de"):
            path = key(a["href"])
            if not path:
                a["href"] = "/archive/"
            elif path in paths:
                a["href"] = "/" + path + "/"
    for span in soup.select("span.crayon-inline"):
        span.name = "code"
    for span in soup.select("span"):
        span.unwrap()
    for br in soup.select("pre br"):
        br.replace_with("\n")
    md = markdownify(str(soup).replace("\xa0", " "), heading_style="ATX", escape_misc=False, newline_style="BACKSLASH")
    md = re.sub(r"(?:\\[ \t]*\n\s*){2,}", "\n\n", md)
    md = re.sub(r"\\\s*(?=\n\n|\Z)", "", md)
    # Do not let sentence-ending exclamation marks turn a linked thumbnail into a nested image.
    md = re.sub(r"(?<=\S)(?=\[!\[)", "\n\n", md)
    md = re.sub(r"(\]\(/archive-media/[^)]+\))(?=[a-zA-Z])", r"\1\n\n", md)
    return re.sub(r"\n{3,}", "\n\n", md).strip()


def main(replace):
    for directory in (CACHE, MEDIA, POSTS, Path("docs")):
        directory.mkdir(parents=True, exist_ok=True)
    records = list(sources())
    paths = {key(p["source"]) for p in records}
    if len(paths) != len(records) or len(records) != 87:
        raise ValueError("Review archive count and URLs before updating the snapshot")
    docs = [BeautifulSoup(p.pop("html"), "html.parser") for p in records]
    images = [img for doc in docs for img in doc.select("img")]
    urls = sorted({url for img in images for url in candidates(img)})
    with ThreadPoolExecutor(max_workers=5) as pool:
        files = dict(zip(urls, pool.map(download, urls)))
    missing = []
    for p, doc in zip(records, docs):
        assert datetime.fromisoformat(p["date"]).tzinfo
        filename = POSTS / (key(p["source"]).replace("/", "-") + ".md")
        body = convert(doc, paths, files, missing)
        if not body:
            raise ValueError(f'Empty post: {filename}')
        meta = "\n".join(f"{k}: {json.dumps(v, ensure_ascii=False)}" for k,v in p.items())
        if replace or not filename.exists():
            filename.write_text(f"---\n{meta}\n---\n\n{body}\n")
    print(f"{len(records)} posts, {len(images)} inline images, {len(missing)} missing")
    (CACHE / "missing.json").write_text(json.dumps(missing, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--replace", action="store_true", help="Overwrite previously imported posts")
    main(parser.parse_args().replace)
