# Alder House
Blender 5.3.1, Node 26, RTX 5050 8 GB. Started without a prior app or models. See docs/PLAN.md.

## 12 December 2026 · graphics revision

The current production build runs locally at [Alder House](http://127.0.0.1:4173/). See the [comparison](docs/comparison.jpg), [revised gallery](docs/after.jpg), [visual audit](VISUAL_QUALITY_AUDIT.md) and [asset register](docs/ASSETS.md). The earlier handoff below describes the original implementation.

### Shipped in the workspace

* The original layout and editing system now render two standing-seam gables, brickwork, vertical siding, divided glass, planted borders, stair handrails and additional casing, plumbing, joinery and appliance details. The landing image is a capture from the interactive scene.
* Blender 5.3.1 regenerated both source files. The roof schedule feeds both Blender and Three.js. Alder.blend retains alternatives while atelier.glb exports only the bed and curtains, reducing it from 4.79 MB during development to 1.87 MB. The sandbox blocked a nonessential file-manager thumbnail write. The Blender saves and exports succeeded.
* Local Poly Haven seating, foliage, HDR and texture assets, baked daylight grid, view-space contact shadows, stepped graphics quality and distance-weighted fixtures. Environment, materials and models start loading in parallel. The 45.9 MB local library is still significant on a cold visit.
* 1,108 unique records, 94 movable and 185 with functional actions. A migration adds trim and maps selected former defaults when loading older saves. Custom colours, transforms and object IDs remain in the same configuration. Existing saves with an intentionally selected former default can inherit the new finish. Back up valuable saves before changing the schema.
* The eye stays at 1.59 m above the walking surface. Standard indoor lens is 58° vertical with separate bathroom and exterior framing. Wheel adjusts the lens, R resets it. Acceleration and braking are eased. Fixed tour shots replace automatic yaw.

### Validation

* Production TypeScript and Vite build passed with the existing large-chunk warning. The route flood test reached all 20 destinations, including the adjusted family lounge position. Closed entry, opening and passage, stair ascent and descent and initial movable-solid overlap checks passed.
* Chrome Playwright captured 29 baseline and 29 revised frames. Viewed the room sheets and detail shots. The cover matches the Garden Evening frame byte for byte. Verified the 37 external glTF file references, both GLB mesh names and the 3,024,000-byte light field.
* Final Chrome acceptance run passed with zero page or console errors recorded. Verified front door and walking, stair ascent, pointer picking and dragging the sofa, colour, undo, redo, saved position and colour after reload, chair rotation, panels, drawers, sink, lights, windows, curtains, fan, door, wall and floor, time change, checkpoint, orbit, plan, tour advance and phone-sized viewport. This samples actions by type. It does not exhaustively test every object.
* Chrome used Intel UHD via ANGLE D3D11. The final isolated session took 10.4 s from Explore Exterior through the ready check including the test settling delay. At 390 × 844 with settings open, 15-frame averages were 27 ms High, 25 ms Balanced and 16 ms Performance. Performance rendered 296 × 641. These short measurements cannot predict a sustained full-screen rate or RTX 5050 performance.

### Remaining work

The reference photos remain a higher standard. Local lamps do not cast independent shadows, mirrored surfaces use the environment, horizon parallax is limited and several room assemblies repeat. The daylight grid approximates indirect lighting with fixed openings. Small appliance controls and wet surfaces are simplified. Legacy configuration migration needs a broader test across older checkpoints.

Next task is to add a room-local reflection probe for the bathrooms and compare the same vanity views under daylight and evening lighting. Afterward profile full-screen frame times on the discrete GPU before increasing shadow and foliage budgets.

## Original implementation handoff · 2950924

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

Original follow-up was to build per-room UV lightmaps and reflection probes in the shared shell, then profile GPU frame times and add distance LOD for vegetation. Expand playtests to include door sweeps, support constraints, edited-layout routing and the complete tour on a physical touch device. See README.md for reproduction.
