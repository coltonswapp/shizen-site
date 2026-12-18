// Every scene the site can show, one JSON file each (see lib/scenes.ts for the
// shape). Phase 3 replaces this hand-written fixture with files exported from
// the Content Studio at build time.

import takoyakiBooth from "./takoyaki-booth.json";

export const SCENE_FILES: unknown[] = [takoyakiBooth];
