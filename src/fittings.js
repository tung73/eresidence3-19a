import * as THREE from 'three';
import { mm } from './flat-spec.js';
import { MeshBatcher } from './mesh-utils.js';

/**
 * Developer Handover Built-in Fittings for eResidence Tower 3 — Flat 19A.
 * Batched via MeshBatcher for ~85% fewer draw calls, and wall-hung fixtures
 * (kitchen upper cabinets, bathroom mirror cabinet, split A/C units) bind to
 * their host walls so they hide cleanly during Smart Wall Cutaway!
 */

export function buildHandoverFittings(mats, attachToWall = () => {}) {
  const group = new THREE.Group();
  group.name = 'Flat19A_HandoverFittings';
  const indoorLights = [];

  // =========================================================================
  // 1. OPEN KITCHEN — eResidence 18/F Flat A Show-Flat Handover Layout
  //    - Developer fridge niche (Z = 2155..2780): Philco fridge REMOVED & left empty
  //      below the retained glossy white overhead cabinet & vertical dividing gable
  //    - Middle run (Z = 2782..3825): front-load washer-dryer under 2-burner hob,
  //      narrow taupe-grey pull-out cabinet, dark glass splashback, telescopic hood
  //    - Far run (Z = 3825..4420): taupe-grey lower cabinets, undermount sink &
  //      gooseneck mixer under 2-tier exhaust window, built-in black microwave above
  // =========================================================================
  const kitLower = new MeshBatcher();
  const kitUpperGroup = new THREE.Group();
  kitUpperGroup.name = 'KitchenUpperCabinets';
  const kitUpper = new MeshBatcher();

  const counterH = 0.85;
  const topThick = 0.036;
  const kickH = 0.088;

  // --- A. EMPTIED DEVELOPER FRIDGE NICHE (X = 305..950, Z = 2155..2782) ---
  // Floor & walls inside Z = 2155..2760, Y = 0..1.72 m are intentionally EMPTY (old fridge removed).
  // Full-height glossy white dividing gable separating empty niche from countertop run (Z = 2760..2782)
  kitUpper.addBox(mm(305), mm(950), 0, 2.43, mm(2760), mm(2782), mats.cabinetUpper);
  // Glossy white overhead cabinet above the empty fridge niche (Y = 1.72..2.43 m, full 645 mm depth)
  kitUpper.addBox(mm(305), mm(942), 1.72, 2.43, mm(2155), mm(2760), mats.cabinetUpper);
  kitUpper.addBox(mm(938), mm(954), 1.722, 2.428, mm(2158), mm(2758), mats.cabinetUpper);

  // --- B. MIDDLE RUN: FRONT-LOAD WASHER-DRYER + NARROW PULL-OUT + 2-BURNER HOB (Z = 2782..3825) ---
  // Built-in Front-Loading Washer-Dryer tucked under countertop & hob (X = 325..925, Z = 2798..3405)
  const wx0 = mm(325), wx1 = mm(925);
  const wz0 = mm(2798), wz1 = mm(3405);
  const wzMid = (wz0 + wz1) * 0.5;
  kitLower.addFloorContactShadow(wx0, wx1 + 0.05, wz0, wz1, 0.0025, mats.contactShadow);
  // White washer chassis
  kitLower.addBox(wx0, wx1, 0.012, counterH - topThick - 0.004, wz0, wz1, mats.ceramicWhite);
  // Top control fascia panel + recessed detergent drawer + central program dial + dark LED bar
  kitLower.addBox(wx1 - 0.004, wx1 + 0.005, 0.695, 0.808, wz0 + 0.006, wz1 - 0.006, mats.ceramicWhite, { cast: false });
  kitLower.addBox(wx1, wx1 + 0.008, 0.705, 0.796, wz0 + 0.018, wz0 + 0.185, mats.mujiCreamLight, { cast: false });
  kitLower.addBox(wx1, wx1 + 0.009, 0.702, 0.708, wz0 + 0.016, wz1 - 0.016, mats.aluminumFrame, { cast: false });
  kitLower.addCyl(0.030, 0.032, 0.022, wx1 + 0.010, 0.752, wzMid, mats.chrome, { seg: 16, rotZ: Math.PI / 2, cast: false });
  kitLower.addBox(wx1, wx1 + 0.009, 0.730, 0.774, wzMid + 0.065, wz1 - 0.032, mats.darkGlassHob, { cast: false });
  // Circular front-load porthole door (white/chrome outer bezel + offset dark glass drum, zero z-fighting)
  kitLower.addCyl(0.215, 0.215, 0.020, wx1 + 0.006, 0.395, wzMid, mats.ceramicWhite, { seg: 28, rotZ: Math.PI / 2, cast: false });
  kitLower.addTorus(0.205, 0.014, wx1 + 0.017, 0.395, wzMid, mats.brushedSteel, { rSeg: 10, tSeg: 28, rotY: Math.PI / 2, cast: false });
  kitLower.addCyl(0.165, 0.160, 0.020, wx1 + 0.012, 0.395, wzMid, mats.darkGlassHob, { seg: 28, rotZ: Math.PI / 2, cast: false });
  kitLower.addBox(wx1 + 0.012, wx1 + 0.026, 0.365, 0.425, wzMid - 0.212, wzMid - 0.192, mats.chrome, { cast: false });

  // Narrow taupe-grey pull-out base cabinet between washer & corner (X = 305..945, Z = 3415..3825)
  kitLower.addBox(mm(305), mm(910), 0, kickH, mm(3415), mm(3825), mats.aluminumFrame);
  kitLower.addBox(mm(305), mm(945), kickH, counterH - topThick, mm(3415), mm(3825), mats.cabinetLower);
  kitLower.addBox(mm(944), mm(952), kickH + 0.015, counterH - topThick - 0.015, mm(3418), mm(3430), mats.aluminumFrame, { cast: false });
  kitLower.addBox(mm(944), mm(952), counterH - topThick - 0.028, counterH - topThick - 0.010, mm(3420), mm(3820), mats.aluminumFrame, { cast: false });

  // Left run warm taupe-grey speckled quartz countertop (starts after empty niche gable at Z = 2782)
  kitLower.addBox(mm(302), mm(958), counterH - topThick, counterH, mm(2782), mm(3825), mats.kitchenCounter, { tile: 0.7 });

  // --- C. BOTTOM RUN UNDER SINK & WINDOW (X = 305..1695, Z = 3825..4420 — 600mm deep) ---
  kitLower.addBox(mm(305), mm(1695), 0, kickH, mm(3865), mm(4420), mats.aluminumFrame);
  kitLower.addBox(mm(305), mm(1695), kickH, counterH - topThick, mm(3830), mm(4420), mats.cabinetLower);
  // Crisp vertical door reveal & top integrated aluminum rail along sink cabinet
  kitLower.addBox(mm(948), mm(954), kickH + 0.015, counterH - topThick - 0.010, mm(3826), mm(3834), mats.aluminumFrame, { cast: false });
  kitLower.addBox(mm(950), mm(1694), counterH - topThick - 0.026, counterH - topThick - 0.008, mm(3826), mm(3834), mats.aluminumFrame, { cast: false });

  kitLower.addBox(mm(302), mm(960), counterH - topThick, counterH, mm(3820), mm(4422), mats.kitchenCounter, { tile: 0.7 });
  kitLower.addBox(mm(1460), mm(1698), counterH - topThick, counterH, mm(3820), mm(4422), mats.kitchenCounter, { tile: 0.7 });
  kitLower.addBox(mm(960), mm(1460), counterH - topThick, counterH, mm(3820), mm(3920), mats.kitchenCounter, { tile: 0.7 });
  kitLower.addBox(mm(960), mm(1460), counterH - topThick, counterH, mm(4310), mm(4422), mats.kitchenCounter, { tile: 0.7 });

  // Stainless steel undermount sink basin + tall chrome gooseneck faucet
  kitLower.addBox(mm(960), mm(1460), counterH - 0.21, counterH - 0.19, mm(3920), mm(4310), mats.brushedSteel, { cast: false });
  kitLower.addBox(mm(960), mm(976), counterH - 0.21, counterH - 0.005, mm(3920), mm(4310), mats.brushedSteel, { cast: false });
  kitLower.addBox(mm(1444), mm(1460), counterH - 0.21, counterH - 0.005, mm(3920), mm(4310), mats.brushedSteel, { cast: false });
  kitLower.addBox(mm(960), mm(1460), counterH - 0.21, counterH - 0.005, mm(3920), mm(3936), mats.brushedSteel, { cast: false });
  kitLower.addBox(mm(960), mm(1460), counterH - 0.21, counterH - 0.005, mm(4294), mm(4310), mats.brushedSteel, { cast: false });

  kitLower.addCyl(0.022, 0.026, 0.06, mm(1210), counterH + 0.03, mm(4360), mats.chrome, { seg: 14, cast: false });
  kitLower.addCyl(0.012, 0.012, 0.24, mm(1210), counterH + 0.15, mm(4360), mats.chrome, { seg: 12, cast: false });
  kitLower.addTorus(0.095, 0.011, mm(1210), counterH + 0.27, mm(4265), mats.chrome, { rSeg: 10, tSeg: 16, arc: Math.PI, rotY: Math.PI / 2, cast: false });

  // Built-in 2-burner black-glass hob (above washer-dryer, Z = 2860..3580)
  kitLower.addBox(mm(390), mm(870), counterH, counterH + 0.014, mm(2860), mm(3580), mats.darkGlassHob, { cast: false });
  for (const bz of [3050, 3390]) {
    kitLower.addCyl(0.085, 0.095, 0.018, mm(630), counterH + 0.022, mm(bz), mats.louverMetal, { seg: 18, cast: false });
    kitLower.addTorus(0.105, 0.008, mm(630), counterH + 0.032, mm(bz), mats.aluminumFrame, { rSeg: 8, tSeg: 18, rotX: Math.PI / 2, cast: false });
  }
  kitLower.flush(group, 'KitchenLower');

  // --- D. UPPER WALL CABINETS, DARK SPLASHBACK, TELESCOPIC HOOD & BUILT-IN MICROWAVE ---
  // Dark charcoal tempered-glass backsplash behind hob + stainless utensil rail
  kitUpper.addBox(mm(303), mm(311), counterH, 1.54, mm(2782), mm(3825), mats.kitchenBacksplash, { cast: false });
  kitUpper.addCyl(0.007, 0.007, 0.88, mm(326), 1.38, mm(3260), mats.brushedSteel, { seg: 8, rotX: Math.PI / 2, cast: false });

  // Glossy white upper wall cabinets (above hood Z = 2782..3580; above microwave Z = 3585..4415)
  kitUpper.addBox(mm(305), mm(670), 1.64, 2.43, mm(2782), mm(3580), mats.cabinetUpper);
  kitUpper.addBox(mm(305), mm(670), 1.88, 2.43, mm(3585), mm(4415), mats.cabinetUpper);
  // Slim telescopic brushed-steel range hood + concealed under-cabinet warm LED strip
  kitUpper.addBox(mm(305), mm(745), 1.54, 1.64, mm(2786), mm(3576), mats.brushedSteel);
  kitUpper.addBox(mm(335), mm(365), 1.525, 1.54, mm(2820), mm(3560), mats.emissiveWarm, { cast: false });

  // Wall-hung Built-in Black-Glass Microwave / Combi Oven beside Kitchen Window (Z = 3600..4220, Y = 1.48..1.875)
  kitUpper.addBox(mm(305), mm(675), 1.48, 1.875, mm(3600), mm(4220), mats.aluminumFrame);
  kitUpper.addBox(mm(668), mm(684), 1.495, 1.860, mm(3614), mm(4100), mats.darkGlassHob, { cast: false });
  // Control touch panel on right side of microwave + slim brushed-steel pull handle
  kitUpper.addBox(mm(668), mm(682), 1.495, 1.860, mm(4106), mm(4206), mats.aluminumFrame, { cast: false });
  kitUpper.addBox(mm(682), mm(696), 1.545, 1.810, mm(4068), mm(4084), mats.brushedSteel, { cast: false });

  kitUpper.flush(kitUpperGroup, 'KitchenUpper');
  group.add(kitUpperGroup);
  attachToWall('W_KIT_LEFT', kitUpperGroup);

  // =========================================================================
  // 2. BATHROOM (batched fittings + wall-hung mirror & shower head attached to host walls)
  // =========================================================================
  const bathBatch = new MeshBatcher();
  // Walk-in Shower Enclosure
  bathBatch.addBox(mm(2940), mm(3000), 0, 0.065, mm(2880), mm(4420), mats.quartzCounter, { tile: 0.6 });
  bathBatch.addBox(mm(2962), mm(2978), 0.065, 2.05, mm(2885), mm(3640), mats.glassShower, { cast: false, receive: false });
  bathBatch.addBox(mm(2980), mm(2996), 0.065, 2.05, mm(3590), mm(4415), mats.glassShower, { cast: false, receive: false });
  bathBatch.addBox(mm(2955), mm(3005), 2.05, 2.085, mm(2880), mm(4420), mats.chrome, { cast: false });
  bathBatch.addBox(mm(2948), mm(3015), 0.96, 1.18, mm(3640), mm(3658), mats.chrome, { cast: false });
  bathBatch.addBox(mm(2040), mm(2120), 0.002, 0.006, mm(3300), mm(3980), mats.brushedSteel, { cast: false });

  // Modern Ceramic WC Toilet
  const wcX = mm(3350);
  bathBatch.addBox(wcX - 0.185, wcX + 0.185, 0.38, 0.80, mm(4220), mm(4410), mats.ceramicWhite);
  bathBatch.addCyl(0.025, 0.025, 0.01, wcX, 0.805, mm(4315), mats.chrome, { seg: 12, cast: false });
  bathBatch.addCyl(0.14, 0.125, 0.37, wcX, 0.185, mm(4080), mats.ceramicWhite, { seg: 20 });
  bathBatch.addCyl(0.18, 0.145, 0.12, wcX, 0.36, mm(4020), mats.ceramicWhite, { seg: 20, scaleZ: 1.32 });
  bathBatch.addCyl(0.182, 0.182, 0.024, wcX, 0.432, mm(4020), mats.ceramicWhite, { seg: 20, scaleZ: 1.30, cast: false });

  // Vanity Cabinet, Quartz Top & Ceramic Basin
  bathBatch.addBox(mm(3620), mm(4095), 0.22, 0.80, mm(3880), mm(4420), mats.vanityWood, { tile: 0.75, woodUV: true });
  bathBatch.addBox(mm(3610), mm(4098), 0.80, 0.835, mm(3870), mm(4422), mats.quartzCounter, { tile: 0.6 });
  bathBatch.addCyl(0.19, 0.15, 0.11, mm(3855), 0.88, mm(4120), mats.ceramicWhite, { seg: 22, scaleX: 1.12, scaleZ: 0.88 });
  bathBatch.addCyl(0.018, 0.022, 0.14, mm(3855), 0.90, mm(4310), mats.chrome, { seg: 12, cast: false });
  bathBatch.addBox(mm(3843), mm(3867), 0.945, 0.965, mm(4210), mm(4315), mats.chrome, { cast: false });
  // Grounding contact shadow under floating vanity & WC
  bathBatch.addFloorContactShadow(mm(3560), mm(4100), mm(3820), mm(4420), 0.0025, mats.contactShadow);
  bathBatch.addFloorContactShadow(wcX - 0.24, wcX + 0.24, mm(3800), mm(4420), 0.0025, mats.contactShadow);
  bathBatch.flush(group, 'BathroomBase');

  // Rain Shower Column (attached to W_BATH_BOTTOM so it hides if bottom wall cuts away!)
  const showerGroup = new THREE.Group();
  const showerB = new MeshBatcher();
  showerB.addCyl(0.013, 0.013, 1.25, mm(2460), 1.56, mm(4360), mats.chrome, { seg: 12, cast: false });
  showerB.addCyl(0.011, 0.011, 0.34, mm(2460), 2.16, mm(4200), mats.chrome, { seg: 12, rotX: Math.PI / 2, cast: false });
  showerB.addCyl(0.115, 0.115, 0.016, mm(2460), 2.13, mm(4040), mats.chrome, { seg: 22, cast: false });
  showerB.addBox(mm(2360), mm(2560), 1.02, 1.08, mm(4355), mm(4420), mats.chrome, { cast: false });
  showerB.flush(showerGroup, 'ShowerColumn');
  group.add(showerGroup);
  attachToWall('W_BATH_BOTTOM', showerGroup);

  // Illuminated Mirror Cabinet (attached to W_BATH_RIGHT!)
  const mirrorGroup = new THREE.Group();
  const mirB = new MeshBatcher();
  mirB.addBox(mm(3965), mm(4098), 1.15, 1.98, mm(3850), mm(4410), mats.vanityWood, { tile: 0.75, woodUV: true });
  mirB.addBox(mm(3960), mm(3965), 1.16, 1.97, mm(3855), mm(4405), mats.mirror, { cast: false });
  mirB.addBox(mm(3960), mm(4060), 1.135, 1.15, mm(3870), mm(4390), mats.emissiveWarm, { cast: false });
  mirB.flush(mirrorGroup, 'BathMirrorCab');
  group.add(mirrorGroup);
  attachToWall('W_BATH_RIGHT', mirrorGroup);

  // =========================================================================
  // 3. SPLIT-TYPE INDOOR A/C UNITS (attached to their host walls!)
  // =========================================================================
  function addACIndoorUnit(x, y, z, wallId) {
    const u = new THREE.Group();
    const b = new MeshBatcher();
    b.addBox(x - 0.42, x + 0.42, y - 0.14, y + 0.14, z, z + 0.21, mats.ceramicWhite);
    b.addBox(x - 0.38, x + 0.38, y - 0.12, y - 0.075, z + 0.195, z + 0.215, mats.aluminumFrame, { cast: false });
    b.flush(u, `AC_${wallId}`);
    group.add(u);
    attachToWall(wallId, u);
  }
  addACIndoorUnit(mm(6520), 2.48, mm(205), 'W_TOP_MAIN');
  addACIndoorUnit(mm(6550), 2.48, mm(2880), 'W_BR1_TOP');
  addACIndoorUnit(mm(5850), 2.48, mm(5055), 'W_BR1_BOTTOM');

  // =========================================================================
  // 4. ARCHITECTURAL WARM INDOOR LIGHTING (3 balanced zones for fast PBR)
  // =========================================================================
  const lightPoints = [
    { x: 4400, y: 2780, z: 1450, intensity: 3.4, dist: 9.0 }, // Living, Dining & Foyer
    { x: 3300, y: 1740, z: 2280, intensity: 2.2, dist: 4.5 }, // 3-Head Walnut & Glass Dining Pendant Warm Wash
    { x: 2450, y: 2350, z: 3650, intensity: 2.4, dist: 6.5 }, // Kitchen, Bathroom & Corridor
    { x: 5750, y: 2780, z: 5450, intensity: 3.0, dist: 8.5 }, // BR1 & Master Bedroom
  ];

  for (const lp of lightPoints) {
    const pt = new THREE.PointLight(0xffe8c4, lp.intensity * 0.2, lp.dist, 1.5);
    pt.position.set(mm(lp.x), mm(lp.y) - 0.2, mm(lp.z));
    pt.userData.baseIntensity = lp.intensity;
    group.add(pt);
    indoorLights.push(pt);
  }

  return { group, indoorLights };
}
