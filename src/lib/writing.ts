import { getCollection, type CollectionEntry } from 'astro:content';

export type Entry = CollectionEntry<'posts' | 'notes'>;
export async function published() {
  const [articles, notes] = await Promise.all([getCollection('posts'), getCollection('notes')]);
  return [...articles, ...notes].filter(e => !e.data.draft)
    .sort((a,b) => b.data.date.getTime() - a.data.date.getTime());
}

export function link(entry: Entry) {
  if (entry.collection === 'posts' && entry.data.source) {
    return new URL(entry.data.source).pathname.replace(/\.html$/, '/');
  }
  return '/' + entry.collection + '/' + entry.id + '/';
}

export function dateLabel(date: Date, year = true) {
  return date.toLocaleDateString('en-US', {
    day: 'numeric', month: 'short', year: year ? 'numeric' : undefined,
    timeZone: 'Europe/Berlin',
  });
}

const highlights: Record<string, string> = {
  '2016-08-28-update-mx-12-to-2-4-ghz': 'Giving my old RC transmitter a second life with a 2.4 GHz module.',
  '2015-03-05-the-machines-haven-taken-over': 'Automating the underfloor heating in my house with Homematic and openHAB.',
  '2015-01-31-bye-qnap-welcome-raspberrypi': 'Moving my home automation setup from a QNAP NAS to a Raspberry Pi.',
};
export function excerpt(entry: Entry) {
  const text = (entry.collection === 'posts' && entry.data.summary)
    || highlights[entry.id]
    || (entry.body || '').replace(/!?\[([^\]]*)\]\([^)]+\)/g, '$1')
      .replace(/[*#`\\]/g,'').replace(/\s+/g,' ').trim();
  return text.length > 150 ? text.slice(0,147).replace(/\s+\S*$/,'') + '…' : text;
}
export const titleOf = (entry: Entry) => entry.data.title || 'Note from ' + dateLabel(entry.data.date);
