import * as THREE from 'three';

export const PLINTH_TOP_Y = 0.28;

export type TorsoArmorKind =
  | 'linen_chiton'
  | 'slate_tunic'
  | 'leather_brigandine'
  | 'hide_strap'
  | 'crimson_sash_bare'
  | 'bronze_pec'
  | 'muscle_cuirass'
  | 'steel_cuirass'
  | 'crimson_plate'
  | 'obsidian_plate'
  | 'golden_cuirass'
  | 'bare_titan'
  | 'tartarus_ash'
  | 'nordic_harness'
  | 'kratos_partial_tattoo'
  | 'kratos_ash_tattoo';

export type PauldronKind =
  | 'none'
  | 'fur_pelt'
  | 'nordic_fur'
  | 'bronze'
  | 'twin_bronze'
  | 'iron'
  | 'spiked_iron'
  | 'obsidian_left'
  | 'royal_gold'
  | 'golden_fleece';

export type HeadGearKind =
  | 'youth_hair'
  | 'bare'
  | 'headband'
  | 'hood'
  | 'corinthian_low'
  | 'attic_light'
  | 'corinthian_plume'
  | 'transverse_plume'
  | 'silver_plume'
  | 'horned_iron_helm'
  | 'warlord_helm'
  | 'winged_helm'
  | 'laurel_crown'
  | 'royal_crown'
  | 'ares_crown'
  | 'nordic_kratos'
  | 'kratos_bald';

export type WeaponKind =
  | 'none'
  | 'staff'
  | 'wood_spear'
  | 'wood_club'
  | 'javelin'
  | 'kopis'
  | 'dagger'
  | 'dory_spear'
  | 'sarissa_pike'
  | 'xiphos'
  | 'war_axe'
  | 'greataxe'
  | 'titan_blade'
  | 'warhammer'
  | 'flaming_kopis'
  | 'olympus_blade'
  | 'draupnir_spear'
  | 'chaos_blade'
  | 'frost_axe';

export type ShieldKind =
  | 'none'
  | 'oak_buckler'
  | 'bronze_buckler'
  | 'pelta_crescent'
  | 'lambda_shield'
  | 'gilded_aspis'
  | 'lion_aspis'
  | 'tower_shield'
  | 'spiked_tower_shield'
  | 'guardian_shield';

export interface TierVisualSpec {
  level: number;
  heightScale: number;
  muscleBulk: number; // 0.78 (youth) -> 1.44 (Kratos)
  shoulderSpread: number;
  skinHex: number;
  scarLevel: number; // 0..3
  beardStage: 0 | 1 | 2 | 3 | 4; // 4 = thick Nordic beard
  hasKratosTattoo: boolean;
  tattooPartial: boolean;
  torsoArmor: TorsoArmorKind;
  pauldron: PauldronKind;
  headGear: HeadGearKind;
  cape: 'none' | 'sash' | 'short_crimson' | 'royal_crimson' | 'royal_purple' | 'tattered';
  wristGear:
    | 'none'
    | 'leather'
    | 'bronze_bracer'
    | 'golden_gauntlet'
    | 'iron_chains'
    | 'molten_chains';
  rightWeapon: WeaponKind;
  leftWeapon: WeaponKind;
  leftShield: ShieldKind;
  backWeapon: 'none' | 'blade_of_olympus' | 'leviathan_axe' | 'draupnir_spear';
  auraTier: 'none' | 'bronze' | 'ember' | 'frost' | 'molten';
  accentHex: number;
}

