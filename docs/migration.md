# Archive migration

Snapshot taken on 14 December 2026 with [the new importer](../scripts/import_archive.py). The original script under input is reference material only.

| Source | Published entries | Embedded images |
| --- | ---: | ---: |
| [WordPress REST API](https://blog.dominik-helleberg.de/wp-json/wp/v2/posts) | 9 | 16 |
| [Blogger Atom feed](https://helleberg.blogspot.com/feeds/posts/default?max-results=100) | 78 | 74 |
| Total | 87 | 90 |

All 90 images were recovered. There are 171 distinct local files including linked larger versions. Some old Blogger links used a viewer page, so the importer requests the direct full-size variant. GPS fields were removed from the local JPEGs. Third-party sites linked in the text may since have disappeared.

The importer checks counts, unique paths, timestamps and nonempty bodies. It keeps WordPress dates in UTC and Blogger offsets as supplied. The untitled Blogger closing notice takes its heading from its first line, “CLOSED!”. The original YouTube object and Google Fusion Tables iframe become links. The retired visualization cannot be recreated from its embed code. Comments and private drafts were outside the published post feeds.

WordPress paths keep /YYYY/MM/DD/slug/. Blogger links become /YYYY/MM/slug/ instead of .html. The source field records the original URL. The importer rewrites links between archived entries and fixes a stray trailing v in one Blogger link.

## Reproducing the migration

Run from the root with Python 3.13 and uv installed.

```sh
uv venv --python 3.13
uv pip install -r scripts/requirements.txt
.venv/bin/python scripts/import_archive.py
```

Raw feed responses are cached under .cache and unavailable images appear in .cache/missing.json. The script reuses existing local images and skips existing posts. Use --replace only in a clean checkout when intentionally regenerating the imported Markdown. Review the Git diff before accepting changes. This is a fixed migration, not a recurring sync.
