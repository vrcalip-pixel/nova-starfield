import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Journal posts: one Markdown file each in src/content/posts.
const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    kind: z.string(),
    minutes: z.number(),
    order: z.number(),
    sample: z.boolean().default(true),
  }),
});

export const collections = { posts };