const TIER_VISUAL_TABLE: Omit<TierVisualSpec, 'level' | 'heightScale' | 'muscleBulk' | 'shoulderSpread'>[] = [
  // 1: Paidion
  {
    skinHex: 0xd09973,
    scarLevel: 0,
    beardStage: 0,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'linen_chiton',
    pauldron: 'none',
    headGear: 'youth_hair',
    cape: 'none',
    wristGear: 'none',
    rightWeapon: 'staff',
    leftWeapon: 'none',
    leftShield: 'none',
    backWeapon: 'none',
    auraTier: 'none',
    accentHex: 0xb47b2b,
  },
  // 2: Mikichizomenos
  {
    skinHex: 0xcc946d,
    scarLevel: 0,
    beardStage: 0,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'linen_chiton',
    pauldron: 'none',
    headGear: 'bare',
    cape: 'none',
    wristGear: 'leather',
    rightWeapon: 'wood_spear',
    leftWeapon: 'none',
    leftShield: 'none',
    backWeapon: 'none',
    auraTier: 'none',
    accentHex: 0xb47b2b,
  },
  // 3: Propais
  {
    skinHex: 0xc98f68,
    scarLevel: 0,
    beardStage: 0,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'crimson_sash_bare',
    pauldron: 'none',
    headGear: 'youth_hair',
    cape: 'sash',
    wristGear: 'none',
    rightWeapon: 'wood_club',
    leftWeapon: 'wood_club',
    leftShield: 'none',
    backWeapon: 'none',
    auraTier: 'none',
    accentHex: 0x9e2a2b,
  },
  // 4: Pais
  {
    skinHex: 0xc88d66,
    scarLevel: 0,
    beardStage: 0,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'leather_brigandine',
    pauldron: 'none',
    headGear: 'headband',
    cape: 'none',
    wristGear: 'leather',
    rightWeapon: 'wood_club',
    leftWeapon: 'none',
    leftShield: 'oak_buckler',
    backWeapon: 'none',
    auraTier: 'none',
    accentHex: 0xb47b2b,
  },
  // 5: Melleiren
  {
    skinHex: 0xc58961,
    scarLevel: 0,
    beardStage: 1,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'hide_strap',
    pauldron: 'none',
    headGear: 'headband',
    cape: 'none',
    wristGear: 'leather',
    rightWeapon: 'javelin',
    leftWeapon: 'none',
    leftShield: 'none',
    backWeapon: 'none',
    auraTier: 'none',
    accentHex: 0xb47b2b,
  },
  // 6: Eiren
  {
    skinHex: 0xc2865d,
    scarLevel: 1,
    beardStage: 1,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'hide_strap',
    pauldron: 'fur_pelt',
    headGear: 'bare',
    cape: 'short_crimson',
    wristGear: 'leather',
    rightWeapon: 'kopis',
    leftWeapon: 'none',
    leftShield: 'bronze_buckler',
    backWeapon: 'none',
    auraTier: 'none',
    accentHex: 0x9e2a2b,
  },
  // 7: Bouagos
  {
    skinHex: 0xc08359,
    scarLevel: 1,
    beardStage: 1,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'crimson_sash_bare',
    pauldron: 'none',
    headGear: 'bare',
    cape: 'short_crimson',
    wristGear: 'bronze_bracer',
    rightWeapon: 'xiphos',
    leftWeapon: 'none',
    leftShield: 'bronze_buckler',
    backWeapon: 'none',
    auraTier: 'none',
    accentHex: 0xb47b2b,
  },
  // 8: Kryptes
  {
    skinHex: 0xbc8056,
    scarLevel: 1,
    beardStage: 1,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'slate_tunic',
    pauldron: 'none',
    headGear: 'hood',
    cape: 'none',
    wristGear: 'leather',
    rightWeapon: 'dagger',
    leftWeapon: 'dagger',
    leftShield: 'none',
    backWeapon: 'none',
    auraTier: 'none',
    accentHex: 0x4b5563,
  },
  // 9: Neaniskos
  {
    skinHex: 0xbd8056,
    scarLevel: 1,
    beardStage: 1,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'bronze_pec',
    pauldron: 'none',
    headGear: 'corinthian_low',
    cape: 'none',
    wristGear: 'bronze_bracer',
    rightWeapon: 'dory_spear',
    leftWeapon: 'none',
    leftShield: 'lambda_shield',
    backWeapon: 'none',
    auraTier: 'none',
    accentHex: 0xc28738,
  },
  // 10: Hoplite
  {
    skinHex: 0xbc7e54,
    scarLevel: 1,
    beardStage: 1,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'muscle_cuirass',
    pauldron: 'bronze',
    headGear: 'corinthian_plume',
    cape: 'short_crimson',
    wristGear: 'bronze_bracer',
    rightWeapon: 'dory_spear',
    leftWeapon: 'none',
    leftShield: 'lambda_shield',
    backWeapon: 'none',
    auraTier: 'bronze',
    accentHex: 0x9e2a2b,
  },
  // 11: Ekdromos
  {
    skinHex: 0xb97b51,
    scarLevel: 1,
    beardStage: 1,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'bronze_pec',
    pauldron: 'none',
    headGear: 'attic_light',
    cape: 'short_crimson',
    wristGear: 'bronze_bracer',
    rightWeapon: 'xiphos',
    leftWeapon: 'none',
    leftShield: 'lambda_shield',
    backWeapon: 'none',
    auraTier: 'bronze',
    accentHex: 0x9e2a2b,
  },
  // 12: Hippeus
  {
    skinHex: 0xb87a4f,
    scarLevel: 1,
    beardStage: 2,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'muscle_cuirass',
    pauldron: 'twin_bronze',
    headGear: 'transverse_plume',
    cape: 'royal_crimson',
    wristGear: 'bronze_bracer',
    rightWeapon: 'dory_spear',
    leftWeapon: 'none',
    leftShield: 'gilded_aspis',
    backWeapon: 'none',
    auraTier: 'bronze',
    accentHex: 0xd49a45,
  },
  // 13: Enomotarch
  {
    skinHex: 0xb6784e,
    scarLevel: 2,
    beardStage: 2,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'muscle_cuirass',
    pauldron: 'bronze',
    headGear: 'corinthian_plume',
    cape: 'royal_crimson',
    wristGear: 'bronze_bracer',
    rightWeapon: 'xiphos',
    leftWeapon: 'none',
    leftShield: 'gilded_aspis',
    backWeapon: 'none',
    auraTier: 'bronze',
    accentHex: 0xd49a45,
  },
  // 14: Pentekoster
  {
    skinHex: 0xb4764c,
    scarLevel: 2,
    beardStage: 2,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'steel_cuirass',
    pauldron: 'twin_bronze',
    headGear: 'silver_plume',
    cape: 'short_crimson',
    wristGear: 'bronze_bracer',
    rightWeapon: 'kopis',
    leftWeapon: 'none',
    leftShield: 'pelta_crescent',
    backWeapon: 'none',
    auraTier: 'bronze',
    accentHex: 0x9ca3af,
  },
  // 15: Lochagos
  {
    skinHex: 0xb2744b,
    scarLevel: 2,
    beardStage: 2,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'muscle_cuirass',
    pauldron: 'royal_gold',
    headGear: 'corinthian_plume',
    cape: 'royal_crimson',
    wristGear: 'bronze_bracer',
    rightWeapon: 'sarissa_pike',
    leftWeapon: 'none',
    leftShield: 'lion_aspis',
    backWeapon: 'none',
    auraTier: 'bronze',
    accentHex: 0xe3b14d,
  },
  // 16: Mora Captain
  {
    skinHex: 0xb07249,
    scarLevel: 2,
    beardStage: 2,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'steel_cuirass',
    pauldron: 'iron',
    headGear: 'horned_iron_helm',
    cape: 'short_crimson',
    wristGear: 'bronze_bracer',
    rightWeapon: 'war_axe',
    leftWeapon: 'none',
    leftShield: 'tower_shield',
    backWeapon: 'none',
    auraTier: 'bronze',
    accentHex: 0x62666c,
  },
  // 17: Harmost
  {
    skinHex: 0xae7047,
    scarLevel: 2,
    beardStage: 2,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'crimson_plate',
    pauldron: 'spiked_iron',
    headGear: 'warlord_helm',
    cape: 'royal_crimson',
    wristGear: 'bronze_bracer',
    rightWeapon: 'war_axe',
    leftWeapon: 'none',
    leftShield: 'spiked_tower_shield',
    backWeapon: 'none',
    auraTier: 'bronze',
    accentHex: 0x9e2a2b,
  },
  // 18: Polemarch
  {
    skinHex: 0xab6c44,
    scarLevel: 2,
    beardStage: 2,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'obsidian_plate',
    pauldron: 'spiked_iron',
    headGear: 'winged_helm',
    cape: 'royal_crimson',
    wristGear: 'bronze_bracer',
    rightWeapon: 'greataxe',
    leftWeapon: 'none',
    leftShield: 'spiked_tower_shield',
    backWeapon: 'none',
    auraTier: 'ember',
    accentHex: 0xd49a45,
  },
  // 19: Geron Champion
  {
    skinHex: 0xa86942,
    scarLevel: 3,
    beardStage: 3,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'bare_titan',
    pauldron: 'obsidian_left',
    headGear: 'laurel_crown',
    cape: 'royal_purple',
    wristGear: 'bronze_bracer',
    rightWeapon: 'greataxe',
    leftWeapon: 'none',
    leftShield: 'none',
    backWeapon: 'none',
    auraTier: 'ember',
    accentHex: 0xd49a45,
  },
  // 20: Basileus
  {
    skinHex: 0xb17249,
    scarLevel: 2,
    beardStage: 2,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'golden_cuirass',
    pauldron: 'royal_gold',
    headGear: 'royal_crown',
    cape: 'royal_crimson',
    wristGear: 'golden_gauntlet',
    rightWeapon: 'dory_spear',
    leftWeapon: 'none',
    leftShield: 'lion_aspis',
    backWeapon: 'none',
    auraTier: 'ember',
    accentHex: 0xe3b14d,
  },
  // 21: Agoge Titan (Obsidian Colossus with dual heavy Titan Blades & iron chains)
  {
    skinHex: 0xa56740,
    scarLevel: 3,
    beardStage: 3,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'bare_titan',
    pauldron: 'obsidian_left',
    headGear: 'bare',
    cape: 'none',
    wristGear: 'iron_chains',
    rightWeapon: 'titan_blade',
    leftWeapon: 'titan_blade',
    leftShield: 'none',
    backWeapon: 'none',
    auraTier: 'ember',
    accentHex: 0xd49a45,
  },
  // 22: Tartarus Breaker (Charred ashen juggernaut, horned iron visor, underworld maul & tower shield)
  {
    skinHex: 0xb7b0a6,
    scarLevel: 3,
    beardStage: 3,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'tartarus_ash',
    pauldron: 'spiked_iron',
    headGear: 'horned_iron_helm',
    cape: 'tattered',
    wristGear: 'iron_chains',
    rightWeapon: 'warhammer',
    leftWeapon: 'none',
    leftShield: 'tower_shield',
    backWeapon: 'none',
    auraTier: 'ember',
    accentHex: 0xe05d22,
  },
  // 23: Chains of Ares (Oath-bound fury, Ares crown, molten forearm chains, dual flaming kopis)
  {
    skinHex: 0xc2b9ae,
    scarLevel: 3,
    beardStage: 2,
    hasKratosTattoo: false,
    tattooPartial: false,
    torsoArmor: 'hide_strap',
    pauldron: 'iron',
    headGear: 'ares_crown',
    cape: 'none',
    wristGear: 'molten_chains',
    rightWeapon: 'flaming_kopis',
    leftWeapon: 'flaming_kopis',
    leftShield: 'none',
    backWeapon: 'blade_of_olympus',
    auraTier: 'molten',
    accentHex: 0xff4c1e,
  },
  // 24: Demigod of Laconia (Golden Fleece + Laurel of Olympus + Blade of Olympus + partial crimson mark)
  {
    skinHex: 0xd8d2c8,
    scarLevel: 3,
    beardStage: 2,
    hasKratosTattoo: true,
    tattooPartial: true,
    torsoArmor: 'kratos_partial_tattoo',
    pauldron: 'golden_fleece',
    headGear: 'laurel_crown',
    cape: 'royal_crimson',
    wristGear: 'golden_gauntlet',
    rightWeapon: 'olympus_blade',
    leftWeapon: 'none',
    leftShield: 'none',
    backWeapon: 'none',
    auraTier: 'ember',
    accentHex: 0xe3b14d,
  },
  // 25: Olympos Slayer (Norse Kratos: dark leather-iron chest armor, thick full beard, wolf fur mantle, Leviathan Frost Axe & Guardian Shield)
  {
    skinHex: 0xe4e0d8,
    scarLevel: 3,
    beardStage: 4,
    hasKratosTattoo: true,
    tattooPartial: false,
    torsoArmor: 'leather_brigandine',
    pauldron: 'nordic_fur',
    headGear: 'nordic_kratos',
    cape: 'none',
    wristGear: 'leather',
    rightWeapon: 'frost_axe',
    leftWeapon: 'none',
    leftShield: 'guardian_shield',
    backWeapon: 'draupnir_spear',
    auraTier: 'frost',
    accentHex: 0x6ec3f0,
  },
  // 26: Kratos (Ghost of Sparta: ash-white skin, full crimson Spartan tattoo, Golden Fleece, Molten Chains, Blades of Chaos, Leviathan Axe on back)
  {
    skinHex: 0xf0ede6,
    scarLevel: 3,
    beardStage: 2,
    hasKratosTattoo: true,
    tattooPartial: false,
    torsoArmor: 'kratos_ash_tattoo',
    pauldron: 'golden_fleece',
    headGear: 'kratos_bald',
    cape: 'tattered',
    wristGear: 'molten_chains',
    rightWeapon: 'chaos_blade',
    leftWeapon: 'chaos_blade',
    leftShield: 'none',
    backWeapon: 'leviathan_axe',
    auraTier: 'molten',
    accentHex: 0xff4c1e,
  },
];

