# Asset register

All model assemblies in this project are original. The opening cover in public/cover.png is an AI-generated concept illustration for this project, not a render or a reference floor plan. The live walkthrough uses no photographic backplates of the house. The synthesized ambient chord uses the Web Audio API.

## Local production

* art/studio.py generates art/Alder.blend and public/atelier.glb. The seven named meshes are sofa, armchair, bed, chair, fold, fern and tree. Blender coordinates export to glTF Y-up. The renderer fits bounds to the dimensions on each item and substitutes shared materials by slot. Bed and sofa cushions are part of their furniture assemblies.
* src/plan.ts, architecture.ts, furniture.ts and models.ts define all other geometry, including openings, trim, rails, built-ins, appliances, plumbing, pendants, artwork and paving. No external model packs. Each record in items has identity, dimensions, position, yaw, material, floor, edit permissions, functional action and collision flags. IDs are name plus deterministic occurrence index. Duplicates receive UUIDs.
* Lucide interface icons are from lucide-react, with ISC and MIT notices in the installed package LICENSE file. Typography uses system fonts.

## Poly Haven

[CC0 asset license](https://polyhaven.com/license). Direct 1K maps from the Poly Haven file API, stored locally. Diffuse maps use sRGB. OpenGL normal maps use linear data. Names below match the filename prefixes.

| Asset | Use |
| --- | --- |
| [wood_table_001](https://polyhaven.com/a/wood_table_001) | Timber casework and doors, diffuse and normal |
| [wood_floor_deck](https://polyhaven.com/a/wood_floor_deck) | Planks and stairs, diffuse and normal |
| [beige_wall_001](https://polyhaven.com/a/beige_wall_001) | Plaster and stone, diffuse and normal |
| [marble_01](https://polyhaven.com/a/marble_01) | Wet rooms and worktops, diffuse and normal |
| [fabric_pattern_07](https://polyhaven.com/a/fabric_pattern_07) | Upholstery normal |
| [aerial_grass_rock](https://polyhaven.com/a/aerial_grass_rock) | Grounds, diffuse and normal |
| [forest_slope](https://polyhaven.com/a/forest_slope) | HDRI background and reflections |
| [kloofendal_48d_partly_cloudy_puresky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Alternate sky study, unused in the active scene |
| [stone_wall](https://polyhaven.com/a/stone_wall) | Front pier and exterior slabs, diffuse and normal |
