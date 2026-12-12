# Asset register

The opening image in public/garden.jpg is a Playwright capture of the evening exterior. The original concept in public/cover.png is retained for comparison. The interactive viewer uses a geometric house and plants, with a panoramic sky and distant horizon. The reference photos were used for art direction only. The ambient chord uses the Web Audio API.

## Local production

* art/studio.py generates art/Alder.blend and public/atelier.glb. The seven Blender source meshes are sofa, armchair, bed, chair, fold, fern and tree. Blender coordinates export to glTF Y-up. The renderer fits bounds to the dimensions on each item and substitutes shared materials by slot. Only the draped bed and pleated curtains ship in the runtime GLB. The other five starter meshes are retained in the source library. Seating uses the glTF library below.
* src/plan.ts, architecture.ts, furniture.ts and models.ts define all other geometry, including openings, trim, rails, built-ins, appliances, plumbing, pendants, artwork and paving. src/roof.ts produces both the live roof and the Blender roof schedule. src/accents.ts creates the branches, blooms and layered landscape prints. Veined basalt and rug loops use procedural shader detail. Each record in items has identity, dimensions, position, yaw, material, floor, edit permissions, functional action and collision flags. IDs are name plus deterministic occurrence index. Duplicates receive UUIDs.
* Lucide interface icons are from lucide-react, with ISC and MIT notices in the installed package LICENSE file. Typography uses system fonts.

## Poly Haven

[CC0 asset license](https://polyhaven.com/license). The Poly Haven API supplies original asset URLs and MD5 checksums. The project stores the files locally. Texture colour maps are sRGB. OpenGL normals and packed ambient occlusion, roughness and metalness maps use linear data. Dielectric and conductor finishes use separate metalness values. The current viewer uses 1K maps with selected 2K base colours.

| Source | Use |
| --- | --- |
| [sofa_03](https://polyhaven.com/a/sofa_03) | Como sofa, remapped fabric and retained fringe |
| [modern_arm_chair_01](https://polyhaven.com/a/modern_arm_chair_01) | Wood frame and seating, with leather option |
| [dining_chair_02](https://polyhaven.com/a/dining_chair_02) | Tufted dining and writing chairs |
| [potted_plant_02](https://polyhaven.com/a/potted_plant_02) | Glazed pots and indoor foliage |
| [shrub_02](https://polyhaven.com/a/shrub_02) | Mixed underplanting |
| [tree_small_02](https://polyhaven.com/a/tree_small_02) | Simplified tree branches, trunk and resampled crown |
| [residential_garden](https://polyhaven.com/a/residential_garden) | 2K HDR light, environment reflections and horizon |
| [kloofendal_48d_partly_cloudy_puresky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | 1K cloud layer, retained from original library |
| [herringbone_parquet](https://polyhaven.com/a/herringbone_parquet) | Floors and treads |
| [oak_veneer_01](https://polyhaven.com/a/oak_veneer_01) | Doors, casework and trim |
| [oak_veneer_03](https://polyhaven.com/a/oak_veneer_03) | Dining table, walnut tint |
| [brown_leather](https://polyhaven.com/a/brown_leather) | Accent seat and editable finish |
| [rough_linen](https://polyhaven.com/a/rough_linen) | Cloth, bedding, curtains and rug weave |
| [marble_01](https://polyhaven.com/a/marble_01) | Stone tile and vanity cladding |
| [white_plaster_02](https://polyhaven.com/a/white_plaster_02) | Low-contrast wall finish |
| [grass_ground](https://polyhaven.com/a/grass_ground) | Lawn |
| [concrete_pavers](https://polyhaven.com/a/concrete_pavers) | Driveway, approach and entry steps |
| [white_sandstone_bricks_03](https://polyhaven.com/a/white_sandstone_bricks_03) | Gable, wall and planter masonry |

The older top-level maps and forest panorama remain available for the baseline. Their Poly Haven identifiers are wood_table_001, wood_floor_deck, beige_wall_001, fabric_pattern_07, aerial_grass_rock, forest_slope and stone_wall.

## Rebuilding the library

Normal use requires no network downloads. For an empty library, run scripts/library.ps1 in PowerShell 7, then `node scripts/tree.mjs`. The latter uses the meshoptimizer package in the lockfile. Keep garden.gltf, garden.bin and textures under public/library/tree_small_02. Move the original tree_small_02.bin and tree_small_02.gltf together into the ignored art/cache folder after conversion. The conversion script also reads that cache. The downloader skips the original tree when garden.bin is present. The Kloofendal sky is part of the original project.

`node scripts/irradiance.ts` regenerates public/daylight.bin from fixed walls, slabs and casework. The 200 × 84 × 180 one-channel field uses 10 cm voxels. Rebuild after changing the fixed architecture.