export function getTierVisualSpec(level: number): TierVisualSpec {
  const lv = Math.max(1, Math.min(26, Math.round(level)));
  const t = (lv - 1) / 25; // 0.0 -> 1.0

  // Smooth physique escalation from lean Paidion (0.78) to towering Kratos (1.42)
  const heightScale = Number((0.88 + t * 0.24).toFixed(3));
  const muscleBulk = Number((0.78 + t * 0.64).toFixed(3));
  const shoulderSpread = Number((0.86 + t * 0.34).toFixed(3));

  const row = TIER_VISUAL_TABLE[lv - 1];
  return {
    level: lv,
    heightScale,
    muscleBulk,
    shoulderSpread,
    ...row,
  };
}

function createMarbleTexture(maxAniso: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext('2d')!;
  cctx.fillStyle = '#2A2622';
  cctx.fillRect(0, 0, size, size);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 28; i++) {
    const y0 = (i * 23) % size;
    cctx.strokeStyle = i % 3 === 0 ? 'rgba(212, 154, 69, 0.14)' : 'rgba(255,255,255,0.06)';
    cctx.lineWidth = (i % 3) + 0.8;
    cctx.beginPath();
    cctx.moveTo(0, y0);
    cctx.bezierCurveTo(size * 0.3, y0 + 18, size * 0.7, y0 - 16, size, y0 + 6);
    cctx.stroke();

    bctx.strokeStyle = i % 2 === 0 ? '#9c9c9c' : '#646464';
    bctx.lineWidth = 1.5;
    bctx.beginPath();
    bctx.moveTo(0, y0);
    bctx.bezierCurveTo(size * 0.3, y0 + 18, size * 0.7, y0 - 16, size, y0 + 6);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = maxAniso;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.anisotropy = maxAniso;

  return { map, bump };
}

/**
 * Procedural bare torso skin texture with optional battle scars & iconic
 * diagonal Spartan crimson tattoo (renders flush on mesh UVs — zero clipping!)
 */
function createWarriorTorsoTexture(
  skinHex: number,
  scarLevel: number,
  tattooMode: 'none' | 'partial' | 'full',
  emberCracks: boolean,
  maxAniso: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const baseColor = new THREE.Color(skinHex);
  ctx.fillStyle = `#${baseColor.getHexString()}`;
  ctx.fillRect(0, 0, w, h);

  // Subtle anatomical rib & midline shading on front (Cylinder UV center ~ u=0.5 -> x=256)
  const frontShade = ctx.createLinearGradient(0, 0, w, 0);
  frontShade.addColorStop(0.0, 'rgba(0,0,0,0.08)');
  frontShade.addColorStop(0.5, 'rgba(255,255,255,0.05)');
  frontShade.addColorStop(1.0, 'rgba(0,0,0,0.08)');
  ctx.fillStyle = frontShade;
  ctx.fillRect(0, 0, w, h);

  // Linea alba + pectoral contour line
  ctx.strokeStyle = 'rgba(40, 22, 12, 0.16)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.25);
  ctx.lineTo(w * 0.5, h * 0.92);
  ctx.stroke();

  if (scarLevel >= 2) {
    ctx.strokeStyle = emberCracks ? '#ea580c' : 'rgba(130, 45, 35, 0.45)';
    ctx.lineWidth = emberCracks ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.44, h * 0.34);
    ctx.lineTo(w * 0.56, h * 0.58);
    ctx.stroke();

    if (emberCracks) {
      ctx.beginPath();
      ctx.moveTo(w * 0.58, h * 0.28);
      ctx.lineTo(w * 0.42, h * 0.72);
      ctx.stroke();
    }
  }

  // Kratos iconic crimson Spartan tattoo wrapping cleanly across chest, left shoulder & back
  if (tattooMode !== 'none') {
    ctx.fillStyle = '#9E1B1E';

    // Diagonal broad chest band sweeping from lower center-right up across viewer's left chest (u: 0.34 -> 0.50)
    ctx.beginPath();
    ctx.moveTo(w * 0.31, h * 0.0);
    ctx.lineTo(w * 0.44, h * 0.0);
    ctx.lineTo(w * 0.56, h * 0.78);
    ctx.lineTo(w * 0.45, h * 0.82);
    ctx.closePath();
    ctx.fill();

    if (tattooMode === 'full') {
      // Lower waist sweep
      ctx.beginPath();
      ctx.moveTo(w * 0.44, h * 0.68);
      ctx.lineTo(w * 0.57, h * 0.65);
      ctx.lineTo(w * 0.62, h * 1.0);
      ctx.lineTo(w * 0.49, h * 1.0);
      ctx.closePath();
      ctx.fill();

      // Bold crimson back stripe (seam at back u ~ 0.08 & 0.92)
      ctx.beginPath();
      ctx.moveTo(w * 0.05, h * 0.04);
      ctx.lineTo(w * 0.22, h * 0.0);
      ctx.lineTo(w * 0.28, h * 0.94);
      ctx.lineTo(w * 0.14, h * 0.96);
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/** Diagonal half-tattoo texture specifically for the tattooed left pectoral so it never mirrors onto the right pec */
function createDiagonalPecTattooTexture(skinHex: number, maxAniso: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const baseColor = new THREE.Color(skinHex);
  ctx.fillStyle = `#${baseColor.getHexString()}`;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = '#9E1B1E';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size * 0.72, 0);
  ctx.lineTo(size, size);
  ctx.lineTo(size * 0.22, size);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createLambdaShieldTexture(
  variant: 'lambda' | 'gilded' | 'lion' | 'guardian',
  maxAniso: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  if (variant === 'guardian') {
    ctx.fillStyle = '#3B3026';
    ctx.fillRect(0, 0, size, size);
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.43, 0, Math.PI * 2);
    ctx.fillStyle = '#8A692C';
    ctx.fill();
    ctx.strokeStyle = '#E3B14D';
    ctx.lineWidth = 10;
    ctx.stroke();

    // Concentric Nordic knot rings
    ctx.strokeStyle = '#FCE39D';
    ctx.lineWidth = 6;
    for (let r = 0.16; r <= 0.34; r += 0.09) {
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size * r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = variant === 'gilded' || variant === 'lion' ? '#B8842E' : '#8A5A19';
    ctx.fillRect(0, 0, size, size);

    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = variant === 'lion' ? '#5E1518' : '#7B1D1E';
    ctx.fill();

    ctx.strokeStyle = variant === 'lambda' ? '#D49A45' : '#F4CD73';
    ctx.lineWidth = 14;
    ctx.stroke();

    if (variant === 'lion') {
      // Gold starburst crown emblem
      ctx.strokeStyle = '#FCE39D';
      ctx.lineWidth = 10;
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(size / 2 + Math.cos(ang) * 28, size / 2 + Math.sin(ang) * 28);
        ctx.lineTo(size / 2 + Math.cos(ang) * 76, size / 2 + Math.sin(ang) * 76);
        ctx.stroke();
      }
    } else {
      // Spartan Lambda (Λ)
      ctx.strokeStyle = variant === 'gilded' ? '#FCE39D' : '#E2B466';
      ctx.lineWidth = 22;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'miter';
      ctx.beginPath();
      ctx.moveTo(size * 0.3, size * 0.72);
      ctx.lineTo(size * 0.5, size * 0.25);
      ctx.lineTo(size * 0.7, size * 0.72);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.32)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createChaosBladeGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.052, 0.06);
  shape.lineTo(0.078, 0.38);
  shape.lineTo(0.118, 0.48); // jagged Chaos flare
  shape.lineTo(0.068, 0.56);
  shape.lineTo(0.02, 0.8);
  shape.lineTo(-0.048, 0.62);
  shape.lineTo(-0.025, 0.36);
  shape.lineTo(-0.042, 0.14);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
}

function createSwordBladeGeometry(length: number, width: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width * 0.44, length * 0.8);
  shape.lineTo(0, length);
  shape.lineTo(-width * 0.44, length * 0.8);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
}

