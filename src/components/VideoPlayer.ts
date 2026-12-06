// Public API of <video-player>; the implementation is in VideoPlayer.astro.
import type { Mp4Sizes } from '@/lib/bunny';

export interface VideoOptions {
    videos: Mp4Sizes;
    title: string;
    poster: string;
    from: HTMLElement; // morphs from and back into it; gets focus on close
}

export interface VideoPlayerElement extends HTMLElement {
    // Call from a click handler, without awaiting first, so sound is allowed.
    open(options: VideoOptions): Promise<void>;
}
