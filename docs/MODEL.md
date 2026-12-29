# Discrete classification model

Four independent curated 5×5 grids store 25 integer levels each, zero through five. A tile is selected when its value is greater than or equal to threshold t. Threshold is normalized to the nearest fixed integer bounded to 1–5. Source is validated against immutable original grid keys. Selected fraction is active count / 25. All tiles have equal illustrative area; there is no interpolation, physical height scale, relief manufacturing or mapped terrain.

## Connectivity

Each tile i has row floor(i/5), col i mod 5. Adjacent selected tiles share an edge if Manhattan distance between row/column coordinates equals one. The actual implementation visits selected tiles in row-major order; on an unvisited selected tile it starts a stack traversal, marks all reachable selected tiles with the current integer region ID, and increments the region count only when starting such a traversal. The four explicit boundary conditions prevent row wrap. Diagonal contact does not connect cells. A selected perimeter surrounding a below-threshold interior remains one selected region.

The resulting arrays have 25 positions: original level, active boolean, region number (zero for unselected). Active count and fraction are independent of region count. Region identifiers are local to each applied grid and threshold; IDs are not persistent entity identifiers.

## Rendering and state

Every actual SVG cell uses row/column origin x=20+44·col and y=20+44·row, size40×40. Active rect fill is a palette lookup by immutable level, with 2-unit dark outline; inactive rect uses pale fill and 1-unit outline. Text labels retain level values. The adjacent text table includes original level and region ID or 'below'. Applied source/threshold, count, fraction and number of selected regions appear in receipts. Draft state is independent; Apply saves a changed complete state to bounded 32-entry history, Undo restores previous state, Reset returns to the opening preset. No persistence.

## Independent oracle

For each setting, construct a boolean 25×25 relation of self and direct shared-edge active adjacency. Floyd–Warshall transitive closure yields exact reachability without duplicating the runtime stack algorithm. For each active node, the first reachable index defines an independent region root. Compare every ordered pair's same-region membership (625 per setting), independent selected count, region root count and fraction. Test all four source grids at five thresholds plus all-zero, all-five, checkerboard, pure diagonal, row-wrap boundary and cross synthetic edge grids at five thresholds: 50 settings and 31,250 pair relations. The same files test invalid input, no-op/undo and history cap.

These are original fictional art matrices. No environmental observation, real height, physical object, elevation, field navigation, hydrological behavior, construction or engineering inference is represented.
