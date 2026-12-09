/**
 * THE GENESIS OF LIFE — 3D Materials & Shader Library
 * Physically based biological materials with subsurface sheen,
 * iridescence, translucent embryonic ectoderm, vascularity, and
 * clean clinical schematic finishes.
 */

import * as THREE from 'three';

export class MaterialLibrary {
  constructor() {
    this.materials = new Map();
    this.initCommonMaterials();
  }

  initCommonMaterials() {
    // 1. Oocyte Cytoplasm (Vitellus) — Deep warm golden-amber with bio-translucency
    this.materials.set('oocyteCytoplasm', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffbe3b'),
      emissive: new THREE.Color('#d97706'),
      emissiveIntensity: 0.22,
      roughness: 0.32,
      metalness: 0.02,
      clearcoat: 0.5,
      clearcoatRoughness: 0.22,
      sheen: 0.6,
      sheenColor: new THREE.Color('#fef08a'),
      transparent: true,
      opacity: 0.86
    }));

    // 2. Zona Pellucida — Translucent, iridescent glycoprotein shell
    this.materials.set('zonaPellucida', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e0f2fe'),
      emissive: new THREE.Color('#38bdf8'),
      emissiveIntensity: 0.14,
      roughness: 0.1,
      metalness: 0.02,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
      iridescence: 0.85,
      iridescenceIOR: 1.35,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide
    }));

    // 3. Hardened Zona (Post-fertilization cortical block to polyspermy)
    this.materials.set('hardenedZona', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fed7aa'),
      emissive: new THREE.Color('#f59e0b'),
      emissiveIntensity: 0.35,
      roughness: 0.18,
      clearcoat: 0.7,
      iridescence: 0.5,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      side: THREE.DoubleSide
    }));

    // 4. Corona Radiata Cells — Soft cumulus granulosa mantle
    this.materials.set('coronaCell', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fde68a'),
      emissive: new THREE.Color('#ca8a04'),
      emissiveIntensity: 0.22,
      roughness: 0.45,
      sheen: 0.5,
      sheenColor: new THREE.Color('#fffbeb'),
      transparent: true,
      opacity: 0.85
    }));

    // 5. Sperm Head — Streamlined pearlescent with subtle iridescence
    this.materials.set('spermHead', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f8fafc'),
      emissive: new THREE.Color('#38bdf8'),
      emissiveIntensity: 0.3,
      roughness: 0.2,
      metalness: 0.08,
      clearcoat: 0.8
    }));

    // 6. Sperm Tail / Flagellum — Luminous trailing filament
    this.materials.set('spermTail', new THREE.LineBasicMaterial({
      color: new THREE.Color('#38bdf8'),
      transparent: true,
      opacity: 0.9
    }));

    // 7. Ovary Tissue — Organic coral-peach cortex with velvety sheen
    this.materials.set('ovaryTissue', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e26d82'),
      emissive: new THREE.Color('#6b102c'),
      emissiveIntensity: 0.22,
      roughness: 0.52,
      metalness: 0.02,
      sheen: 0.7,
      sheenColor: new THREE.Color('#fbcfe8'),
      clearcoat: 0.2,
      clearcoatRoughness: 0.45
    }));

    // 8. Fallopian Fimbriae & Tubal Mucosa — Undulating rose-coral velvet fringes
    this.materials.set('fimbriaeTissue', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f47292'),
      emissive: new THREE.Color('#881337'),
      emissiveIntensity: 0.18,
      roughness: 0.42,
      sheen: 0.8,
      sheenColor: new THREE.Color('#ffe4e6'),
      clearcoat: 0.25,
      side: THREE.DoubleSide
    }));

    // 9. Endometrial Wall — Rich vascularized uterine lining
    this.materials.set('endometriumWall', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#a81f47'),
      emissive: new THREE.Color('#4c0519'),
      emissiveIntensity: 0.28,
      roughness: 0.5,
      sheen: 0.65,
      sheenColor: new THREE.Color('#fda4af'),
      clearcoat: 0.2,
      side: THREE.DoubleSide
    }));

    // 10. Menstrual Blood / Shedding Endometrial Tissue
    this.materials.set('mensesBlood', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9f1239'),
      emissive: new THREE.Color('#e11d48'),
      emissiveIntensity: 0.35,
      roughness: 0.22,
      clearcoat: 0.6,
      transparent: true,
      opacity: 0.9
    }));

    // 11. Morula & Blastomere Cells — Translucent pearlescent golden-ivory cells
    this.materials.set('blastomere', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fef3c7'),
      emissive: new THREE.Color('#d97706'),
      emissiveIntensity: 0.16,
      roughness: 0.22,
      clearcoat: 0.65,
      clearcoatRoughness: 0.15,
      sheen: 0.45,
      sheenColor: new THREE.Color('#fffbeb')
    }));

    // 12. Inner Cell Mass (ICM) — Pluripotent cyan-emerald stem cells
    this.materials.set('innerCellMass', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#38bdf8'),
      emissive: new THREE.Color('#0284c7'),
      emissiveIntensity: 0.42,
      roughness: 0.25,
      clearcoat: 0.6,
      sheen: 0.5,
      sheenColor: new THREE.Color('#bae6fd')
    }));

    // 13. Trophoblast Shell — Translucent epithelial trophoblast layer
    this.materials.set('trophoblastCell', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#bae6fd'),
      emissive: new THREE.Color('#3b82f6'),
      emissiveIntensity: 0.18,
      roughness: 0.22,
      clearcoat: 0.7,
      iridescence: 0.4,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      side: THREE.DoubleSide
    }));

    // 14. Beating Heart Tube / Myocardium — Luminous vascular crimson
    this.materials.set('heartMuscle', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f43f5e'),
      emissive: new THREE.Color('#e11d48'),
      emissiveIntensity: 0.65,
      roughness: 0.28,
      clearcoat: 0.55,
      sheen: 0.5,
      sheenColor: new THREE.Color('#fda4af')
    }));

    // 15. Somites — Segmented paraxial mesodermal blocks
    this.materials.set('somiteBead', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fed7aa'),
      emissive: new THREE.Color('#ea580c'),
      emissiveIntensity: 0.22,
      roughness: 0.35,
      clearcoat: 0.3
    }));

    // 16. Neural Tube — Violet-indigo developing CNS
    this.materials.set('neuralTube', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#c084fc'),
      emissive: new THREE.Color('#7e22ce'),
      emissiveIntensity: 0.42,
      roughness: 0.3,
      clearcoat: 0.4
    }));

    // 17. Retinal Eye Pigment — Deep glossy optic melanin cup
    this.materials.set('retinalEye', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0f172a'),
      emissive: new THREE.Color('#1e1b4b'),
      emissiveIntensity: 0.15,
      roughness: 0.08,
      metalness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05
    }));

    // 18. Embryo Skin (Opaque/Soft Subsurface for limbs, face details)
    this.materials.set('embryoSkin', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fecdd3'),
      emissive: new THREE.Color('#e11d48'),
      emissiveIntensity: 0.14,
      roughness: 0.38,
      metalness: 0.02,
      clearcoat: 0.35,
      clearcoatRoughness: 0.3,
      sheen: 0.75,
      sheenColor: new THREE.Color('#fff1f2')
    }));

    // 18B. Embryo Translucent Ectoderm (warm luminous tissue revealing internal heart, brain & somites!)
    this.materials.set('embryoTranslucentSkin', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffd6dd'),
      emissive: new THREE.Color('#f43f5e'),
      emissiveIntensity: 0.2,
      roughness: 0.3,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
      sheen: 0.85,
      sheenColor: new THREE.Color('#fff1f2'),
      transparent: true,
      opacity: 0.56,
      depthWrite: false
    }));

    // 19. Transparent Amniotic Sac — Crystal-clear iridescent fluid membrane
    this.materials.set('amnioticSac', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#7dd3fc'),
      emissive: new THREE.Color('#0284c7'),
      emissiveIntensity: 0.16,
      roughness: 0.05,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.95,
      iridescenceIOR: 1.33,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: THREE.DoubleSide
    }));

    // 20. Umbilical Cord — Translucent Wharton's jelly sheath
    this.materials.set('umbilicalCord', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fda4af'),
      emissive: new THREE.Color('#9f1239'),
      emissiveIntensity: 0.14,
      roughness: 0.25,
      clearcoat: 0.65,
      transparent: true,
      opacity: 0.58,
      depthWrite: false
    }));

    // 21. Yolk Sac — Warm luminous vascularized nutrient vesicle
    this.materials.set('yolkSac', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fde047'),
      emissive: new THREE.Color('#ca8a04'),
      emissiveIntensity: 0.28,
      roughness: 0.32,
      clearcoat: 0.4,
      sheen: 0.5,
      sheenColor: new THREE.Color('#fef9c3'),
      transparent: true,
      opacity: 0.82
    }));

    // 22. Brain Vesicles (translucent glowing cephalic neural tissue)
    this.materials.set('brainVesicle', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ddd6fe'),
      emissive: new THREE.Color('#9333ea'),
      emissiveIntensity: 0.35,
      roughness: 0.3,
      clearcoat: 0.4,
      transparent: true,
      opacity: 0.85
    }));

    // 23. Hepatic (Liver) Prominence
    this.materials.set('liverTissue', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9f1239'),
      emissive: new THREE.Color('#881337'),
      emissiveIntensity: 0.28,
      roughness: 0.38,
      clearcoat: 0.35
    }));

    // 24. Ectoderm / Mesoderm / Endoderm / Notochord (Week 3 Gastrulation)
    this.materials.set('ectoderm', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0ea5e9'),
      emissive: new THREE.Color('#0284c7'),
      emissiveIntensity: 0.28,
      roughness: 0.3,
      clearcoat: 0.5,
      side: THREE.DoubleSide
    }));

    this.materials.set('mesoderm', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f43f5e'),
      emissive: new THREE.Color('#be123c'),
      emissiveIntensity: 0.28,
      roughness: 0.35,
      clearcoat: 0.35,
      side: THREE.DoubleSide
    }));

    this.materials.set('endoderm', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#facc15'),
      emissive: new THREE.Color('#ca8a04'),
      emissiveIntensity: 0.24,
      roughness: 0.38,
      clearcoat: 0.3,
      side: THREE.DoubleSide
    }));

    this.materials.set('notochord', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#34d399'),
      emissive: new THREE.Color('#059669'),
      emissiveIntensity: 0.5,
      roughness: 0.25,
      clearcoat: 0.5
    }));

    // 25. Clean Textbook Clinical Schematic Materials (for Separated Two-Tract Gamete Pathway)
    this.materials.set('clinicalTractOuter', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#94a3b8'),
      emissive: new THREE.Color('#1e293b'),
      emissiveIntensity: 0.22,
      roughness: 0.25,
      clearcoat: 0.65,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide
    }));

    this.materials.set('clinicalMaleOrgan', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#60a5fa'),
      emissive: new THREE.Color('#1d4ed8'),
      emissiveIntensity: 0.28,
      roughness: 0.35,
      clearcoat: 0.45,
      transparent: true,
      opacity: 0.72
    }));

    this.materials.set('clinicalDuct', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#38bdf8'),
      emissive: new THREE.Color('#0284c7'),
      emissiveIntensity: 0.55,
      roughness: 0.22,
      clearcoat: 0.7
    }));

    this.materials.set('prostateGland', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fbbf24'),
      emissive: new THREE.Color('#b45309'),
      emissiveIntensity: 0.28,
      roughness: 0.4,
      clearcoat: 0.35,
      transparent: true,
      opacity: 0.8
    }));

    this.materials.set('vasDeferens', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#c084fc'),
      emissive: new THREE.Color('#7e22ce'),
      emissiveIntensity: 0.38,
      roughness: 0.3,
      clearcoat: 0.4
    }));

    this.materials.set('uterineCavity', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#be123c'),
      emissive: new THREE.Color('#881337'),
      emissiveIntensity: 0.25,
      roughness: 0.48,
      clearcoat: 0.25,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      side: THREE.DoubleSide
    }));

    this.materials.set('cervicalMucus', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e0f2fe'),
      emissive: new THREE.Color('#38bdf8'),
      emissiveIntensity: 0.35,
      roughness: 0.1,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.55,
      depthWrite: false
    }));

    this.materials.set('chorionicVilli', new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#be123c'),
      emissive: new THREE.Color('#9f1239'),
      emissiveIntensity: 0.28,
      roughness: 0.45,
      sheen: 0.6,
      sheenColor: new THREE.Color('#fda4af')
    }));
  }

  get(name) {
    if (!this.materials.has(name)) {
      console.warn(`Material '${name}' not found, falling back to default.`);
      return new THREE.MeshStandardMaterial({ color: '#ffffff' });
    }
    return this.materials.get(name);
  }
}
