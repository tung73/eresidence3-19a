/**
 * eResidence Tower 3 — Flat 19A (煥然懿居第三座 19樓A室)
 * Official URA Sales Brochure millimeter-accurate architectural specification.
 *
 * Coordinate system (meters, derived from mm / 1000):
 *   X: Left -> Right on floor plan (0.000 to 9.190 m) — +X faces SOUTH (living balcony & MBR window)
 *   Y: Floor -> Ceiling (0.000 = finished indoor floor level)
 *   Z: Top -> Bottom on floor plan (0.000 to 7.600 m) — +Z faces WEST (kitchen, bath, MBR side window)
 */

export const FLAT_INFO = {
  estate: 'eResidence Tower 3',
  estateZh: '煥然懿居第三座',
  unit: '19A',
  floor: 19,
  saleableAreaSqFt: 496,
  saleableAreaSqM: 46.1,
  layout: '2 Bedrooms · Open Kitchen (glass sliding partition) · 1 Bathroom · Combined Balcony & U.P.',
  orientation: 'South-facing Living Room & Bedrooms',
  ceilingHeightMm: 2850,
  slabThicknessMm: 220,
  centerOffset: { x: 4.35, z: 3.75 },
};

// All dimensions in millimeters (converted to meters by builder)
export const ROOMS = [
  {
    id: 'foyer',
    name: 'Entrance Foyer',
    nameZh: '玄關',
    floorType: 'oak',
    ceilingHeight: 2550,
    bounds: [{ x0: 200, x1: 1950, z0: 200, z1: 1250 }],
    labelPos: { x: 1050, z: 720 },
    dimensionsText: '1750 × 1050 mm',
    areaSqM: 1.84,
    camera: { pos: [0.8, 1.55, 0.72], target: [4.8, 1.35, 1.5] },
  },
  {
    id: 'living_dining',
    name: 'Living & Dining',
    nameZh: '客飯廳',
    floorType: 'oak',
    ceilingHeight: 2850,
    bounds: [{ x0: 1950, x1: 7250, z0: 200, z1: 2800 }],
    labelPos: { x: 4600, z: 1500 },
    dimensionsText: '5300 × 2600 mm',
    areaSqM: 13.78,
    camera: { pos: [2.35, 1.55, 1.45], target: [7.6, 1.28, 1.55] },
  },
  {
    id: 'balcony',
    name: 'Balcony & U.P.',
    nameZh: '露台及工作平台',
    floorType: 'balconyTile',
    floorY: -35,
    ceilingHeight: 2850,
    bounds: [{ x0: 7400, x1: 9120, z0: 730, z1: 2404 }],
    labelPos: { x: 8260, z: 1260 },
    dimensionsText: '1660 × 1674 mm (clear)',
    areaSqM: 2.86,
    camera: { pos: [8.8, 1.55, 1.55], target: [4.2, 1.35, 1.5] },
  },
  {
    id: 'kitchen',
    name: 'Open Kitchen',
    nameZh: '開放式廚房',
    floorType: 'kitchenTile',
    ceilingHeight: 2450,
    bounds: [
      { x0: 1050, x1: 1950, z0: 1350, z1: 2150 },
      { x0: 300, x1: 1950, z0: 2150, z1: 2800 },
      { x0: 300, x1: 1850, z0: 2800, z1: 3825 },
      { x0: 300, x1: 1700, z0: 3825, z1: 4425 },
    ],
    labelPos: { x: 1080, z: 3420 },
    dimensionsText: '1550 × 2275 mm + entry',
    areaSqM: 4.08,
    camera: { pos: [3.6, 1.52, 1.9], target: [0.9, 1.1, 2.9] },
  },
  {
    id: 'bathroom',
    name: 'Bathroom',
    nameZh: '浴室',
    floorType: 'bathTile',
    ceilingHeight: 2400,
    bounds: [{ x0: 1950, x1: 4100, z0: 2875, z1: 4425 }],
    labelPos: { x: 3050, z: 3650 },
    dimensionsText: '2150 × 1550 mm',
    areaSqM: 3.33,
    camera: { pos: [3.95, 1.52, 3.25], target: [2.35, 1.15, 4.0] },
  },
  {
    id: 'corridor',
    name: 'Corridor',
    nameZh: '走廊',
    floorType: 'oak',
    ceilingHeight: 2450,
    bounds: [{ x0: 4175, x1: 5075, z0: 2800, z1: 4215 }],
    labelPos: { x: 4625, z: 3500 },
    dimensionsText: '900 × 1415 mm',
    areaSqM: 1.27,
    camera: { pos: [4.62, 1.55, 2.3], target: [4.62, 1.3, 5.2] },
  },
  {
    id: 'br1',
    name: 'Bedroom 1',
    nameZh: '睡房 1',
    floorType: 'oak',
    ceilingHeight: 2850,
    bounds: [{ x0: 5150, x1: 7250, z0: 2875, z1: 4975 }],
    labelPos: { x: 6200, z: 3925 },
    dimensionsText: '2100 × 2100 mm',
    areaSqM: 4.41,
    camera: { pos: [5.4, 1.48, 3.25], target: [7.0, 1.15, 4.45] },
  },
  {
    id: 'mbr',
    name: 'Master Bedroom',
    nameZh: '主人睡房',
    floorType: 'oak',
    ceilingHeight: 2850,
    bounds: [
      { x0: 4175, x1: 5075, z0: 4290, z1: 5050 },
      { x0: 4175, x1: 6600, z0: 5050, z1: 7400 },
      { x0: 3575, x1: 4175, z0: 6100, z1: 7350 },
    ],
    labelPos: { x: 5380, z: 6220 },
    dimensionsText: '2425 × 2350 mm + 600×1250 wardrobe niche',
    areaSqM: 7.13,
    camera: { pos: [4.55, 1.48, 4.7], target: [6.05, 1.15, 6.75] },
  },
];

