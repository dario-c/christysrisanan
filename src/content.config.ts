// Import the glob loader
import { glob } from "astro/loaders";
// Import utilities from `astro:content`
import { defineCollection, type SchemaContext } from "astro:content";
// Import Zod
import { z } from "astro/zod";

export const credit = z.object({
    role: z
        .union([z.string(), z.array(z.string()).min(1)])
        .transform((role) => [role].flat()),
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

// An image or a Bunny video.
export const media = (image: SchemaContext["image"]) =>
    z.discriminatedUnion("type", [
        z.object({
            type: z.literal("image"),
            src: image(),
            alt: z.string(),
        }),
        z
            .object({
                type: z.literal("video"),
                id: z.string(), // full film on Bunny
                preview: z.string().optional(), // short loop on Bunny
                previewStart: z.number().nonnegative().optional(), // seconds, when the film is the preview
                alt: z.string(),
            })
            .refine(
                (video) => !(video.preview && video.previewStart !== undefined),
                {
                    message:
                        "Use either `preview` or `previewStart`, not both.",
                    path: ["previewStart"],
                },
            ),
    ]);

export type Media = z.infer<ReturnType<typeof media>>;
export type Video = Omit<Extract<Media, { type: "video" }>, "type">;

const selected = defineCollection({
    loader: glob({
        pattern: "*/index.md",
        base: "./src/content/projects/selected",
    }),
    schema: ({ image }) =>
        z.object({
            title: z.string(),
            order: z.number(),
            tags: z.array(z.string()),
            media: z.array(media(image)).min(1).max(3),
            credits: z.array(credit),
            links,
            draft: z.boolean().default(false),
        }),
});

const other = defineCollection({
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
            media: z.array(media(image)).length(1), // exactly one
            credits: z.array(credit),
            links,
            draft: z.boolean().default(false),
        }),
});

// A single entry: prose in the body, CV list in the frontmatter
const about = defineCollection({
    loader: glob({
        pattern: "about.md",
        base: "./src/content",
    }),
    schema: z.object({
        cv: z.array(
            z.object({
                heading: z.string(),
                entries: z.array(
                    z.object({
                        role: z.string(),
                        org: z.string(),
                        years: z.coerce.string(), // an unquoted `2010` is parsed as a number
                    }),
                ),
            }),
        ),
    }),
});

// Export a single `collections` object to register your collection(s)
export const collections = { selected, other, about };
