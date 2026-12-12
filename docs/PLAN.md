# Alder House · Bengaluru
Original concept, no survey or source drawings. Design assumptions only. Metres, Y up, north = −Z. Centreline footprint 16 × 12 m at x ±8 and z ±6. Finished levels 0 and 3.24 m with 3 m clear and 240 mm decks. 192 m² gross per level before stair void. External walls 200 mm, partitions 140 mm. Ground west guest room x −8…−2 z 0.5…6, en suite west of −5 between −2.4 and 0.5, laundry north of it. Open kitchen northwest, dining northeast, living southeast. Central entrance x 0.9, stair x −1.8…−0.4 from z 4 to −1.4 (18 × 180 mm rises, 300 mm going). Upper front bedrooms flank central hall at x ±2, back bedroom west of −2 and north of −1.9, two baths between x −2 and 4 north of −3, family lounge east. South balcony and north terrace.
## Sequence
1. Generate dimensioned SVG plans and segmented walls from one opening schedule. Add slabs, trim, exterior, stair and guards.
2. Author reusable assets with Blender Python, export metre GLB. Use PBR maps, HDR, local fixtures and sunlight. Separate concept cover.
3. React 19, Fiber 9 WebGL2, Drei, TypeScript. Use Zustand records with stable IDs, derive raycasting, cutaways, collisions, inspector and history from live transforms. Kinematic navigation with analytical stair heights. Store revisions locally.
4. Type check and build. Check paths and controls with Playwright, review room captures and record findings.