// Exterior slab footprints (used for clean underside structural floor slab)
export const SLAB_RECTS = [
  { x0: 100, x1: 7400, z0: 0, z1: 1250 },
  { x0: 0, x1: 7400, z0: 1250, z1: 4575 },
  { x0: 3925, x1: 7400, z0: 4575, z1: 5375 },
  { x0: 3925, x1: 6750, z0: 5375, z1: 6100 },
  { x0: 3425, x1: 6750, z0: 5950, z1: 7600 },
];

/**
 * Wall specifications (mm).
 * Every wall segment is axis-aligned, non-overlapping, and mathematically verified.
 * type: 'structural' | 'exterior' | 'partition' | 'column' | 'pd'
 * openings: array of { kind: 'door'|'window'|'sliding_door', along: 'x'|'z', start, end, sill, head, ... }
 */
export const WALLS = [
  // 1. Top party structural wall (DIN + LIV)
  { id: 'W_TOP_MAIN', x0: 100, x1: 7400, z0: 0, z1: 200, type: 'structural', cutawayGroup: 'back' },
  // 50mm neighbor-side structural thickening along DIN
  { id: 'W_TOP_THICK', x0: 100, x1: 5600, z0: -50, z1: 0, type: 'structural', cutawayGroup: 'back' },

  // 2. Main entrance left wall + front door
  {
    id: 'W_ENTRANCE',
    x0: 100, x1: 200, z0: 200, z1: 1250,
    type: 'exterior',
    cutawayGroup: 'left',
    openings: [
      {
        id: 'DOOR_MAIN',
        kind: 'door',
        doorStyle: 'entrance',
        along: 'z',
        start: 260, end: 1190,
        sill: 0, head: 2150,
        hingeAt: 'start', // top (Z=260)
        swingDir: 1,      // swings into foyer (+X)
        openAngle: 78,
      },
    ],
  },

  // 3. Pipe Duct (PD) enclosure at top-left below foyer
  { id: 'W_PD_SOLID', x0: 100, x1: 1050, z0: 1250, z1: 2150, type: 'pd', cutawayGroup: 'left' },

  // 4. Kitchen entrance wall & fire-rated door
  {
    id: 'W_KIT_ENTRY',
    x0: 1050, x1: 1850, z0: 1250, z1: 1350,
    type: 'partition',
    cutawayGroup: 'interior',
    openings: [
      {
        id: 'DOOR_KIT',
        kind: 'door',
        doorStyle: 'kitchen',
        along: 'x',
        start: 1090, end: 1810,
        sill: 0, head: 2100,
        hingeAt: 'end',   // hinged on right wall (X=1810)
        swingDir: 1,      // swings into kitchen (+Z)
        openAngle: 75,
      },
    ],
  },

  // 5. Kitchen left structural wall (300mm hatched)
  { id: 'W_KIT_LEFT', x0: 0, x1: 300, z0: 2050, z1: 4575, type: 'structural', cutawayGroup: 'left' },

  // 6. Kitchen right wall (between KIT and DIN/BATH)
  // OPEN KITCHEN amendment: partition between kitchen and living/dining demolished (z1350..2800).
  // Stub at the entry corner + bath-side wall (z2800..3825, shared with bathroom) are retained.
  { id: 'W_KIT_RIGHT_N', x0: 1850, x1: 1950, z0: 1250, z1: 1350, type: 'partition', cutawayGroup: 'interior' },
  { id: 'W_KIT_RIGHT', x0: 1850, x1: 1950, z0: 2800, z1: 3825, type: 'partition', cutawayGroup: 'interior' },
  // Structural column at bottom-right of Kitchen (250 x 600 mm)
  { id: 'C_KIT_BR', x0: 1700, x1: 1950, z0: 3825, z1: 4425, type: 'column', cutawayGroup: 'interior' },

  // 7. Kitchen bottom exterior wall + window above sink
  {
    id: 'W_KIT_BOTTOM',
    x0: 300, x1: 1950, z0: 4425, z1: 4575,
    type: 'exterior',
    cutawayGroup: 'front',
    openings: [
      {
        id: 'WIN_KIT',
        kind: 'window',
        windowStyle: 'casement',
        along: 'x',
        start: 680, end: 1480,
        sill: 1080, head: 2180,
        panes: 2,
      },
    ],
  },

  // 8. Wall between DIN and BATH
  { id: 'W_BATH_TOP', x0: 1950, x1: 4175, z0: 2800, z1: 2875, type: 'partition', cutawayGroup: 'interior' },

  // 9. Bathroom bottom exterior wall + frosted window
  {
    id: 'W_BATH_BOTTOM',
    x0: 1950, x1: 3925, z0: 4425, z1: 4575,
    type: 'exterior',
    cutawayGroup: 'front',
    openings: [
      {
        id: 'WIN_BATH',
        kind: 'window',
        windowStyle: 'frosted',
        along: 'x',
        start: 3000, end: 3650,
        sill: 1250, head: 2180,
        panes: 2,
      },
    ],
  },

  // 10. Wall between BATH and Corridor + Bath door
  {
    id: 'W_BATH_RIGHT',
    x0: 4100, x1: 4175, z0: 2875, z1: 4425,
    type: 'partition',
    cutawayGroup: 'interior',
    openings: [
      {
        id: 'DOOR_BATH',
        kind: 'door',
        doorStyle: 'interior',
        along: 'z',
        start: 2940, end: 3640,
        sill: 0, head: 2100,
        hingeAt: 'start', // hinged top (Z=2940)
        swingDir: -1,     // swings into bath (-X)
        openAngle: 72,
      },
    ],
  },

  // 11. Living room right exterior wall (South-facing) + Balcony sliding glass door
  {
    id: 'W_LIV_RIGHT',
    x0: 7250, x1: 7400, z0: 200, z1: 2800,
    type: 'exterior',
    cutawayGroup: 'right',
    openings: [
      {
        id: 'DOOR_BALCONY',
        kind: 'sliding_door',
        along: 'z',
        start: 730, end: 2404,
        sill: 25, head: 2420,
      },
    ],
  },

  // 12. Wall between LIV and BR1
  { id: 'W_BR1_TOP', x0: 5075, x1: 7250, z0: 2800, z1: 2875, type: 'partition', cutawayGroup: 'interior' },

  // 13. Wall between Corridor and BR1 + BR1 door
  {
    id: 'W_BR1_LEFT',
    x0: 5075, x1: 5150, z0: 2875, z1: 5050,
    type: 'partition',
    cutawayGroup: 'interior',
    openings: [
      {
        id: 'DOOR_BR1',
        kind: 'door',
        doorStyle: 'interior',
        along: 'z',
        start: 2940, end: 3700,
        sill: 0, head: 2100,
        hingeAt: 'start', // hinged top (Z=2940)
        swingDir: 1,      // swings into BR1 (+X)
        openAngle: 76,
      },
    ],
  },

  // 14. BR1 right exterior wall (South-facing) + large panoramic window
  {
    id: 'W_BR1_RIGHT',
    x0: 7250, x1: 7400, z0: 2800, z1: 5375,
    type: 'exterior',
    cutawayGroup: 'right',
    openings: [
      {
        id: 'WIN_BR1',
        kind: 'window',
        windowStyle: 'panoramic',
        along: 'z',
        start: 3180, end: 4880,
        sill: 550, head: 2350,
        panes: 3,
      },
    ],
  },

  // 15. Wall between BR1 and MBR + BR1 bottom-right structural column (650 x 400 mm)
  { id: 'W_BR1_BOTTOM', x0: 5150, x1: 6600, z0: 4975, z1: 5050, type: 'partition', cutawayGroup: 'interior' },
  { id: 'C_BR1_BR', x0: 6600, x1: 7250, z0: 4975, z1: 5375, type: 'column', cutawayGroup: 'right' },

  // 16. Corridor wall into MBR + MBR door (760mm clear)
  {
    id: 'W_MBR_DOOR',
    x0: 4175, x1: 5075, z0: 4215, z1: 4290,
    type: 'partition',
    cutawayGroup: 'interior',
    openings: [
      {
        id: 'DOOR_MBR',
        kind: 'door',
        doorStyle: 'interior',
        along: 'x',
        start: 4225, end: 4985,
        sill: 0, head: 2100,
        hingeAt: 'start', // hinged left (X=4225)
        swingDir: 1,      // swings into MBR (+Z)
        openAngle: 78,
      },
    ],
  },

  // 17. MBR upper-left structural concrete wall (250mm hatched)
  { id: 'W_MBR_LEFT_UPPER', x0: 3925, x1: 4175, z0: 4425, z1: 6100, type: 'structural', cutawayGroup: 'front' },

  // 18. MBR wardrobe alcove top exterior wall (150mm)
  { id: 'W_MBR_ALCOVE_TOP', x0: 3425, x1: 3925, z0: 5950, z1: 6100, type: 'exterior', cutawayGroup: 'front' },

  // 19. MBR wardrobe alcove left exterior wall (150mm)
  { id: 'W_MBR_ALCOVE_LEFT', x0: 3425, x1: 3575, z0: 6100, z1: 7600, type: 'exterior', cutawayGroup: 'front' },

  // 20. MBR bottom exterior structural wall (250mm at alcove, 200mm main + West window)
  { id: 'W_MBR_BOT_LEFT', x0: 3575, x1: 4175, z0: 7350, z1: 7600, type: 'structural', cutawayGroup: 'front' },
  {
    id: 'W_MBR_BOT_MAIN',
    x0: 4175, x1: 6750, z0: 7400, z1: 7600,
    type: 'structural',
    cutawayGroup: 'front',
    openings: [
      {
        id: 'WIN_MBR_WEST',
        kind: 'window',
        windowStyle: 'casement',
        along: 'x',
        start: 4250, end: 4875,
        sill: 900, head: 2300,
        panes: 1,
      },
    ],
  },

  // 21. MBR right exterior wall (South-facing) + large panoramic window
  {
    id: 'W_MBR_RIGHT',
    x0: 6600, x1: 6750, z0: 5375, z1: 7400,
    type: 'exterior',
    cutawayGroup: 'right',
    openings: [
      {
        id: 'WIN_MBR_SOUTH',
        kind: 'window',
        windowStyle: 'panoramic',
        along: 'z',
        start: 5520, end: 7260,
        sill: 550, head: 2350,
        panes: 3,
      },
    ],
  },

  // 22. 19/F Specific Exterior MAF Architectural Fin (bottom-right of MBR)
  { id: 'MAF_19F_MBR', x0: 6750, x1: 6930, z0: 7360, z1: 7560, type: 'exterior', cutawayGroup: 'right' },
];

