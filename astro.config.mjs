// @ts-check
import { defineConfig, envField, fontProviders } from "astro/config";

// https://astro.build/config
export default defineConfig({
    site: "https://www.christysrisanan.com",

    env: {
        schema: {
            BUNNY_HOST: envField.string({
                context: "server",
                access: "public",
            }),
            BUNNY_LIBRARY_ID: envField.string({
                context: "server",
                access: "public",
            }),
            BUNNY_STREAM_API_KEY: envField.string({
                context: "server",
                access: "secret",
            }),
        },
        // Check the secret at startup too, not only when first used
        validateSecrets: true,
    },

    fonts: [
        {
            provider: fontProviders.local(),
            name: "Eudoxus Sans",
            cssVariable: "--font-eudoxus",
            fallbacks: ["sans-serif"],
            options: {
                variants: [
                    {
                        src: ["./src/assets/fonts/EudoxusSans-Light.woff2"],
                        weight: 300,
                        style: "normal",
                    },
                    {
                        src: ["./src/assets/fonts/EudoxusSans-Bold.woff2"],
                        weight: 700,
                        style: "normal",
                    },
                ],
            },
        },
        {
            provider: fontProviders.local(),
            name: "DM Mono",
            cssVariable: "--font-dm-mono",
            fallbacks: ["monospace"],
            options: {
                variants: [
                    {
                        src: ["./src/assets/fonts/DMMono-Light.woff2"],
                        weight: 300,
                        style: "normal",
                    },
                    {
                        src: ["./src/assets/fonts/DMMono-Regular.woff2"],
                        weight: 400,
                        style: "normal",
                    },
                ],
            },
        },
    ],
});
