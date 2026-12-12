# Alder House
Blender 5.3.1, Node 26, RTX 5050 8 GB. Started without a prior app or models. See docs/PLAN.md.

## 12 December 2026 · implementation handoff

Production build, routes and final Playwright acceptance run passed. The last browser run reported zero console errors or unhandled page errors. See docs/sheet.jpg for the gallery. Production preview runs at http://127.0.0.1:4173/ when started as described in README.md. No Blender MCP or standalone Python used.

### Implemented

* A–B. Shared measured wall schedule and two SVG plans, separated slabs, plinth, columns, roof, stairs, frames and glazed guards, driveway and garden. The assumption is 384 m² gross before stair opening, excluding balcony and terrace. The SVG is a schematic, with generic swing symbols. It is not a fabrication drawing.
* C–D. 1,069 unique scene records, of which 94 are movable and 185 have functional actions. Seven reusable Blender mesh assets. Structural reference exported into a separate 494-element Blender file. Both .blend files reopened in 5.3.1. GLB exports use material slots. In-browser textures, local analytic lights, sunlight with filtered shadows, HDR environment, procedural floor contact occlusion, material response, instanced repeated geometry and adaptive render resolution. See docs/ASSETS.md.
* E. Mouse lock or drag, WASD, running, E, reset, touch arrows, room destinations, timed guided viewpoints, orbit, cutaway, interior and exterior views. Movement uses analytical footprints and stair heights. Rapier tests edit overlap.
* F–G. Raycast selection, inspection, finish changes, horizontal drag and grid, alignment and wall snapping, scale, yaw, nudge, copy, remove, reset and seating replacement. Opening panels, hinged doors, drawer slides, sliding windows, curtains, lights, fans, taps and appliance effects. Current layout autosaves in localStorage. Separate manual checkpoint, restore and session undo/redo.

### Verification

* TypeScript and production Vite build passed. Vite warns about chunks over 500 kB. Rapier initialization and the Fiber clock emit upstream deprecation warnings. Browser used Intel UHD via ANGLE D3D11. Physical RTX, frame-time targets and mobile hardware are unverified.
* scripts/routes.ts checks placement conflicts, closed front door, walking inside, ascent and descent, and flood traversal of the actual walk function with doors open. All 20 destinations are reachable. No starting movable solid overlaps with solid fixtures under the placement test.
* scripts/capture.mjs visited all destinations and saved rendered views in docs/views. Checked the captures and corrected the entrance hinge, room viewpoints, planter overlap, wall and floor finishes, and shared door listings. The initial generated concept cover is intentionally separate from the real-time rendering.
* scripts/acceptance.mjs exercises keyboard entry, stairs, pointer selection, sofa drag, nudge and recolouring, undo/redo, save and reload, chair rotation, panel, drawer, sink, lights, window, fan, curtain and door, wall and floor change, night and checkpoint, orbit and plan, timed tour advance and phone viewport. Some assertions verify state transitions alongside sampled screenshots. They do not test every individual object or every animation frame.

### Limits and next work

The active scene is an interactive architectural visualization. The visual target of photographic equivalence to the concept cover remains unmet. No full baked indirect illumination, planar mirror reflection, dynamic fluid simulation or detailed equipment simulation. Environment reflections and local contact shading approximate those effects. Appliances have simple scene responses. The plant library, bathroom styling, bedding and some casework repeat. Cushions, fittings, trim subparts and some decor are selected as assemblies. Structural editing protects the layout and permits finishes only. The guided route uses timed viewpoint changes with local easing. It does not pathfind between stops.

Collision uses conservative footprints. Hinged doors use their target pose for blocking and cabinet animation has no sweep test. Free edits can obstruct routes, separate decor from surfaces or create invalid arrangements. Copy, delete, reset, snapping, pointer lock, temperature range, touch controls and every quality combination have not been exhaustively browser-tested. Browser checkpoints depend on storage and do not sync. Scene IDs are stable for this version. Migrate saved configurations before changing item order or schema.

Next concrete task: build per-room UV lightmaps and reflection probes in the shared shell, then profile GPU frame times and add distance LOD for vegetation. Expand playtests to include door sweeps, support constraints, edited-layout routing and the complete tour on a physical touch device. See README.md for reproduction.
