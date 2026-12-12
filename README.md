# Alder House

An original two-storey architectural walkthrough. Use Node 26 and npm 11. Run `npm ci --ignore-scripts` on a clean checkout, then `npm run dev`. Production uses `npm run build` and `npm run preview -- --host 127.0.0.1 --port 4173`. Use a WebGL2 browser. The cover is an evening capture from the viewer. Select Explore Exterior to walk around the property.

## Controls

* WASD or arrow keys move. Hold left Shift to run. Drag to look or use F for mouse lock, Esc to release. E activates the object under the centre reticle. Click to inspect and use its actions. R resets to the current destination.
* Use Rooms to visit a destination or start the timed tour. Enter House opens the front door and places you in the foyer. For manual entry, start at Front steps, point at the door, press E if closed and walk forward. The stair starts immediately left inside the door. Walk north up the middle. Upper landing opens to the right.
* Edit enables horizontal dragging, snapping, step movement, rotation, scale, finish changes, duplication, replacement of seating and deletion for movable pieces. Structure unlocks finishes for fixed surfaces. Orbit and Plan support drag and scroll. Select the interior level from Rooms in Plan. Open the sun menu to change the light. Use High, Balanced or Performance in Settings. Scroll to adjust the walkthrough lens and press R to reset.
* Local browser storage automatically persists the current configuration on this origin. Save creates a separate checkpoint, recalled with Settings → Open saved house. Restore original is undoable during this session. Ctrl+Z and Ctrl+Shift+Z or the toolbar step through 40 changes. A new origin or browser profile has its own data.

## Reproduction

Regenerate plans with `npm run plans`. Generate the library in PowerShell from this directory with `& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' --background --factory-startup --python-exit-code 1 --python art/studio.py`. No standalone Python or Blender MCP required.

Run `node scripts/routes.ts` for collision and route checks. With Chrome installed and the preview at port 4173, run `node scripts/acceptance.mjs` then `node scripts/visual.mjs after`. The latter accepts optional destination indices 0…19. See [status](DEVELOPMENT_STATUS.md), [plan](docs/PLAN.md), [assets](docs/ASSETS.md), [visual audit](VISUAL_QUALITY_AUDIT.md) and [captures](docs/after/).

The structural reference uses art/shell.json exported by `npm run plans`. Run the same Blender command with `art/shell.py` to regenerate art/Structure.blend. It contains the static structural blocks and the gables generated from art/roof.json. Rebuild the daylight field with `node scripts/irradiance.ts` after changes to the fixed plan. Openings, articulated parts, furnishings, plants and lights are assembled in the viewer. Use the same browser host and port between visits for persistence.
