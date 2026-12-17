import { convert } from 'html-to-text';

export const profile = 'https://mastodon.social/@_cirrus_';
const endpoint = 'https://mastodon.social/api/v1/accounts/108194564865999164/statuses?exclude_reblogs=true&exclude_replies=true&limit=20';
interface Status {
  visibility: string;
  reblog: unknown;
  in_reply_to_id: string | null;
  url: string;
  created_at: string;
  content: string;
  spoiler_text: string;
}
export async function latest() {
  try {
    const response = await fetch(endpoint, {signal: AbortSignal.timeout(6000)});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data: Status[] = await response.json();
    return data.filter(s => s.visibility === 'public' && !s.reblog && !s.in_reply_to_id &&
      s.url?.startsWith(profile + '/')).slice(0,3).map(s => ({
        url: s.url,
        date: new Date(s.created_at),
        text: s.spoiler_text || convert(s.content, {
          wordwrap: false,
          selectors: [{selector:'a',options:{ignoreHref:true}}, {selector:'.invisible',format:'skip'}],
        }).replace(/\s+/g, ' ').trim() || 'View media on Mastodon',
      }));
  } catch (error) {
    console.warn('Showing the Mastodon profile link only.', error);
    return [];
  }
}
