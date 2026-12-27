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
  // 1. ENCLOSED KITCHEN (lower base batch + wall-hung upper batch)
  // =========================================================================
  const kitLower = new MeshBatcher();
  const kitUpperGroup = new THREE.Group();
  kitUpperGroup.name = 'KitchenUpperCabinets';
  const kitUpper = new MeshBatcher();

  const counterH = 0.85;
  const topThick = 0.036;
  const kickH = 0.095;

  // Left run lower cabinet (X = 305..950, Z = 2155..3825 — 650mm deep)
  kitLower.addBox(mm(305), mm(910), 0, kickH, mm(2155), mm(3825), mats.aluminumFrame);
  kitLower.addBox(mm(305), mm(945), kickH, counterH - topThick, mm(2155), mm(3825), mats.cabinetLower);
  for (const zLine of [2720, 3280]) {
    kitLower.addBox(mm(944), mm(950), kickH + 0.02, counterH - topThick - 0.02, mm(zLine) - 0.003, mm(zLine) + 0.003, mats.aluminumFrame, { cast: false });
  }
  kitLower.addBox(mm(302), mm(955), counterH - topThick, counterH, mm(2152), mm(3825), mats.quartzCounter, { tile: 0.7 });

  // Bottom run lower cabinet under sink & window (X = 305..1695, Z = 3825..4420 — 600mm deep)
  kitLower.addBox(mm(305), mm(1695), 0, kickH, mm(3865), mm(4420), mats.aluminumFrame);
  kitLower.addBox(mm(305), mm(1695), kickH, counterH - topThick, mm(3830), mm(4420), mats.cabinetLower);
  kitLower.addBox(mm(302), mm(960), counterH - topThick, counterH, mm(3820), mm(4422), mats.quartzCounter, { tile: 0.7 });
  kitLower.addBox(mm(1460), mm(1698), counterH - topThick, counterH, mm(3820), mm(4422), mats.quartzCounter, { tile: 0.7 });
  kitLower.addBox(mm(960), mm(1460), counterH - topThick, counterH, mm(3820), mm(3920), mats.quartzCounter, { tile: 0.7 });
  kitLower.addBox(mm(960), mm(1460), counterH - topThick, counterH, mm(4310), mm(4422), mats.quartzCounter, { tile: 0.7 });

  // Stainless steel undermount sink basin + gooseneck faucet
  kitLower.addBox(mm(960), mm(1460), counterH - 0.21, counterH - 0.19, mm(3920), mm(4310), mats.brushedSteel, { cast: false });
  kitLower.addBox(mm(960), mm(976), counterH - 0.21, counterH - 0.005, mm(3920), mm(4310), mats.brushedSteel, { cast: false });
  kitLower.addBox(mm(1444), mm(1460), counterH - 0.21, counterH - 0.005, mm(3920), mm(4310), mats.brushedSteel, { cast: false });
  kitLower.addBox(mm(960), mm(1460), counterH - 0.21, counterH - 0.005, mm(3920), mm(3936), mats.brushedSteel, { cast: false });
  kitLower.addBox(mm(960), mm(1460), counterH - 0.21, counterH - 0.005, mm(4294), mm(4310), mats.brushedSteel, { cast: false });

  kitLower.addCyl(0.022, 0.026, 0.06, mm(1210), counterH + 0.03, mm(4360), mats.chrome, { seg: 14, cast: false });
  kitLower.addCyl(0.012, 0.012, 0.24, mm(1210), counterH + 0.15, mm(4360), mats.chrome, { seg: 12, cast: false });
  kitLower.addTorus(0.095, 0.011, mm(1210), counterH + 0.27, mm(4265), mats.chrome, { rSeg: 10, tSeg: 16, arc: Math.PI, rotY: Math.PI / 2, cast: false });

  // Built-in 2-burner hob
  kitLower.addBox(mm(390), mm(870), counterH, counterH + 0.014, mm(2780), mm(3500), mats.darkGlassHob, { cast: false });
  for (const bz of [2970, 3310]) {
    kitLower.addCyl(0.085, 0.095, 0.018, mm(630), counterH + 0.022, mm(bz), mats.louverMetal, { seg: 18, cast: false });
    kitLower.addTorus(0.105, 0.008, mm(630), counterH + 0.032, mm(bz), mats.aluminumFrame, { rSeg: 8, tSeg: 18, rotX: Math.PI / 2, cast: false });
  }
  kitLower.flush(group, 'KitchenLower');

  // Upper wall cabinets + range hood + LED strip (attached to W_KIT_LEFT so they hide when W_KIT_LEFT cuts away!)
  kitUpper.addBox(mm(305), mm(670), 1.52, 2.43, mm(2155), mm(2740), mats.cabinetUpper);
  kitUpper.addBox(mm(305), mm(670), 1.66, 2.43, mm(2745), mm(3535), mats.cabinetUpper);
  kitUpper.addBox(mm(305), mm(670), 1.52, 2.43, mm(3540), mm(4415), mats.cabinetUpper);
  kitUpper.addBox(mm(305), mm(760), 1.56, 1.66, mm(2750), mm(3530), mats.brushedSteel);
  kitUpper.addBox(mm(340), mm(370), 1.505, 1.52, mm(2200), mm(3780), mats.emissiveWarm, { cast: false });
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
  // 2b. OPEN-KITCHEN SLIDING PARTITION (replaces demolished W_KIT_RIGHT, z1350..2800)
  //     Two smoked-bronze glass leaves on a ceiling-hung track; parked open by default.
  // =========================================================================
  const slideGroup = new THREE.Group();
  slideGroup.name = 'KitchenSlidingPartition';
  {
    const tb = new MeshBatcher();
    tb.addBox(mm(1860), mm(1940), 2.39, 2.45, mm(1350), mm(2800), mats.bronzeFrame, { cast: false });
    tb.addBox(mm(1860), mm(1940), 0, 0.012, mm(1350), mm(2800), mats.bronzeFrame, { cast: false });
    tb.flush(slideGroup, 'SliderTrack');
    const mkLeaf = (name, xc, z0, z1) => {
      const g = new THREE.Group();
      g.name = name;
      const b = new MeshBatcher();
      const t = 0.014;
      const ft = 0.04;
      b.addBox(xc - t, xc + t, 0.012, 2.39, z0, z1, mats.bronzeGlass, { cast: false, receive: false });
      b.addBox(xc - 0.018, xc + 0.018, 0.012, 2.39, z0, z0 + ft, mats.bronzeFrame);
      b.addBox(xc - 0.018, xc + 0.018, 0.012, 2.39, z1 - ft, z1, mats.bronzeFrame);
      b.addBox(xc - 0.018, xc + 0.018, 0.012, 0.07, z0, z1, mats.bronzeFrame);
      b.addBox(xc - 0.018, xc + 0.018, 2.32, 2.39, z0, z1, mats.bronzeFrame);
      b.addBox(xc - 0.03, xc - 0.012, 0.95, 1.25, z1 - 0.1, z1 - 0.07, mats.brushedSteel, { cast: false });
      b.flush(g, name + '_mesh');
      return g;
    };
    const leafA = mkLeaf('SliderLeafA', 1.887, mm(1350), mm(2090));
    const leafB = mkLeaf('SliderLeafB', 1.913, mm(2060), mm(2800));
    leafA.userData.travel = 0.71; // metres toward the bath end when open
    leafA.position.z = leafA.userData.travel; // default: open
    slideGroup.add(leafA, leafB);
    slideGroup.userData.leafA = leafA;
  }
  group.add(slideGroup);
  attachToWall('W_KIT_RIGHT_N', slideGroup);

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
