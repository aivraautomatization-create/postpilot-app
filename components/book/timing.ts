// Shared scroll-progress windows so the HTML overlay and the 3D cover
// animation stay perfectly in lockstep — the cover hook must disappear
// exactly as fast as the cover itself swings open, not on its own timeline.
export const COVER_OPEN_RANGE: [number, number] = [0.08, 0.55];

// The first page leaf starts fanning here (BookModel.tsx). The cover hook
// fades out entirely by this point, so it's gone before any page turns —
// stitched to the cover, not left hovering over the opened pages.
export const PAGES_START = 0.28;
