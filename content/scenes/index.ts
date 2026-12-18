// Every scene the site can show (see lib/scenes.ts for the shape).
//
// studio.json holds the scenes marked free in the Content Studio. It's
// refreshed by scripts/fetch-scenes.mjs before every build and committed as a
// fallback for builds that can't reach the Studio. Until it has been fetched
// once, the site shows the hand-written takoyaki-booth fixture instead.

import takoyakiBooth from "./takoyaki-booth.json";
import studio from "./studio.json";

const exported = studio as { generatedAt: string | null; scenes: unknown[] };

export const SCENE_FILES: unknown[] = exported.generatedAt ? exported.scenes : [takoyakiBooth];