// Balcony, Utility Platform & Twin A/C Platform geometry (mm)
export const BALCONY_SPEC = {
  x0: 7400,
  x1: 9190,
  balZ0: 730,
  balZ1: 2404,
  acTopZ0: 0,
  acTopZ1: 605,
  acBotZ0: 2529,
  acBotZ1: 3134,
  dividerThickness: 125,
  balustradeX: 9075,
  balustradeHeight: 1100,
  floorY: -35,
  louverStartX: 7810,
};

// Key architectural dimension callouts shown in 3D when Dimensions toggle is enabled
// Positioned cleanly along room perimeters so zero labels collide with room center badges
export const DIMENSION_LINES = [
  { label: '5300 mm', a: [1950, 140, 480], b: [7250, 140, 480] },
  { label: '1750 mm', a: [200, 140, 1080], b: [1950, 140, 1080] },
  { label: '2600 mm', a: [6920, 140, 200], b: [6920, 140, 2800] },
  { label: '1550 mm', a: [300, 140, 2420], b: [1850, 140, 2420] },
  { label: '2150 mm', a: [1950, 140, 3060], b: [4100, 140, 3060] },
  { label: '1550 mm', a: [2150, 140, 2875], b: [2150, 140, 4425] },
  { label: '2100 mm', a: [5150, 140, 3120], b: [7250, 140, 3120] },
  { label: '2100 mm', a: [7660, 140, 2875], b: [7660, 140, 4975] },
  { label: '2425 mm', a: [4175, 140, 7120], b: [6600, 140, 7120] },
  { label: '600 mm', a: [3575, 140, 6720], b: [4175, 140, 6720] },
  { label: '2350 mm', a: [7060, 140, 5050], b: [7060, 140, 7400] },
  { label: '1660 mm', a: [7400, 140, 2180], b: [9060, 140, 2180] },
];

export const mm = (v) => v / 1000;
