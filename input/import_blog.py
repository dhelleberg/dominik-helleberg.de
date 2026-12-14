import requests
from bs4 import BeautifulSoup
import markdownify
import os
import re
from urllib.parse import urljoin, urlparse
from datetime import datetime
import shutil
import urllib3

urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

BASE_URL = "https://blog.dominik-helleberg.de"
OUTPUT_DIR = "content/posts"

# Headers to mimic a browser
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.114 Safari/537.36'
}

def get_soup(url):
    try:
        response = requests.get(url, headers=HEADERS, verify=False)
        response.raise_for_status()
        return BeautifulSoup(response.content, 'html.parser')
    except Exception as e:
        print(f"Error fetching {url}: {e}")
        return None

def save_image(img_url, post_dir):
    try:
        response = requests.get(img_url, headers=HEADERS, stream=True, verify=False)
        response.raise_for_status()
        
        # Extract filename from URL
        parsed_url = urlparse(img_url)
        filename = os.path.basename(parsed_url.path)
        
        # Clean filename (remove query params if any stuck)
        if '?' in filename:
            filename = filename.split('?')[0]
        if not filename:
            filename = "image.jpg" # Fallback

        filepath = os.path.join(post_dir, filename)
        
        with open(filepath, 'wb') as f:
            response.raw.decode_content = True
            shutil.copyfileobj(response.raw, f)
            
        return filename
    except Exception as e:
        print(f"Failed to download image {img_url}: {e}")
        return None

def parse_date(date_str):
    # Clean up date string
    date_str = date_str.strip()
    
    # German month mapping
    german_months = {
        'Jan.': 'January', 'Feb.': 'February', 'März': 'March', 'Apr.': 'April',
        'Mai': 'May', 'Juni': 'June', 'Juli': 'July', 'Aug.': 'August',
        'Sept.': 'September', 'Okt.': 'October', 'Nov.': 'November', 'Dez.': 'December'
    }
    
    for de, en in german_months.items():
        if de in date_str:
            date_str = date_str.replace(de, en)
            break
            
    # Try different date formats
    formats = [
        "%B %d, %Y",
        "%d. %B %Y",
        "%Y-%m-%d",
        "%d.%m.%Y",
        "%B, %d - %Y"  # Format seen: "January, 05 - 2014" (after substitution)
    ]
    
    for fmt in formats:
        try:
            return datetime.strptime(date_str, fmt)
        except ValueError:
            continue
            
    # If parsing fails, try to just extract numbers if it looks like "Month, DD - YYYY"
    # Or just return now()
    print(f"Date parsing failed for: '{date_str}'")
    return datetime.now()

def process_article(article_url):
    print(f"Processing: {article_url}")
    soup = get_soup(article_url)
    if not soup:
        return

    # Title
    title_elem = soup.find('h1', class_='entry-title') or soup.find('h1', class_='media-heading') or soup.find('h1')
    title = title_elem.get_text(strip=True) if title_elem else "Untitled"

    # Date
    date_str = ""
    # Look for standard WP classes first, then the specific theme class
    date_elem = soup.find('time', class_='entry-date') or soup.find('span', class_='posted-on')
    
    if date_elem:
        date_str = date_elem.get_text(strip=True)
    else:
        # Theme specific: div.media-heading.text-muted contains date text directly mixed with icons
        # e.g. <i class="icon-calendar"></i> Jan., 05 - 2014 <i class="..."></i>
        media_heading = soup.find_all('div', class_='media-heading')
        for mh in media_heading:
            if 'text-muted' in mh.get('class', []):
                # Extract text, carefully ignoring children if possible or just get all text
                # The HTML structure shows the date is a text node between icons
                # We can try to regex it out of the text content
                text = mh.get_text(" ", strip=True)
                # Text looks like: "Jan., 05 - 2014 misc"
                # Regex for date pattern: Month., DD - YYYY
                match = re.search(r'([A-Za-zä\.]+),\s+(\d+)\s+-\s+(\d{4})', text)
                if match:
                    date_str = match.group(0)
                    break

    date_obj = parse_date(date_str)
    date_formatted = date_obj.strftime('%Y-%m-%dT%H:%M:%S%z')

    # Content
    content_div = soup.find('div', class_='entry-content')
    if not content_div:
        # Theme specific: <article> <section>
        article = soup.find('article')
        if article:
            content_div = article.find('section')

    if not content_div:
        print("No content found. Saving debug HTML.")
        with open("debug_failed_content.html", "w", encoding="utf-8") as f:
            f.write(soup.prettify())
        return

    # Tags/Categories
    tags = []
    categories = []
    meta_div = soup.find('footer', class_='entry-footer')
    if meta_div:
        for link in meta_div.find_all('a'):
            rel = link.get('rel', [])
            if 'tag' in rel:
                tags.append(link.get_text(strip=True))
            elif 'category' in rel:
                categories.append(link.get_text(strip=True))
            # Some themes use classes instead of rel
            elif 'tag' in link.get('class', []):
                 tags.append(link.get_text(strip=True))
            elif 'category' in link.get('class', []):
                 categories.append(link.get_text(strip=True))

    # Slug from URL
    parsed = urlparse(article_url)
    path_parts = parsed.path.strip('/').split('/')
    slug = path_parts[-1] if path_parts else "post"
    if not slug: 
        slug = f"post-{int(datetime.now().timestamp())}"

    # Directory
    post_dir = os.path.join(OUTPUT_DIR, slug)
    os.makedirs(post_dir, exist_ok=True)

    # Process Images
    for img in content_div.find_all('img'):
        src = img.get('src')
        if src:
            if not src.startswith('http'):
                src = urljoin(article_url, src)
            
            filename = save_image(src, post_dir)
            if filename:
                img['src'] = filename
                # Remove srcset/sizes to prevent confusion
                if img.has_attr('srcset'): del img['srcset']
                if img.has_attr('sizes'): del img['sizes']
                if img.has_attr('width'): del img['width']
                if img.has_attr('height'): del img['height']
                if img.has_attr('class'): del img['class'] # clean classes

    # Convert to Markdown
    md_content = markdownify.markdownify(str(content_div), heading_style="ATX")

    # Frontmatter
    frontmatter = f"""+++
title = "{title}"
date = "{date_formatted}"
draft = false
tags = {tags}
categories = {categories}
+++

"""
    
    with open(os.path.join(post_dir, "index.md"), "w", encoding='utf-8') as f:
        f.write(frontmatter + md_content)

def main():
    if not os.path.exists(OUTPUT_DIR):
        os.makedirs(OUTPUT_DIR)

    page_url = BASE_URL
    while page_url:
        print(f"Scraping page: {page_url}")
        soup = get_soup(page_url)
        if not soup:
            break

        # Find articles
        # Typical WP structure: <article> tags or h2 with links
        articles = soup.find_all('article')
        if not articles:
             # Fallback for older themes
             articles = soup.find_all('div', class_='post')

        for article in articles:
            link = article.find('a', href=True)
            if link:
                url = link['href']
                # Skip if it's just a link to author or category, we want the permalink
                # Often the title is the permalink
                title_link = article.find('h2', class_='entry-title')
                if title_link and title_link.find('a'):
                    url = title_link.find('a')['href']
                
                process_article(url)

        # Pagination
        # Look for "Next Page" or similar
        nav = soup.find('nav', class_='navigation pagination') or soup.find('div', class_='nav-links')
        next_link = None
        if nav:
            next_a = nav.find('a', class_='next')
            if next_a:
                next_link = next_a['href']
        
        page_url = next_link

if __name__ == "__main__":
    main()
