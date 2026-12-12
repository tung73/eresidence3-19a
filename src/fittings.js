import * as THREE from 'three';
import { mm } from './flat-spec.js';

/**
 * Developer Handover Built-in Fittings for eResidence Tower 3 — Flat 19A.
 * Strictly includes fixed handover provisions shown on the official sales brochure:
 *   - Enclosed Kitchen: L-shaped cabinets, quartz counter, 2-burner hob, range hood, sink & faucet
 *   - Bathroom: Glass shower cubicle, rain shower + mixer, ceramic WC, vanity cabinet + basin + mirror cabinet
 *   - Split-type indoor A/C wall units (Living, BR1, MBR)
 *   - Recessed ceiling downlights & warm indoor point lights (for Evening / Golden Hour realism)
 */

function addBox(parent, x0, x1, y0, y1, z0, z1, material, { cast = true, receive = true } = {}) {
  const w = x1 - x0;
  const h = y1 - y0;
  const d = z1 - z0;
  if (w <= 0.0005 || h <= 0.0005 || d <= 0.0005) return null;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set((x0 + x1) * 0.5, (y0 + y1) * 0.5, (z0 + z1) * 0.5);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

export function buildHandoverFittings(mats) {
  const group = new THREE.Group();
  group.name = 'Flat19A_HandoverFittings';
  const indoorLights = [];

  // =========================================================================
  // 1. ENCLOSED KITCHEN (exact L-shape from floor plan: 650mm left + 600mm bottom)
  // =========================================================================
  const kit = new THREE.Group();
  kit.name = 'KitchenFittings';

  const counterH = 0.85;
  const topThick = 0.036;
  const kickH = 0.095;

  // Left run lower cabinet (X = 305..950, Z = 2155..3825 — 650mm deep)
  addBox(kit, mm(305), mm(910), 0, kickH, mm(2155), mm(3825), mats.aluminumFrame);
  addBox(kit, mm(305), mm(945), kickH, counterH - topThick, mm(2155), mm(3825), mats.cabinetLower);
  // Drawer / door reveal lines
  for (const zLine of [2720, 3280]) {
    addBox(kit, mm(944), mm(950), kickH + 0.02, counterH - topThick - 0.02, mm(zLine) - 0.003, mm(zLine) + 0.003, mats.aluminumFrame, { cast: false });
  }
  // Left quartz countertop
  addBox(kit, mm(302), mm(955), counterH - topThick, counterH, mm(2152), mm(3825), mats.quartzCounter);

  // Bottom run lower cabinet under sink & window (X = 305..1695, Z = 3825..4420 — 600mm deep)
  addBox(kit, mm(305), mm(1695), 0, kickH, mm(3865), mm(4420), mats.aluminumFrame);
  addBox(kit, mm(305), mm(1695), kickH, counterH - topThick, mm(3830), mm(4420), mats.cabinetLower);
  // Bottom quartz countertop (split around undermount sink X = 960..1460)
  addBox(kit, mm(302), mm(960), counterH - topThick, counterH, mm(3820), mm(4422), mats.quartzCounter);
  addBox(kit, mm(1460), mm(1698), counterH - topThick, counterH, mm(3820), mm(4422), mats.quartzCounter);
  addBox(kit, mm(960), mm(1460), counterH - topThick, counterH, mm(3820), mm(3920), mats.quartzCounter);
  addBox(kit, mm(960), mm(1460), counterH - topThick, counterH, mm(4310), mm(4422), mats.quartzCounter);

  // Stainless steel undermount sink basin (X = 960..1460, Z = 3920..4310 — matches floor plan!)
  addBox(kit, mm(960), mm(1460), counterH - 0.21, counterH - 0.19, mm(3920), mm(4310), mats.brushedSteel);
  addBox(kit, mm(960), mm(976), counterH - 0.21, counterH - 0.005, mm(3920), mm(4310), mats.brushedSteel);
  addBox(kit, mm(1444), mm(1460), counterH - 0.21, counterH - 0.005, mm(3920), mm(4310), mats.brushedSteel);
  addBox(kit, mm(960), mm(1460), counterH - 0.21, counterH - 0.005, mm(3920), mm(3936), mats.brushedSteel);
  addBox(kit, mm(960), mm(1460), counterH - 0.21, counterH - 0.005, mm(4294), mm(4310), mats.brushedSteel);

  // Chrome gooseneck kitchen faucet (mounted at Z = 4360, X = 1210)
  const tapBase = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.06, 16), mats.chrome);
  tapBase.position.set(mm(1210), counterH + 0.03, mm(4360));
  kit.add(tapBase);
  const tapStem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 16), mats.chrome);
  tapStem.position.set(mm(1210), counterH + 0.15, mm(4360));
  kit.add(tapStem);
  const tapSpout = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.011, 12, 20, Math.PI), mats.chrome);
  tapSpout.rotation.y = Math.PI / 2;
  tapSpout.position.set(mm(1210), counterH + 0.27, mm(4265));
  kit.add(tapSpout);

  // Built-in 2-burner hob along left counter (X = 390..870, Z = 2780..3500 — matches floor plan!)
  addBox(kit, mm(390), mm(870), counterH, counterH + 0.014, mm(2780), mm(3500), mats.darkGlassHob);
  for (const bz of [2970, 3310]) {
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.018, 24), mats.louverMetal);
    burner.position.set(mm(630), counterH + 0.022, mm(bz));
    kit.add(burner);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.008, 8, 24), mats.aluminumFrame);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(mm(630), counterH + 0.032, mm(bz));
    kit.add(ring);
  }

  // Upper wall cabinets along left wall (X = 305..670, Y = 1.52..2.43, Z = 2155..3825)
  addBox(kit, mm(305), mm(670), 1.52, 2.43, mm(2155), mm(2740), mats.cabinetUpper);
  addBox(kit, mm(305), mm(670), 1.66, 2.43, mm(2745), mm(3535), mats.cabinetUpper); // above range hood
  addBox(kit, mm(305), mm(670), 1.52, 2.43, mm(3540), mm(4415), mats.cabinetUpper);
  // Stainless steel integrated range hood directly above hob
  addBox(kit, mm(305), mm(760), 1.56, 1.66, mm(2750), mm(3530), mats.brushedSteel);
  // Warm under-cabinet LED task light strip
  addBox(kit, mm(340), mm(370), 1.505, 1.52, mm(2200), mm(3780), mats.emissiveWarm, { cast: false });

  group.add(kit);

  // =========================================================================
  // 2. BATHROOM (exact layout: left shower, middle WC, right vanity & mirror)
  // =========================================================================
  const bath = new THREE.Group();
  bath.name = 'BathroomFittings';

  // Walk-in Shower Enclosure (X = 1955..2960, Z = 2880..4420)
  // Low stone shower curb along X = 2960
  addBox(bath, mm(2940), mm(3000), 0, 0.065, mm(2880), mm(4420), mats.quartzCounter);
  // Tempered glass shower partition + sliding door panel (height 2.05m)
  addBox(bath, mm(2962), mm(2978), 0.065, 2.05, mm(2885), mm(3640), mats.glassShower, { cast: false });
  addBox(bath, mm(2980), mm(2996), 0.065, 2.05, mm(3590), mm(4415), mats.glassShower, { cast: false });
  // Chrome top track bar & shower door handle
  addBox(bath, mm(2955), mm(3005), 2.05, 2.085, mm(2880), mm(4420), mats.chrome);
  addBox(bath, mm(2948), mm(3015), 0.96, 1.18, mm(3640), mm(3658), mats.chrome);
  // Floor linear drain grate
  addBox(bath, mm(2040), mm(2120), 0.002, 0.006, mm(3300), mm(3980), mats.brushedSteel, { cast: false });

  // Chrome Rain Shower Column & Mixer (mounted on bottom wall Z = 4420, X = 2460 — matches floor plan!)
  const showerPole = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 1.25, 16), mats.chrome);
  showerPole.position.set(mm(2460), 1.56, mm(4360));
  bath.add(showerPole);
  const showerArm = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.34, 16), mats.chrome);
  showerArm.rotation.x = Math.PI / 2;
  showerArm.position.set(mm(2460), 2.16, mm(4200));
  bath.add(showerArm);
  const rainHead = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.016, 28), mats.chrome);
  rainHead.position.set(mm(2460), 2.13, mm(4040));
  bath.add(rainHead);
  addBox(bath, mm(2360), mm(2560), 1.02, 1.08, mm(4355), mm(4420), mats.chrome);

  // Modern Ceramic WC Toilet (X = 3160..3540, against bottom wall Z = 4420)
  const wcX = mm(3350);
  // Cistern tank
  addBox(bath, wcX - 0.185, wcX + 0.185, 0.38, 0.80, mm(4220), mm(4410), mats.ceramicWhite);
  // Chrome dual-flush button on top
  const flushBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.01, 16), mats.chrome);
  flushBtn.position.set(wcX, 0.805, mm(4315));
  bath.add(flushBtn);
  // Pedestal & bowl
  const wcPed = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.125, 0.37, 24), mats.ceramicWhite);
  wcPed.position.set(wcX, 0.185, mm(4080));
  wcPed.castShadow = true;
  bath.add(wcPed);
  const wcBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.145, 0.12, 24), mats.ceramicWhite);
  wcBowl.scale.set(1.0, 1.0, 1.32);
  wcBowl.position.set(wcX, 0.36, mm(4020));
  wcBowl.castShadow = true;
  bath.add(wcBowl);
  // Closed soft-close lid
  const wcLid = new THREE.Mesh(new THREE.CylinderGeometry(0.182, 0.182, 0.024, 24), mats.ceramicWhite);
  wcLid.scale.set(1.0, 1.0, 1.30);
  wcLid.position.set(wcX, 0.432, mm(4020));
  bath.add(wcLid);

  // Vanity Cabinet, Quartz Top, Ceramic Basin & Illuminated Mirror Cabinet (X = 3620..4095, Z = 3870..4420)
  addBox(bath, mm(3620), mm(4095), 0.22, 0.80, mm(3880), mm(4420), mats.vanityWood);
  addBox(bath, mm(3610), mm(4098), 0.80, 0.835, mm(3870), mm(4422), mats.quartzCounter);
  // Countertop/semi-recessed oval ceramic basin
  const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.11, 28), mats.ceramicWhite);
  basinOuter.scale.set(1.12, 1.0, 0.88);
  basinOuter.position.set(mm(3855), 0.88, mm(4120));
  basinOuter.castShadow = true;
  bath.add(basinOuter);
  // Chrome basin mixer tap
  const bTap = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 16), mats.chrome);
  bTap.position.set(mm(3855), 0.90, mm(4310));
  bath.add(bTap);
  addBox(bath, mm(3843), mm(3867), 0.945, 0.965, mm(4210), mm(4315), mats.chrome);
  // Illuminated Mirror Cabinet mounted on right wall above basin (X = 3960..4098, Z = 3840..4410)
  addBox(bath, mm(3965), mm(4098), 1.15, 1.98, mm(3850), mm(4410), mats.vanityWood);
  addBox(bath, mm(3960), mm(3965), 1.16, 1.97, mm(3855), mm(4405), mats.mirror, { cast: false });
  addBox(bath, mm(3960), mm(4060), 1.135, 1.15, mm(3870), mm(4390), mats.emissiveWarm, { cast: false });

  group.add(bath);

  // =========================================================================
  // 3. SPLIT-TYPE INDOOR A/C UNITS (Standard HK handover placement)
  // =========================================================================
  function addACIndoorUnit(x, y, z, rotY) {
    const u = new THREE.Group();
    addBox(u, -0.42, 0.42, -0.14, 0.14, 0, 0.21, mats.ceramicWhite);
    addBox(u, -0.38, 0.38, -0.12, -0.075, 0.195, 0.215, mats.aluminumFrame, { cast: false });
    u.position.set(x, y, z);
    u.rotation.y = rotY;
    group.add(u);
  }
  // Living room A/C above top wall near balcony
  addACIndoorUnit(mm(6520), 2.48, mm(205), 0);
  // BR1 A/C on top wall near window
  addACIndoorUnit(mm(6550), 2.48, mm(2880), 0);
  // MBR A/C on top wall (BR1-MBR partition)
  addACIndoorUnit(mm(5850), 2.48, mm(5055), 0);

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
