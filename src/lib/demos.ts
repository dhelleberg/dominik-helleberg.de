import { z } from 'astro/zod';
import catalog from '../data/demos.json';

const localPath = z.string().regex(/^\/(?![\\/])\S+$/);
const schema = z.object({
  title: z.string().trim().min(1),
  url: z.union([localPath, z.url({ protocol: /^https?$/ })]),
  description: z.string().trim().min(1),
  image: localPath.or(z.literal('')).nullish(),
});

export const demos = schema.array().parse(catalog.demos ?? []);
export type Demo = z.infer<typeof schema>;
