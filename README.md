# Rill Relief Studio

![Original stone register artwork](site/art/cover.svg)

A fictional editorial relief-art portfolio with four original geometric studies and a functioning discrete-level classification instrument. Every grid is a synthetic 5×5 matrix of integer art levels 0–5, not a geographic, environmental, material-depth, construction or navigation measurement.

## Collection

| Plate | Opening threshold | Actual selected cells | Regions |
| --- | --- | --- | --- |
| Rill / split field | 3 | 13 / 25 | 2 |
| Midline / raised | 4 | 5 / 25 | 1 |
| Square enclosure | 4 | 16 / 25 | 1 |
| Five islands | 3 | 7 / 25 | 5 |

Explore [Home](site/index.html), [Catalogue](site/archive.html), [Cell bench](site/bench.html), [Studio](site/studio.html), [Method](site/method.html) and [Privacy](site/privacy.html). The [model](docs/MODEL.md), [art direction](docs/DESIGN.md), [accessibility](docs/ACCESSIBILITY.md), and [testing](docs/TESTING.md) contain the technical and design record. [Security](SECURITY.md), [Contributing](CONTRIBUTING.md) and [Support](SUPPORT.md) define project boundaries.

## Actual diagram

Choose one of four fixed 5×5 grids. Its levels are immutable integers from zero to five. The native threshold range selects levels 1,2,3,4,5. A selected tile has its original level at least the applied threshold. Each equal-area toy tile occupies an actual SVG rect, labeled by the level. Selected tiles have their level-specific olive fill and a heavier dark outline; below-threshold tiles use pale fill. The diagram prints selected count, fraction and connected-region count. A separate expandable text table lists all 25 levels and region identifiers.

```text
source grid and native threshold draft
                    ↓ Apply
        bounded immutable-grid state
                    ↓
   selected iff original level >= threshold
                    ↓
  four-edge traversal with no diagonal or wrap
              ↙                        ↘
   actual SVG tiles, labels      numeric receipts
   and region attributes          + text table
```

Connectivity includes only north/south/east/west shared edges, not diagonals. Region numbers are assigned in row-major discovery order; unselected cells have zero. A region is one connected selected set and is not an enclosed void, drainage area or physical surface. Every active cell contributes 4% of this artificial 25-cell total.

Opening Rill threshold3 gives 13 selected / 52% / two regions. Apply Drift threshold5: five selected / 20% / five isolated regions, exact indices 0,4,12,20,24. At Drift threshold1, 17 selected / 68% / five regions. Undo restores the prior applied source/threshold; Reset restores the opening preset and clears history (32 maximum). Draft changes never update the diagram until applied.

## Running and verification

Serve the site/ directory using ordinary static files with ES module MIME. Node24 `npm test` checks an independent transitive-closure oracle on all 20 curated settings and 30 additional synthetic edge cases (50 cases), each comparing all 625 ordered pairs for exact region partition plus count/fraction and region count. The browser fixture checks actual SVG rect styles, geometry, active indices and region labels, the native keyboard/touch/pointer transaction, text table and viewport overflow across 4 widths × 2 motion preferences. The in-memory candidate passed model tests; separate local filesystem browser execution was unavailable. Hosted and live verification is recorded below.

No runtime dependency, network request, external media, audio, user account, client, sale, physical relief object, geospatial survey, environmental or professional guidance. No license, package or separate release grant asserted.

## Verified publication evidence — 29 December 2026 UTC

- [Live gallery](https://brajesh31-dev.github.io/rill-relief-studio/) and [cell bench](https://brajesh31-dev.github.io/rill-relief-studio/bench.html). [Exact source checkpoint](https://github.com/brajesh31-dev/rill-relief-studio/commit/abe022fa4dbe3fd0a2939199c59cf0d12ff27452) contains 36 tracked files and six original SVG illustrations.
- [Pages verification and deployment](https://github.com/brajesh31-dev/rill-relief-studio/actions/runs/52483178611) passed model and hosted browser gates across four widths and two motion preferences. The 50-case transitive-closure model oracle validates 31,250 ordered relations; independently, the actual published model agreed with a separate union-find oracle for 5,140 grid/threshold combinations (four curated and 1,024 deterministic synthetic grids × five thresholds), covering count, fraction and partition. Local filesystem browser execution was not asserted.
- Direct public-browser interaction: default Rill threshold 3 yielded 13/25, 52%, 2 regions. Draft Five islands/End left it unchanged; Apply Drift threshold 5 yielded five active tiles at indices 0,4,12,20,24 and five separate region labels, 20%, actual level-specific SVG fill and stroke-width 2. Home/Apply gave 17/25, 68%, 5 regions. Undo restored Drift 5; Reset restored Rill 3, and the text table expanded to five rows of five levels. All four archive study images loaded; Square enclosure opened actual Basin 4, 16/25, 64%, a single labelled ring. The observed desktop did not horizontally overflow; no app-origin browser errors were observed.
- [CodeQL](https://github.com/brajesh31-dev/rill-relief-studio/actions/runs/52483178657) passed with actual 4/4 JavaScript and 2/2 Actions files scanned and results uploaded. GitHub's malware, Dependabot, code-scanning and secret-scanning lists showed zero open alerts; one main branch, zero open PRs/issues at inspection. Observed status is not a future security guarantee.
- Registry submission and a separate license/package/release grant are not asserted.