function createAxeHeadGeometry(sizeScale: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.05 * sizeScale);
  shape.lineTo(0.24 * sizeScale, -0.17 * sizeScale);
  shape.quadraticCurveTo(0.32 * sizeScale, 0, 0.24 * sizeScale, 0.2 * sizeScale);
  shape.lineTo(0, 0.07 * sizeScale);
  shape.closePath();

  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.026,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
}

function buildWeaponMesh(
  kind: WeaponKind,
  mats: {
    wood: THREE.Material;
    iron: THREE.Material;
    bronze: THREE.Material;
    gold: THREE.Material;
    crimsonGlow: THREE.Material;
    frostSteel: THREE.Material;
    olympusGlow: THREE.Material;
  }
): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'none') return g;

  if (
    kind === 'staff' ||
    kind === 'wood_spear' ||
    kind === 'javelin' ||
    kind === 'dory_spear' ||
    kind === 'sarissa_pike' ||
    kind === 'draupnir_spear'
  ) {
    const shaftLen =
      kind === 'sarissa_pike'
        ? 2.45
        : kind === 'dory_spear' || kind === 'draupnir_spear'
          ? 2.05
          : kind === 'wood_spear'
            ? 1.7
            : 1.5;
    const shaftMat = kind === 'draupnir_spear' ? mats.gold : mats.wood;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, shaftLen, 12), shaftMat);
    shaft.position.y = shaftLen * 0.3;
    g.add(shaft);

    if (kind !== 'staff') {
      const tipMat =
        kind === 'wood_spear'
          ? mats.wood
          : kind === 'draupnir_spear'
            ? mats.gold
            : kind === 'dory_spear' || kind === 'sarissa_pike'
              ? mats.iron
              : mats.bronze;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 8), tipMat);
      tip.position.y = shaftLen * 0.3 + shaftLen / 2 + 0.1;
      g.add(tip);
    }
    if (kind === 'dory_spear' || kind === 'draupnir_spear') {
      const butt = new THREE.Mesh(
        new THREE.ConeGeometry(0.032, 0.14, 8),
        kind === 'draupnir_spear' ? mats.crimsonGlow : mats.bronze
      );
      butt.rotation.x = Math.PI;
      butt.position.y = shaftLen * 0.3 - shaftLen / 2 - 0.05;
      g.add(butt);
    }
    return g;
  }

  if (kind === 'wood_club') {
    const club = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.025, 0.62, 12), mats.wood);
    club.position.y = 0.24;
    g.add(club);
    return g;
  }

  if (
    kind === 'dagger' ||
    kind === 'xiphos' ||
    kind === 'kopis' ||
    kind === 'flaming_kopis' ||
    kind === 'titan_blade' ||
    kind === 'olympus_blade'
  ) {
    const len =
      kind === 'dagger'
        ? 0.36
        : kind === 'olympus_blade'
          ? 1.05
          : kind === 'titan_blade'
            ? 0.86
            : 0.64;
    const width =
      kind === 'olympus_blade'
        ? 0.14
        : kind === 'titan_blade'
          ? 0.115
          : kind === 'kopis' || kind === 'flaming_kopis'
            ? 0.088
            : 0.068;

    const hilt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.025, 0.2, 10),
      kind === 'olympus_blade' ? mats.gold : mats.bronze
    );
    hilt.position.y = 0.02;
    g.add(hilt);

    const guard = new THREE.Mesh(
      new THREE.BoxGeometry(kind === 'olympus_blade' ? 0.26 : 0.17, 0.032, 0.055),
      mats.gold
    );
    guard.position.y = 0.12;
    g.add(guard);

    const bladeGeo = createSwordBladeGeometry(len, width);
    bladeGeo.translate(0, 0.13, -0.008);
    const bladeMat =
      kind === 'olympus_blade'
        ? mats.olympusGlow
        : kind === 'flaming_kopis'
          ? mats.crimsonGlow
          : kind === 'titan_blade'
            ? mats.bronze
            : mats.iron;
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    g.add(blade);
    return g;
  }

  if (kind === 'war_axe' || kind === 'greataxe' || kind === 'frost_axe') {
    const scale = kind === 'war_axe' ? 0.92 : 1.16;
    const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 1.05 * scale, 12), mats.wood);
    haft.position.y = 0.42 * scale;
    g.add(haft);

    const headGeo = createAxeHeadGeometry(scale);
    headGeo.translate(0.015, 0.78 * scale, -0.013);
    const head = new THREE.Mesh(headGeo, kind === 'frost_axe' ? mats.frostSteel : mats.iron);
    g.add(head);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.09, 10), mats.gold);
    collar.position.y = 0.78 * scale;
    g.add(collar);
    return g;
  }

  if (kind === 'warhammer') {
    const haft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 1.12, 12), mats.wood);
    haft.position.y = 0.45;
    g.add(haft);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.17, 0.17), mats.iron);
    head.position.y = 0.94;
    g.add(head);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.19), mats.crimsonGlow);
    rim.position.y = 0.94;
    g.add(rim);
    return g;
  }

  if (kind === 'chaos_blade') {
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.2, 10), mats.gold);
    hilt.position.y = 0.01;
    g.add(hilt);

    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.036, 0.06), mats.gold);
    guard.position.y = 0.11;
    g.add(guard);

    const bladeGeo = createChaosBladeGeometry();
    bladeGeo.translate(0, 0.12, -0.011);
    const blade = new THREE.Mesh(bladeGeo, mats.iron);
    g.add(blade);

    const rune = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.48, 0.03), mats.crimsonGlow);
    rune.position.set(0.02, 0.43, 0);
    g.add(rune);
    return g;
  }

  return g;
}

