// File URLs: https://bunny.net/docs/stream/storage-structure
// MP4 fallback: https://bunny.net/docs/stream/mp4-downloads
// Variables are declared and checked in astro.config.mjs (env.schema).
import {
    BUNNY_HOST,
    BUNNY_LIBRARY_ID,
    BUNNY_STREAM_API_KEY,
} from "astro:env/server";

const REQUEST_TIMEOUT = 15_000; // ms

export const bunny = {
    mp4: (id: string, height: number) =>
        `https://${BUNNY_HOST}/${id}/play_${height}p.mp4`,
};

// [height, url], smallest first
export type Mp4Sizes = [number, string][];

const sizesCache = new Map<string, Promise<Mp4Sizes>>();
const posterCache = new Map<string, Promise<string>>();

// Build-time only: reads the private API key.
export function getMp4Sizes(id: string) {
    let sizes = sizesCache.get(id);
    if (!sizes) {
        sizes = fetchMp4Sizes(id);
        sizesCache.set(id, sizes);
        sizes.catch(() => sizesCache.delete(id));
    }
    return sizes;
}

// Build-time only: reads the private API key.
export function getPoster(id: string) {
    let poster = posterCache.get(id);
    if (!poster) {
        poster = fetchPoster(id);
        posterCache.set(id, poster);
        poster.catch(() => posterCache.delete(id));
    }
    return poster;
}

// A thumbnail set in Bunny gets a new file name, so it can't be hardcoded.
// Endpoint: https://bunny.net/docs/api-reference/stream/manage-videos/get-video
async function fetchPoster(id: string) {
    const response = await fetch(
        `https://video.bunnycdn.com/library/${BUNNY_LIBRARY_ID}/videos/${id}`,
        {
            headers: {
                AccessKey: BUNNY_STREAM_API_KEY,
                accept: "application/json",
            },
            signal: AbortSignal.timeout(REQUEST_TIMEOUT),
        },
    );
    if (!response.ok) {
        throw new Error(
            `Bunny video ${id}: request failed (${response.status}).`,
        );
    }

    const { thumbnailFileName } = await response.json();
    return `https://${BUNNY_HOST}/${id}/${thumbnailFileName}`;
}

// Endpoint: https://bunny.net/docs/api-reference/stream/manage-videos/video-resolutions-info
async function fetchMp4Sizes(id: string): Promise<Mp4Sizes> {
    const response = await fetch(
        `https://video.bunnycdn.com/library/${BUNNY_LIBRARY_ID}/videos/${id}/resolutions`,
        {
            headers: {
                AccessKey: BUNNY_STREAM_API_KEY,
                accept: "application/json",
            },
            signal: AbortSignal.timeout(REQUEST_TIMEOUT),
        },
    );
    if (!response.ok) {
        throw new Error(
            `Bunny video ${id}: request failed (${response.status}).`,
        );
    }

    const { data } = await response.json();
    const files: { resolution: string; path: string }[] =
        data.mp4Resolutions ?? [];
    if (files.length === 0) {
        throw new Error(
            `Bunny video ${id} has no MP4 files. Turn on MP4 fallback in the library and re-upload it.`,
        );
    }

    return files
        .map(({ resolution, path }): [number, string] => [
            parseInt(resolution),
            `https://${BUNNY_HOST}/${id}/${path}`,
        ])
        .sort((a, b) => a[0] - b[0]);
}
