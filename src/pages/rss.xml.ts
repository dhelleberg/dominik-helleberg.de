import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { published, excerpt, link, titleOf } from '../lib/writing';

export const GET: APIRoute = async ({ site }) => rss({
  title: 'Dominik Helleberg',
  description: 'Articles and notes by Dominik Helleberg',
  site: site!,
  items: (await published()).map(entry => ({
    title: titleOf(entry), link: link(entry),
    pubDate: entry.data.date, description: excerpt(entry),
  })),
});