function buildShieldMesh(
  kind: ShieldKind,
  mats: {
    wood: THREE.Material;
    bronze: THREE.Material;
    gold: THREE.Material;
    lambdaMat: THREE.Material;
    gildedLambdaMat: THREE.Material;
    lionMat: THREE.Material;
    guardianMat: THREE.Material;
    iron: THREE.Material;
    crimsonCloth: THREE.Material;
  }
): THREE.Group {
  const g = new THREE.Group();
  if (kind === 'none') return g;

  if (kind === 'tower_shield' || kind === 'spiked_tower_shield') {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.02, 0.05), mats.iron);
    g.add(plate);
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 1.06, 0.03),
      kind === 'spiked_tower_shield' ? mats.crimsonCloth : mats.gold
    );
    trim.position.z = -0.012;
    g.add(trim);
    const boss = new THREE.Mesh(
      kind === 'spiked_tower_shield'
        ? new THREE.ConeGeometry(0.11, 0.24, 12)
        : new THREE.SphereGeometry(0.11, 14, 10),
      mats.gold
    );
    if (kind === 'spiked_tower_shield') {
      boss.rotation.x = Math.PI / 2;
      boss.position.z = 0.08;
    } else {
      boss.scale.set(1, 1, 0.5);
      boss.position.z = 0.03;
    }
    g.add(boss);
    return g;
  }

  const radius =
    kind === 'oak_buckler' || kind === 'bronze_buckler'
      ? 0.3
      : kind === 'pelta_crescent'
        ? 0.38
        : kind === 'guardian_shield'
          ? 0.42
          : 0.46;

  const faceMat =
    kind === 'oak_buckler'
      ? mats.wood
      : kind === 'bronze_buckler'
        ? mats.bronze
        : kind === 'gilded_aspis'
          ? mats.gildedLambdaMat
          : kind === 'lion_aspis'
            ? mats.lionMat
            : kind === 'guardian_shield'
              ? mats.guardianMat
              : mats.lambdaMat;

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.94, 0.045, 28), faceMat);
  disc.rotation.x = Math.PI / 2;
  g.add(disc);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.026, 10, 28),
    kind === 'gilded_aspis' || kind === 'lion_aspis' || kind === 'guardian_shield'
      ? mats.gold
      : mats.bronze
  );
  g.add(rim);

  const boss = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 0.19, 14, 10),
    kind === 'gilded_aspis' || kind === 'lion_aspis' ? mats.gold : mats.bronze
  );
  boss.scale.set(1, 1, 0.45);
  boss.position.z = 0.024;
  g.add(boss);

  return g;
}

export function buildSpartanPedestal(maxAniso: number): {
  group: THREE.Group;
  dispose: () => void;
} {
  const group = new THREE.Group();
  const { map, bump } = createMarbleTexture(maxAniso);
  const shadowTex = createContactShadowTexture();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map,
    bumpMap: bump,
    bumpScale: 0.015,
    roughness: 0.78,
    metalness: 0.08,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xb47b2b,
    roughness: 0.34,
    metalness: 0.85,
  });

  const baseStep = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.14, 32), stoneMat);
  baseStep.position.y = 0.07;
  baseStep.receiveShadow = true;
  group.add(baseStep);

  const topPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.06, 0.14, 32), stoneMat);
  topPlinth.position.y = 0.21;
  topPlinth.receiveShadow = true;
  group.add(topPlinth);

  const bronzeTrim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.024, 12, 40), trimMat);
  bronzeTrim.rotation.x = Math.PI / 2;
  bronzeTrim.position.y = 0.275;
  group.add(bronzeTrim);

  const contactMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  const contactPlane = new THREE.Mesh(new THREE.CircleGeometry(0.84, 32), contactMat);
  contactPlane.rotation.x = -Math.PI / 2;
  contactPlane.position.y = PLINTH_TOP_Y + 0.005;
  group.add(contactPlane);

  return {
    group,
    dispose: () => {
      map.dispose();
      bump.dispose();
      shadowTex.dispose();
      stoneMat.dispose();
      trimMat.dispose();
      contactMat.dispose();
      baseStep.geometry.dispose();
      topPlinth.geometry.dispose();
      bronzeTrim.geometry.dispose();
      contactPlane.geometry.dispose();
    },
  };
}

export interface BuiltSpartanModel {
  root: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArmGroup: THREE.Group;
  rightArmGroup: THREE.Group;
  auraRing: THREE.Mesh | null;
}

