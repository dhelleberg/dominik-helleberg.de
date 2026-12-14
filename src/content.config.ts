import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const common = z.object({
  date: z.coerce.date(),
  draft: z.boolean().default(false),
  tags: z.array(z.string()).nullish(),
  image: z.string().nullish(),
  alt: z.string().nullish(),
});

export const collections = {
  posts: defineCollection({
    loader: glob({ base: './src/content/posts', pattern: '**/*.md' }),
    schema: common.extend({
      title: z.string().min(1),
      source: z.url().or(z.literal('')).nullish(),
      summary: z.string().nullish(),
    }),
  }),
  notes: defineCollection({
    loader: glob({ base: './src/content/notes', pattern: '**/*.md' }),
    schema: common.extend({ title: z.string().nullish() }),
  }),
};
