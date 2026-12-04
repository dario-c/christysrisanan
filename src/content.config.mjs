// Import the glob loader
import { glob } from "astro/loaders";
// Import utilities from `astro:content`
import { defineCollection } from "astro:content";
// Import Zod
import { z } from "astro/zod";

export const credit = z.object({
    role: z.string(),
    names: z.array(z.string()).min(1),
});

// Shared by both collections; a project without links gets an empty list
const links = z
    .array(
        z.object({
            type: z.enum(["watch", "site", "press", "other"]),
            url: z.url({ protocol: /^https$/ }),
        }),
    )
    .default([]);

const selectedProjects = defineCollection({
    loader: glob({
        pattern: "*/index.md",
        base: "./src/content/projects/selected",
    }),
    schema: ({ image }) =>
        z.object({
            title: z.string(),
            order: z.number(),
            tags: z.array(z.string()),
            images: z
                .array(z.object({ src: image(), alt: z.string() }))
                .min(1)
                .max(3),
            credits: z.array(credit),
            links,
            draft: z.boolean().default(false),
        }),
});

const otherProjects = defineCollection({
    loader: glob({
        pattern: "*/index.md",
        base: "./src/content/projects/other",
    }),
    schema: ({ image }) =>
        z.object({
            title: z.string(),
            order: z.number(),
            year: z.number(),
            status: z.enum(["live"]).optional(),
            tags: z.array(z.string()),
            images: z
                .array(z.object({ src: image(), alt: z.string() }))
                .length(1), // exactly one
            credits: z.array(credit),
            links,
            draft: z.boolean().default(false),
        }),
});

// Export a single `collections` object to register your collection(s)
export const collections = { selectedProjects, otherProjects };