export function buildSpartanCharacterModel(
  level: number,
  maxAniso: number,
  castShadow: boolean
): BuiltSpartanModel {
  const spec = getTierVisualSpec(level);
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: spec.skinHex,
    roughness: 0.62,
    metalness: 0.04,
  });
  const tattooMat = new THREE.MeshStandardMaterial({
    color: 0x9e1d1f,
    roughness: 0.56,
    metalness: 0.05,
  });
  const linenMat = new THREE.MeshStandardMaterial({
    color: 0xe3dccd,
    roughness: 0.9,
    metalness: 0.0,
  });
  const slateTunicMat = new THREE.MeshStandardMaterial({
    color: 0x2a2c31,
    roughness: 0.88,
    metalness: 0.06,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a24,
    roughness: 0.78,
    metalness: 0.06,
  });
  const crimsonClothMat = new THREE.MeshStandardMaterial({
    color: 0x8f1e20,
    roughness: 0.82,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const purpleClothMat = new THREE.MeshStandardMaterial({
    color: 0x4b1d52,
    roughness: 0.8,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xc28738,
    roughness: 0.28,
    metalness: 0.86,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe3b14d,
    roughness: 0.2,
    metalness: 0.94,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x8e959e,
    roughness: 0.28,
    metalness: 0.9,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x5c6066,
    roughness: 0.34,
    metalness: 0.86,
  });
  const crimsonPlateMat = new THREE.MeshStandardMaterial({
    color: 0x74191b,
    roughness: 0.32,
    metalness: 0.76,
  });
  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x22201e,
    roughness: 0.45,
    metalness: 0.65,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x6e4729,
    roughness: 0.84,
    metalness: 0.04,
  });
  const furMat = new THREE.MeshStandardMaterial({
    color: 0x4f4438,
    roughness: 0.95,
    metalness: 0.0,
  });
  const beardMat = new THREE.MeshStandardMaterial({
    color: 0x1b1715,
    roughness: 0.88,
    metalness: 0.02,
  });
  const crimsonGlowMat = new THREE.MeshStandardMaterial({
    color: 0xff5a22,
    emissive: 0xd92808,
    emissiveIntensity: 1.6,
    roughness: 0.25,
    metalness: 0.3,
  });
  const frostSteelMat = new THREE.MeshStandardMaterial({
    color: 0xc4e3f5,
    emissive: 0x2d6d96,
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.9,
  });
  const olympusGlowMat = new THREE.MeshStandardMaterial({
    color: 0xc9ecff,
    emissive: 0x4ba3e3,
    emissiveIntensity: 0.95,
    roughness: 0.18,
    metalness: 0.92,
  });

  // Procedural torso skin texture for bare/tattooed/scarred warriors (flush, zero clipping!)
  const tattooMode: 'none' | 'partial' | 'full' =
    spec.torsoArmor === 'kratos_ash_tattoo'
      ? 'full'
      : spec.torsoArmor === 'kratos_partial_tattoo'
        ? 'partial'
        : 'none';
  const torsoSkinTex = createWarriorTorsoTexture(
    spec.skinHex,
    spec.scarLevel,
    tattooMode,
    spec.torsoArmor === 'tartarus_ash',
    maxAniso
  );
  const torsoSkinMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: torsoSkinTex,
    roughness: 0.62,
    metalness: 0.04,
  });
  const pecTattooTex =
    tattooMode !== 'none' ? createDiagonalPecTattooTexture(spec.skinHex, maxAniso) : null;
  const pecTattooMat = pecTattooTex
    ? new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: pecTattooTex,
        roughness: 0.62,
        metalness: 0.04,
      })
    : skinMat;

  const lambdaTex = createLambdaShieldTexture('lambda', maxAniso);
  const gildedLambdaTex = createLambdaShieldTexture('gilded', maxAniso);
  const lionTex = createLambdaShieldTexture('lion', maxAniso);
  const guardianTex = createLambdaShieldTexture('guardian', maxAniso);

  const lambdaMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: lambdaTex,
    roughness: 0.35,
    metalness: 0.72,
  });
  const gildedLambdaMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: gildedLambdaTex,
    roughness: 0.25,
    metalness: 0.88,
  });
  const lionMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: lionTex,
    roughness: 0.25,
    metalness: 0.88,
  });
  const guardianMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: guardianTex,
    roughness: 0.32,
    metalness: 0.82,
  });

  const mBulk = spec.muscleBulk;
  const sSpread = spec.shoulderSpread;

  // 1. LOWER BODY
  const legsGroup = new THREE.Group();
  const stanceHalfX = 0.175 * sSpread;

  [-1, 1].forEach((side) => {
    const leg = new THREE.Group();
    leg.position.x = side * stanceHalfX;

    const bootMat =
      spec.level >= 20
        ? goldMat
        : spec.level >= 14
          ? steelMat
          : spec.level >= 7
            ? bronzeMat
            : leatherMat;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12 * mBulk, 0.075, 0.23), bootMat);
    foot.position.set(0, 0.038, 0.03);
    leg.add(foot);

    const calfMat =
      spec.level >= 20
        ? goldMat
        : spec.level >= 14 && spec.level <= 18
          ? steelMat
          : spec.level >= 7
            ? bronzeMat
            : spec.level >= 2
              ? leatherMat
              : skinMat;
    const calf = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088 * mBulk, 0.065 * mBulk, 0.42, 14),
      calfMat
    );
    calf.position.y = 0.28;
    leg.add(calf);

    if (spec.level >= 10) {
      const knee = new THREE.Mesh(
        new THREE.SphereGeometry(0.078 * mBulk, 12, 10),
        spec.level >= 16 && spec.level <= 18 ? steelMat : goldMat
      );
      knee.position.set(0, 0.49, 0.025);
      leg.add(knee);
    }

    const thighMat =
      spec.torsoArmor === 'nordic_harness' || spec.torsoArmor === 'slate_tunic'
        ? leatherMat
        : skinMat;
    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.118 * mBulk, 0.092 * mBulk, 0.44, 14),
      thighMat
    );
    thigh.position.y = 0.69;
    leg.add(thigh);

    if (spec.level >= 15) {
      const outerQuad = new THREE.Mesh(new THREE.SphereGeometry(0.092 * mBulk, 12, 10), thighMat);
      outerQuad.scale.set(0.84, 1.32, 0.85);
      outerQuad.position.set(side * 0.015 * mBulk, 0.68, 0.01);
      leg.add(outerQuad);
    }

    legsGroup.add(leg);
  });

  const pelvisMat =
    spec.torsoArmor === 'linen_chiton'
      ? linenMat
      : spec.torsoArmor === 'slate_tunic'
        ? slateTunicMat
        : spec.torsoArmor === 'nordic_harness'
          ? leatherMat
          : crimsonClothMat;
  const pelvis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.21 * mBulk, 0.19 * mBulk, 0.18, 16),
    pelvisMat
  );
  pelvis.position.y = 0.94;
  legsGroup.add(pelvis);

  const skirtMat =
    spec.torsoArmor === 'linen_chiton'
      ? linenMat
      : spec.torsoArmor === 'slate_tunic'
        ? slateTunicMat
        : spec.level >= 12
          ? leatherMat
          : linenMat;
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.09 * mBulk, 0.22, 0.025), skirtMat);
    flap.position.set(Math.sin(ang) * 0.21 * mBulk, 0.84, Math.cos(ang) * 0.17 * mBulk);
    flap.rotation.y = ang;
    flap.rotation.x = -0.14;
    legsGroup.add(flap);
  }

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.215 * mBulk, 0.22 * mBulk, 0.075, 18),
    leatherMat
  );
  belt.position.y = 1.01;
  legsGroup.add(belt);
  if (spec.level >= 4) {
    const buckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.08, 0.045),
      spec.level >= 15 ? goldMat : bronzeMat
    );
    buckle.position.set(0, 1.01, 0.21 * mBulk);
    legsGroup.add(buckle);
  }

  root.add(legsGroup);

  // 2. TORSO & CHEST SCULPT (Fixed: NO muscles ever protrude out of fabric or armor!)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 1.04;

  const isFabricTorso =
    spec.torsoArmor === 'linen_chiton' || spec.torsoArmor === 'slate_tunic';
  const isLeatherVest = spec.torsoArmor === 'leather_brigandine';
  const isArmoredCuirass =
    spec.torsoArmor === 'bronze_pec' ||
    spec.torsoArmor === 'muscle_cuirass' ||
    spec.torsoArmor === 'steel_cuirass' ||
    spec.torsoArmor === 'crimson_plate' ||
    spec.torsoArmor === 'obsidian_plate' ||
    spec.torsoArmor === 'golden_cuirass';

  const torsoBaseMat =
    spec.torsoArmor === 'linen_chiton'
      ? linenMat
      : spec.torsoArmor === 'slate_tunic'
        ? slateTunicMat
        : spec.torsoArmor === 'leather_brigandine'
          ? leatherMat
          : spec.torsoArmor === 'bronze_pec' || spec.torsoArmor === 'muscle_cuirass'
            ? bronzeMat
            : spec.torsoArmor === 'steel_cuirass'
              ? steelMat
              : spec.torsoArmor === 'crimson_plate'
                ? crimsonPlateMat
                : spec.torsoArmor === 'obsidian_plate'
                  ? obsidianMat
                  : spec.torsoArmor === 'golden_cuirass'
                    ? goldMat
                    : torsoSkinMat;

  const abdomen = new THREE.Mesh(
    new THREE.CylinderGeometry(0.23 * mBulk, 0.185 * mBulk, 0.28, 20),
    torsoBaseMat
  );
  abdomen.scale.set(1.08, 1, 0.78);
  abdomen.position.y = 0.14;
  torsoGroup.add(abdomen);

  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.292 * mBulk, 0.23 * mBulk, 0.34, 20),
    torsoBaseMat
  );
  chest.scale.set(1.16, 1, 0.82);
  chest.position.y = 0.42;
  // Rotate cylinder seam cleanly to the back so UV center (0.5) faces dead front!
  chest.rotation.y = Math.PI;
  abdomen.rotation.y = Math.PI;
  torsoGroup.add(chest);

  // Subtle anatomical chest plates ONLY for armor or bare-torso tiers (never on fabric/leather!)
  if (isArmoredCuirass) {
    const plateMat =
      spec.torsoArmor === 'obsidian_plate' || spec.torsoArmor === 'crimson_plate'
        ? goldMat
        : spec.torsoArmor === 'steel_cuirass'
          ? steelMat
          : spec.torsoArmor === 'golden_cuirass'
            ? goldMat
            : bronzeMat;
    [-1, 1].forEach((side) => {
      const plate = new THREE.Mesh(new THREE.SphereGeometry(0.122 * mBulk, 14, 12), plateMat);
      // Sleek, flat forged cuirass pec contour — sits flush with breastplate, no orb bulge
      plate.scale.set(1.18, 0.72, 0.26);
      plate.position.set(side * 0.118 * mBulk, 0.46, 0.188 * mBulk);
      plate.rotation.y = side * 0.14;
      torsoGroup.add(plate);
    });
    // Breastplate lower rib ridge
    const ribTrim = new THREE.Mesh(new THREE.TorusGeometry(0.22 * mBulk, 0.015, 8, 24), goldMat);
    ribTrim.scale.set(1.12, 0.78, 1);
    ribTrim.rotation.x = Math.PI / 2;
    ribTrim.position.y = 0.29;
    torsoGroup.add(ribTrim);
  } else if (!isFabricTorso && !isLeatherVest) {
    // Sculpted bare-torso anatomy: broad, flat, chiseled pecs seated flush on chest
    [-1, 1].forEach((side) => {
      // Only viewer's left pec (side === -1) gets the diagonal crimson tattoo; right pec stays clean skin!
      const thisPecMat = side === -1 && tattooMode !== 'none' ? pecTattooMat : skinMat;
      const pec = new THREE.Mesh(new THREE.SphereGeometry(0.122 * mBulk, 14, 12), thisPecMat);
      pec.scale.set(1.2, 0.72, 0.24);
      pec.position.set(side * 0.116 * mBulk, 0.46, 0.184 * mBulk);
      pec.rotation.y = side * 0.14;
      torsoGroup.add(pec);
    });
    // Subtle 6-pack sculpted flat abs matching torso skin
    for (let row = 0; row < 3; row++) {
      [-1, 1].forEach((side) => {
        const ab = new THREE.Mesh(new THREE.SphereGeometry(0.05 * mBulk, 10, 8), skinMat);
        ab.scale.set(1.08, 0.68, 0.25);
        ab.position.set(side * 0.056 * mBulk, 0.12 + row * 0.082, 0.165 * mBulk);
        torsoGroup.add(ab);
      });
    }
  } else if (isLeatherVest) {
    // Tailored brigandine shoulder straps & front bronze studs (flush, no muscles poking!)
    [-1, 1].forEach((side) => {
      const stud = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), bronzeMat);
      stud.position.set(side * 0.11 * mBulk, 0.46, 0.21 * mBulk);
      torsoGroup.add(stud);
    });
  }

  // Diagonal chest strap / Crimson Sash (slim flush torus/strap over ribcage, never sticking out)
  if (
    spec.torsoArmor === 'hide_strap' ||
    spec.torsoArmor === 'crimson_sash_bare'
  ) {
    const strapMat =
      spec.torsoArmor === 'crimson_sash_bare' ? crimsonClothMat : leatherMat;
    const strapBand = new THREE.Mesh(
      new THREE.TorusGeometry(0.245 * mBulk, 0.026, 8, 28),
      strapMat
    );
    strapBand.scale.set(1.12, 1.38, 0.88);
    strapBand.position.y = 0.36;
    strapBand.rotation.z = spec.torsoArmor === 'crimson_sash_bare' ? 0.42 : -0.42;
    torsoGroup.add(strapBand);
  }

  // Trapezius & Neck
  const neckSkinMat = skinMat;
  const traps = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13 * mBulk, 0.245 * mBulk, 0.13, 14),
    neckSkinMat
  );
  traps.scale.set(1.24, 1, 0.78);
  traps.position.y = 0.6;
  torsoGroup.add(traps);

  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088 * mBulk, 0.105 * mBulk, 0.12, 12),
    neckSkinMat
  );
  neck.position.y = 0.67;
  torsoGroup.add(neck);

  // Back Cape
  if (
    spec.cape === 'short_crimson' ||
    spec.cape === 'royal_crimson' ||
    spec.cape === 'royal_purple' ||
    spec.cape === 'tattered'
  ) {
    const capeLen =
      spec.cape === 'royal_crimson' || spec.cape === 'royal_purple'
        ? 1.15
        : spec.cape === 'tattered'
          ? 0.92
          : 0.68;
    const capeShape = new THREE.Shape();
    capeShape.moveTo(-0.26 * mBulk, 0);
    capeShape.lineTo(0.26 * mBulk, 0);
    capeShape.lineTo(0.38 * mBulk, -capeLen);
    if (spec.cape === 'tattered') {
      capeShape.lineTo(0.12 * mBulk, -capeLen + 0.14);
      capeShape.lineTo(-0.08 * mBulk, -capeLen - 0.04);
    }
    capeShape.lineTo(-0.38 * mBulk, -capeLen);
    capeShape.closePath();

    const capeGeo = new THREE.ShapeGeometry(capeShape);
    const capeMesh = new THREE.Mesh(
      capeGeo,
      spec.cape === 'royal_purple' ? purpleClothMat : crimsonClothMat
    );
    capeMesh.position.set(0, 0.56, -0.22 * mBulk);
    capeMesh.rotation.x = 0.18;
    torsoGroup.add(capeMesh);
  }

  // Back Weapons
  if (spec.backWeapon !== 'none') {
    const backKind: WeaponKind =
      spec.backWeapon === 'leviathan_axe'
        ? 'frost_axe'
        : spec.backWeapon === 'draupnir_spear'
          ? 'draupnir_spear'
          : 'olympus_blade';
    const backProp = buildWeaponMesh(backKind, {
      wood: woodMat,
      iron: ironMat,
      bronze: bronzeMat,
      gold: goldMat,
      crimsonGlow: crimsonGlowMat,
      frostSteel: frostSteelMat,
      olympusGlow: olympusGlowMat,
    });
    backProp.position.set(-0.18, 0.04, -0.25 * mBulk);
    backProp.rotation.z = -0.52;
    backProp.rotation.y = Math.PI;
    torsoGroup.add(backProp);
  }

  // 3. HEAD, BEARD & HELMETS
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.82;

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.145, 18, 16), skinMat);
  cranium.scale.set(0.92, 1.08, 0.98);
  headGroup.add(cranium);

  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.036, 0.08), skinMat);
  brow.position.set(0, 0.04, 0.115);
  headGroup.add(brow);

  if (spec.hasKratosTattoo) {
    const eyeStripe = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.19, 0.03), tattooMat);
    eyeStripe.position.set(-0.05, 0.012, 0.128);
    headGroup.add(eyeStripe);
  }

  // Beard progression (including Stage 4 full Nordic Kratos beard)
  if (spec.beardStage >= 1) {
    const beardH =
      spec.beardStage === 1 ? 0.055 : spec.beardStage === 2 ? 0.1 : spec.beardStage === 3 ? 0.13 : 0.18;
    const jawBeard = new THREE.Mesh(
      new THREE.CylinderGeometry(
        spec.beardStage === 4 ? 0.138 : 0.125,
        spec.beardStage === 4 ? 0.115 : 0.09,
        spec.beardStage === 4 ? 0.1 : 0.08,
        14
      ),
      beardMat
    );
    jawBeard.position.set(0, -0.075, 0.03);
    headGroup.add(jawBeard);

    const beardTip = new THREE.Mesh(
      new THREE.ConeGeometry(spec.beardStage === 4 ? 0.115 : 0.09, beardH, 12),
      beardMat
    );
    beardTip.rotation.x = Math.PI;
    beardTip.position.set(0, -0.11 - beardH * 0.3, 0.055);
    headGroup.add(beardTip);
  }

  // Headgear
  if (spec.headGear === 'youth_hair') {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      beardMat
    );
    hair.position.set(0, 0.025, -0.01);
    headGroup.add(hair);
  } else if (spec.headGear === 'headband') {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
      beardMat
    );
    hair.position.set(0, 0.025, -0.01);
    headGroup.add(hair);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.018, 8, 24), crimsonClothMat);
    band.rotation.x = Math.PI / 2 - 0.1;
    band.position.y = 0.06;
    headGroup.add(band);
  } else if (spec.headGear === 'hood') {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.168, 16, 14), obsidianMat);
    hood.position.set(0, 0.02, -0.02);
    headGroup.add(hood);
  } else if (
    spec.headGear === 'corinthian_low' ||
    spec.headGear === 'attic_light' ||
    spec.headGear === 'corinthian_plume' ||
    spec.headGear === 'transverse_plume' ||
    spec.headGear === 'silver_plume' ||
    spec.headGear === 'horned_iron_helm' ||
    spec.headGear === 'warlord_helm' ||
    spec.headGear === 'winged_helm'
  ) {
    const helmMat =
      spec.headGear === 'silver_plume'
        ? steelMat
        : spec.headGear === 'horned_iron_helm'
          ? ironMat
          : spec.headGear === 'warlord_helm'
            ? obsidianMat
            : spec.headGear === 'winged_helm'
              ? goldMat
              : bronzeMat;

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.162, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.64),
      helmMat
    );
    dome.position.y = 0.025;
    headGroup.add(dome);

    if (spec.headGear !== 'attic_light') {
      const nose = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.04), helmMat);
      nose.position.set(0, 0.01, 0.155);
      headGroup.add(nose);

      [-1, 1].forEach((side) => {
        const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.14, 0.12), helmMat);
        cheek.position.set(side * 0.125, -0.03, 0.06);
        headGroup.add(cheek);
      });
    }

    if (
      spec.headGear === 'corinthian_plume' ||
      spec.headGear === 'silver_plume' ||
      spec.headGear === 'warlord_helm'
    ) {
      const crest = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.042, 10, 24, Math.PI * 0.95),
        spec.headGear === 'warlord_helm' ? goldMat : crimsonClothMat
      );
      crest.rotation.y = Math.PI / 2;
      crest.position.set(0, 0.11, -0.01);
      headGroup.add(crest);
    } else if (spec.headGear === 'transverse_plume') {
      // Iconic side-to-side officer crest (Hippeus)
      const crest = new THREE.Mesh(
        new THREE.TorusGeometry(0.2, 0.048, 10, 24, Math.PI),
        crimsonClothMat
      );
      crest.position.set(0, 0.12, 0);
      headGroup.add(crest);
    } else if (spec.headGear === 'horned_iron_helm' || spec.headGear === 'winged_helm') {
      [-1, 1].forEach((side) => {
        const horn = new THREE.Mesh(
          new THREE.ConeGeometry(0.038, spec.headGear === 'winged_helm' ? 0.22 : 0.18, 10),
          spec.headGear === 'winged_helm' ? goldMat : steelMat
        );
        horn.position.set(side * 0.16, 0.15, 0);
        horn.rotation.z = -side * 0.55;
        headGroup.add(horn);
      });
    }
  } else if (spec.headGear === 'laurel_crown' || spec.headGear === 'royal_crown' || spec.headGear === 'ares_crown') {
    const crownMat = spec.headGear === 'ares_crown' ? crimsonGlowMat : goldMat;
    const laurel = new THREE.Mesh(
      new THREE.TorusGeometry(0.154, spec.headGear === 'royal_crown' ? 0.028 : 0.02, 8, 24),
      crownMat
    );
    laurel.rotation.x = Math.PI / 2 - 0.15;
    laurel.position.y = 0.08;
    headGroup.add(laurel);

    if (spec.headGear === 'royal_crown' || spec.headGear === 'ares_crown') {
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.085, 6), crownMat);
        spire.position.set(Math.sin(ang) * 0.14, 0.13, Math.cos(ang) * 0.14);
        headGroup.add(spire);
      }
    }
  }

  torsoGroup.add(headGroup);

  // 4. ARMS, PAULDRONS & WEAPONS / SHIELDS
  const armOffsetX = 0.34 * sSpread * (0.92 + (mBulk - 0.8) * 0.25);

  const buildArm = (side: -1 | 1): THREE.Group => {
    const arm = new THREE.Group();
    arm.position.set(side * armOffsetX, 0.52, 0);

    const deltMat =
      spec.hasKratosTattoo && side === -1
        ? tattooMat
        : isFabricTorso
          ? torsoBaseMat
          : skinMat;
    const delt = new THREE.Mesh(new THREE.SphereGeometry(0.11 * mBulk, 14, 12), deltMat);
    arm.add(delt);

    // Pauldrons
    if (
      spec.pauldron === 'fur_pelt' ||
      (spec.pauldron === 'nordic_fur' && side === -1)
    ) {
      const pelt = new THREE.Mesh(new THREE.SphereGeometry(0.145 * mBulk, 12, 10), furMat);
      pelt.scale.set(1.22, 0.78, 1.12);
      pelt.position.set(side * 0.01, 0.05, 0);
      arm.add(pelt);
    } else if (
      spec.pauldron === 'bronze' ||
      spec.pauldron === 'twin_bronze' ||
      spec.pauldron === 'iron' ||
      spec.pauldron === 'spiked_iron' ||
      spec.pauldron === 'royal_gold' ||
      (spec.pauldron === 'obsidian_left' && side === -1) ||
      (spec.pauldron === 'golden_fleece' && side === 1)
    ) {
      const pMat =
        spec.pauldron === 'golden_fleece' || spec.pauldron === 'royal_gold'
          ? goldMat
          : spec.pauldron === 'obsidian_left' || spec.pauldron === 'spiked_iron'
            ? obsidianMat
            : spec.pauldron === 'iron'
              ? ironMat
              : bronzeMat;
      const pauldronMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.135 * mBulk, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6),
        pMat
      );
      pauldronMesh.position.y = 0.03;
      pauldronMesh.rotation.z = -side * 0.25;
      arm.add(pauldronMesh);

      if (spec.pauldron === 'spiked_iron' || spec.pauldron === 'obsidian_left') {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.14, 8), goldMat);
        spike.position.set(side * 0.09 * mBulk, 0.11, 0);
        spike.rotation.z = -side * 0.6;
        arm.add(spike);
      }
    }

    const upperArm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088 * mBulk, 0.078 * mBulk, 0.3, 12),
      spec.hasKratosTattoo && side === -1 ? tattooMat : skinMat
    );
    upperArm.position.y = -0.17;
    arm.add(upperArm);

    const forearmGroup = new THREE.Group();
    forearmGroup.position.set(0, -0.32, 0.02);
    forearmGroup.rotation.x = -0.58;

    const foreMat =
      spec.wristGear === 'golden_gauntlet'
        ? goldMat
        : spec.wristGear === 'bronze_bracer'
          ? bronzeMat
          : spec.wristGear === 'leather'
            ? leatherMat
            : skinMat;
    const forearm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075 * mBulk, 0.058 * mBulk, 0.28, 12),
      foreMat
    );
    forearm.position.y = -0.14;
    forearmGroup.add(forearm);

    if (spec.wristGear === 'iron_chains' || spec.wristGear === 'molten_chains') {
      const chainMat = spec.wristGear === 'molten_chains' ? crimsonGlowMat : ironMat;
      for (let c = 0; c < 3; c++) {
        const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.072 * mBulk, 0.015, 8, 16), chainMat);
        wrap.rotation.x = Math.PI / 2;
        wrap.position.y = -0.09 - c * 0.06;
        forearmGroup.add(wrap);
      }
    }

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.056 * mBulk, 10, 8), skinMat);
    hand.position.y = -0.29;
    forearmGroup.add(hand);

    const weaponMats = {
      wood: woodMat,
      iron: ironMat,
      bronze: bronzeMat,
      gold: goldMat,
      crimsonGlow: crimsonGlowMat,
      frostSteel: frostSteelMat,
      olympusGlow: olympusGlowMat,
    };

    if (side === 1 && spec.rightWeapon !== 'none') {
      const weap = buildWeaponMesh(spec.rightWeapon, weaponMats);
      weap.position.set(0, -0.31, 0.04);
      weap.rotation.x = Math.PI * 0.44;
      forearmGroup.add(weap);
    }

    if (side === -1) {
      if (spec.leftWeapon !== 'none') {
        const weap = buildWeaponMesh(spec.leftWeapon, weaponMats);
        weap.position.set(0, -0.31, 0.04);
        weap.rotation.x = Math.PI * 0.44;
        forearmGroup.add(weap);
      }
      if (spec.leftShield !== 'none') {
        const shield = buildShieldMesh(spec.leftShield, {
          wood: woodMat,
          bronze: bronzeMat,
          gold: goldMat,
          lambdaMat,
          gildedLambdaMat,
          lionMat,
          guardianMat,
          iron: ironMat,
          crimsonCloth: crimsonClothMat,
        });
        shield.position.set(-0.1 * mBulk, -0.15, 0.09);
        shield.rotation.y = -Math.PI * 0.42;
        forearmGroup.add(shield);
      }
    }

    arm.add(forearmGroup);
    arm.rotation.z = side * 0.14;
    return arm;
  };

  const leftArmGroup = buildArm(-1);
  const rightArmGroup = buildArm(1);
  torsoGroup.add(leftArmGroup);
  torsoGroup.add(rightArmGroup);

  root.add(torsoGroup);

  root.scale.setScalar(spec.heightScale);
  root.position.y = PLINTH_TOP_Y;

  if (castShadow) {
    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }

  let auraRing: THREE.Mesh | null = null;
  if (spec.auraTier !== 'none') {
    const auraMat =
      spec.auraTier === 'molten'
        ? crimsonGlowMat
        : spec.auraTier === 'frost'
          ? frostSteelMat
          : spec.auraTier === 'ember'
            ? new THREE.MeshStandardMaterial({
                color: 0xd49a45,
                emissive: 0xa64112,
                emissiveIntensity: 0.9,
                roughness: 0.3,
                metalness: 0.5,
              })
            : bronzeMat;

    auraRing = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.018, 10, 48), auraMat);
    auraRing.rotation.x = Math.PI / 2;
    auraRing.position.y = PLINTH_TOP_Y + 0.018;
  }

  return {
    root,
    torsoGroup,
    headGroup,
    leftArmGroup,
    rightArmGroup,
    auraRing,
  };
}

export function disposeObject3D(obj: THREE.Object3D): void {
  const seenGeos = new Set<THREE.BufferGeometry>();
  const seenMats = new Set<THREE.Material>();
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry && !seenGeos.has(mesh.geometry)) {
      seenGeos.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of list) {
        if (!seenMats.has(m)) {
          seenMats.add(m);
          const std = m as THREE.MeshStandardMaterial;
          std.map?.dispose();
          std.bumpMap?.dispose();
          m.dispose();
        }
      }
    }
  });
}
