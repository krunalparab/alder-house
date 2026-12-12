# Alder House · visual audit

## Baseline · 2950924

Playwright captured the running production scene at 1280 × 800 with the interface hidden. [Contact sheet](docs/before.jpg) and [full captures](docs/before/) cover every named destination, five detail views and two additional light conditions for the garden and living area. The concept cover is excluded.

| Location | Visible problem and cause | Correction |
| --- | --- | --- |
| Garden, driveway, balconies | Giant blurred forest stretched behind identical trees. Garden plants have identical flat leaves. Thick opaque window tint and no clear joints. | Residential panorama, varied detailed planting, glass reflections, finer glazing bars, stone courses and soffits. |
| Foyer, landing, staircase | Walls have no spatial falloff, severe lens stretching and no contact at corners. Stair rails meet square posts without hardware. | Window-weighted ambient lighting, occlusion, architectural trim, fixings, human-height stabilized camera. |
| Living and family rooms | Rounded cube upholstery, blocky accent pillows, orange fabric and purple floors, repeat table and vase silhouette. | Authored seating, less chromatic wood, linen and leather, varied pottery, refined tables, environment reflection. |
| Bedrooms | Identical rigid cover slabs, inflated rounded pillow boxes and saturated geometric art. | Sculpt fabric and seams, layered fitted sheet and drape, textiles and a muted art palette. |
| Kitchen, dining, laundry | Floating-looking plates and cabinets, oversized pulls, appliance doors lack gasket and controls, identical seating. | Dimensioned hardware, chair library, accent objects, tap fittings, cabinet reveals, recessed surfaces. |
| Bathrooms | Uniform plaster, missing joints, crude WC and splash geometry, featureless shower. | Tile surfaces, shaped sanitaryware, glass hardware, drainage and controls. |
| Every interior | Six nearest lights switched abruptly with position. Strong uniform hemisphere and forest IBL flatten every face. Fake radial contact planes extend past furniture. Constant roughness. | Directional shadows, lighting field from actual apertures, local fixture falloff, PBR maps, contact occlusion, softer tonal rolloff. |
| Controls | One 69° vertical field, instant acceleration, position tween on arrival and continuous tour yaw. | Responsive lens, staged arrival views, eased movement, stable still shots. |

The existing React scene graph, transforms, actions, saved data and collision identities are the integration boundary. All visual review must use the live mesh view.

## Findings after the rebuild

Playwright captured [29 revised views](docs/after/) on High at 1280 × 800. View [four comparisons side by side](docs/comparison.jpg) or compare the [original sheet](docs/before.jpg) and [revised sheet](docs/after.jpg). These are browser frames from the interactive model. The capture script hides the controls. Camera corrections change framing, so use the comparisons to judge the visible details rather than pixel differences.

| View | Revised scene | Remaining visual issue |
| --- | --- | --- |
| [Exterior at dusk](docs/after/Garden%20Evening.jpg) and [driveway](docs/after/Driveway.jpg) | Two standing-seam gables, batten and brick infill, dark divided glazing, raised flowering beds, path lights and an offset lens. The original balcony, entry and driveway remain in place. | Silhouettes and planting repeat. The boundary and skyline have limited depth. Paving lacks rain reflections. |
| [Living room](docs/after/Living%20room.jpg) and [detail](docs/after/Living%20room%20detail.jpg) | Rolled upholstery and piping, cream woven rug, leather chair, stitched cushions, flower stems, stone plinth and warm brass. The camera now faces the sofa. | Seating detail is strongest at room distance. The rug has shader loops without geometric pile. Reflections on glass do not reproduce nearby moving furniture. |
| [Kitchen](docs/after/Kitchen.jpg), [dining](docs/after/Dining%20room.jpg) and [utility](docs/after/Utility.jpg) | Oak grain, slender pulls and rails, curved tap, dark veined slab, table pedestals, tufted seats and cutlery. | Cabinet interiors, appliance interfaces and the raised sink are simplified. |
| [Guest](docs/after/Guest%20bedroom.jpg), [primary](docs/after/Primary%20suite.jpg), [west](docs/after/West%20bedroom.jpg) and [north](docs/after/North%20bedroom.jpg) bedrooms | Continuous Blender cloth surfaces wrap around the mattress, with folded throw, layered pillows and bedside lighting. | Bed geometry repeats. Fabric simulation and parallax at close range are limited. |
| [Guest](docs/after/Guest%20bath.jpg), [east](docs/after/East%20bath.jpg) and [west](docs/after/West%20bath.jpg) baths | Turned ceramic forms, hardware, drain, hand shower, vanity tile, divided upper windows. | Chrome uses environment reflections. Mirrors cannot show an accurate reflected room. |
| [Foyer](docs/after/Foyer.jpg), [steps](docs/after/Front%20steps.jpg), [stair](docs/after/Staircase.jpg), [landing](docs/after/Landing.jpg) and [lounge](docs/after/Family%20lounge.jpg) | Corrected handrail height, end hardware, timber tread details and steadier camera. The lounge arrival clears the planter. | Stair sides are solid timber. The landing and small utility room remain sparsely furnished. |
| [Balcony](docs/after/Balcony.jpg) and [terrace](docs/after/Terrace.jpg) | Timber armchairs, foliage, divided glass and wide outdoor skyline. | Long views reveal the flat distant panorama, especially from the upper floor. |

### What changed during review

The first pass showed mottled grey walls, mosaic-like counter edges, oversized leaves and a nearby building filling the sky. The final pass reduces plaster contrast, shades continuous veins across dark worktops, masks leaf outlines and separates the sky from the lower horizon. A subsequent review caught a rail below its posts and upper bath cladding covering window openings. Both were corrected and recaptured.

The light field estimates bounced daylight from a fixed voxel grid. The viewer applies it to indirect light, adds direct sunlight and nearby fixtures, and uses depth samples to darken contacts. Glass and the edges of the frame have limited occlusion information. Local point lights have distance falloff but can bleed through walls. High uses a 4096 shadow map, a two-sample HDR target and 18 depth taps. Balanced targets 2048 and 10 taps and can reduce quality under load. Performance uses a 1024 shadow map, 0.76 pixel ratio and skips the screen pass. All modes use the same scene and selection model.

The result is a substantial visual revision. Photographic equivalence to the supplied references is still open, especially in close-ups, glazing, artificial lighting and the exterior landscape. The next visual comparison should use local reflection probes and per-room indirect light against this set of camera positions.
