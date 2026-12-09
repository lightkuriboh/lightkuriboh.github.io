/**
 * THE GENESIS OF LIFE — Comprehensive Medical & Embryological Dataset
 * Contains clinical data, anatomical structures, timeline markers,
 * hormonal balances, camera presets, and interactive 3D hotspot coordinates.
 */

export const STAGES_DATA = [
  {
    id: 'ovulation',
    index: 0,
    branch: 'pregnancy',
    title: 'Ovarian Ovulation',
    subtitle: 'The Release of the Mature Oocyte',
    timelineLabel: 'Day 14',
    dayRange: 'Day 14 (Mid-Cycle)',
    scale: '~120 µm (Cellular)',
    durationMs: 13000,
    heartbeatBpm: 0,
    category: 'Gamete Genesis',
    summary: 'Under the peak surge of Luteinizing Hormone (LH), the dominant Graafian follicle ruptures through the ovarian cortex, ejecting a secondary oocyte surrounded by the radiating mantle of follicular cells.',
    narrative: `Every month, inside the ovary, several primordial follicles mature under the influence of Follicle-Stimulating Hormone (FSH). By Day 14 of a standard 28-day cycle, a single dominant <strong>Graafian follicle</strong> balloons to nearly 20 mm in diameter.
    
    A sudden surge in <strong>Luteinizing Hormone (LH)</strong> triggers the release of proteolytic enzymes that weaken the ovarian capsule. The follicle bursts, discharging the <strong>secondary oocyte</strong> suspended in fluid.
    
    Surrounding the egg is the gelatinous glycoprotein shell—the <strong>Zona Pellucida</strong>—and an outer corona of nutrient-supplying follicular cells called the <strong>Corona Radiata</strong>. Gently sweeping over the ovary are the ciliated finger-like <strong>fimbriae</strong> of the fallopian tube, creating a hydrodynamic vortex to draw the egg into the ampulla.`,
    stats: [
      { label: 'Egg Diameter', value: '120 µm', highlight: 'highlight-cyan' },
      { label: 'Viable Window', value: '12 – 24 Hrs', highlight: 'highlight-rose' },
      { label: 'Cellular Stage', value: 'Metaphase II', highlight: 'highlight-amber' },
      { label: 'LH Surge Peak', value: '~40 mIU/mL', highlight: 'highlight-emerald' }
    ],
    hormones: [
      { name: 'LH (Luteinizing Hormone)', level: '98%', color: '#ff2a70' },
      { name: 'FSH (Follicle-Stimulating)', level: '65%', color: '#a855f7' },
      { name: 'Estrogen (Estradiol)', level: '85%', color: '#00f0ff' },
      { name: 'Progesterone', level: '15%', color: '#ffaa00' }
    ],
    structures: [
      { name: 'Graafian Follicle', desc: 'Mature ovarian follicle ready to rupture' },
      { name: 'Secondary Oocyte', desc: 'The female gamete arrested in metaphase II' },
      { name: 'Zona Pellucida', desc: 'Protective thick glycoprotein coat' },
      { name: 'Corona Radiata', desc: 'Outer crown of nourishing granulosa cells' },
      { name: 'Fimbriae', desc: 'Ciliated fringes creating fluid currents' }
    ],
    clinicalFact: 'The human egg is one of the largest single cells in the human body—large enough to be barely visible to the naked eye, roughly the diameter of a period mark at the end of a sentence.',
    camera: {
      position: { x: 2.2, y: 1.8, z: 22 },
      target: { x: 2.0, y: 0.2, z: 0 },
      fov: 44
    },
    annotations: [
      { id: 'follicle', label: 'Rupturing Graafian Follicle', pos: [-1.7, 1.4, 0.7] },
      { id: 'oocyte', label: 'Cumulus-Oocyte Complex', pos: [1.6, 1.0, 0.7] },
      { id: 'fimbriae', label: 'Sweeping Ciliated Fimbriae', pos: [4.0, -0.4, 0.4] }
    ]
  },

  {
    id: 'menstruation',
    index: 1,
    branch: 'menstruation',
    title: 'The Menstrual Cycle',
    subtitle: 'Alternate Fate: No Fertilization Occurs',
    timelineLabel: 'Days 15–28',
    dayRange: 'Days 15 – 28 & Menses',
    scale: 'Organ Scale (~7 cm)',
    durationMs: 13000,
    heartbeatBpm: 0,
    category: 'Endometrial Reset',
    summary: 'When no viable sperm fertilizes the oocyte within 24 hours, the unfertilized egg naturally degenerates. The corpus luteum withers, progesterone drops abruptly, and the uterine lining is shed as menses.',
    narrative: `If fertilization does not take place within 12 to 24 hours after ovulation, the delicate oocyte autolyses and is quietly absorbed in the fallopian tube.
    
    Without an embryonic signal (hCG), the empty follicle that had formed the <strong>Corpus Luteum</strong> can no longer be sustained. It degenerates into a pale, fibrous scar tissue called the <strong>Corpus Albicans</strong>.
    
    This regression triggers a dramatic collapse in circulating <strong>Progesterone and Estrogen</strong>. Deprived of hormonal support, the coiled spiral arteries of the uterine endometrium undergo intense vasoconstrictive spasms.
    
    Ischemia follows: the functional layer (<strong>Stratum Functionale</strong>) necrosis and peels away from the deeper basal layer. Rhythmic uterine contractions flush out the tissue fragments and blood in the process known as <strong>Menstruation (Menses)</strong>, resetting the reproductive system for another monthly cycle.`,
    stats: [
      { label: 'Egg Lifespan', value: '< 24 Hours', highlight: 'highlight-rose' },
      { label: 'Endometrial Loss', value: '30 – 50 mL', highlight: 'highlight-amber' },
      { label: 'Luteal Degeneration', value: 'Corpus Albicans', highlight: 'highlight-cyan' },
      { label: 'Progesterone Drop', value: '-85% Fall', highlight: 'highlight-rose' }
    ],
    hormones: [
      { name: 'Progesterone', level: '8%', color: '#ff2a70' },
      { name: 'Estrogen', level: '12%', color: '#00f0ff' },
      { name: 'LH / FSH', level: '10%', color: '#a855f7' },
      { name: 'hCG Signal', level: '0% (Absent)', color: '#64748b' }
    ],
    structures: [
      { name: 'Corpus Albicans', desc: 'Fibrous scar of the regressed corpus luteum' },
      { name: 'Stratum Functionale', desc: 'Shedding superficial layer of the endometrium' },
      { name: 'Spiral Arteries', desc: 'Coiled vessels undergoing vasospasm and menses' },
      { name: 'Cervical Canal', desc: 'Exit pathway for menstrual flow' }
    ],
    clinicalFact: 'Menstrual blood does not clot like normal blood because the uterine lining releases a high concentration of plasmin, an enzyme that dissolves fibrin meshes.',
    camera: {
      position: { x: 1.8, y: 1.6, z: 24 },
      target: { x: 1.4, y: 0.0, z: 0 },
      fov: 45
    },
    annotations: [
      { id: 'corpus_albicans', label: 'Corpus Albicans (Regressing Scar)', pos: [-5.7, 3.0, 0.85] },
      { id: 'degen_egg', label: 'Degenerating Oocyte', pos: [-3.4, 3.7, 0.3] },
      { id: 'shedding_wall', label: 'Stratum Functionale Shedding', pos: [0.4, 0.8, 0.2] },
      { id: 'cervix_exit', label: 'Cervical Canal (Menses Exit)', pos: [0.4, -3.6, 0.1] }
    ]
  },

  {
    id: 'intercourse',
    index: 2,
    branch: 'pregnancy',
    title: 'Gamete Pathways & Insemination',
    subtitle: 'Male & Female Reproductive Tracts (Clinical Schematic)',
    timelineLabel: 'Insemination',
    dayRange: 'Day 14 (Hour 0)',
    scale: 'Pelvic Anatomy (~15 cm)',
    durationMs: 15000,
    heartbeatBpm: 0,
    category: 'Gamete Transport & Insemination',
    summary: 'Separated clinical diagrams trace sperm emission through the male ductal system, followed by insemination transfer into the posterior vaginal fornix where motile sperm enter the external cervical os and ascend the uterine cavity.',
    narrative: `<strong>1. Male Reproductive Pathway (Emission & Transport):</strong>
    Mature spermatozoa stored in the paired <strong>testes and epididymides</strong> are propelled by smooth-muscle peristalsis up the ascending <strong>vasa deferentia</strong>.
    
    At the pelvic junction, the <strong>seminal vesicles</strong> contribute fructose-rich alkaline fluid (~65% of volume) and the <strong>prostate gland</strong> contributes buffering enzymes and zinc (~30% of volume), combining in the ejaculatory duct before traveling down the <strong>urethral pathway</strong>.
    
    <strong>2. Intercourse & Insemination (Gamete Transfer):</strong>
    Through intercourse and insemination, seminal fluid is deposited at the upper vaginal vault (<strong>posterior fornix</strong>), creating a protective alkaline reservoir directly adjacent to the cervix.
    
    <strong>3. Female Internal Tract (Cervical Entry & Uterine Ascent):</strong>
    Within 90 seconds, vigorous spermatozoa swim out of the fornix pool, thread through receptive mid-cycle <strong>cervical mucus (spinnbarkeit)</strong> inside the <strong>external cervical os</strong>, cross the uterine cavity, and enter the bilateral <strong>fallopian tubal ostia</strong> toward the ovulated egg.`,
    stats: [
      { label: 'Sperm Released', value: '200 – 300 Million', highlight: 'highlight-cyan' },
      { label: 'Cervical Entry Time', value: '< 90 Seconds', highlight: 'highlight-emerald' },
      { label: 'Alkaline Reservoir', value: 'Posterior Fornix', highlight: 'highlight-amber' },
      { label: 'Cervical Barrier', value: 'Spinnbarkeit Mucus', highlight: 'highlight-rose' }
    ],
    hormones: [
      { name: 'Sympathetic Emission Reflex', level: '100%', color: '#38bdf8' },
      { name: 'Estrogen (Receptive Cervical Mucus)', level: '92%', color: '#ff2a70' },
      { name: 'Oxytocin & Prostaglandins', level: '88%', color: '#ffaa00' }
    ],
    structures: [
      { name: 'Paired Testes & Epididymides', desc: 'Site of spermatogenesis and sperm maturation' },
      { name: 'Vas Deferens & Prostate', desc: 'Ductal transport and seminal fluid glands' },
      { name: 'Posterior Fornix', desc: 'Upper vaginal vault where sperm pool prior to cervical entry' },
      { name: 'External Cervical Os', desc: 'Mucus-lined gateway into the uterine cavity' },
      { name: 'Uterus & Fallopian Tubes', desc: 'Internal pathway guiding sperm toward the ampulla' }
    ],
    clinicalFact: 'At mid-cycle ovulation, high estrogen transforms thick cervical mucus into thin, aligned micro-channels ("spinnbarkeit") that filter out abnormal sperm while guiding healthy motile sperm upward.',
    camera: {
      position: { x: 2.8, y: 0.6, z: 27.5 },
      target: { x: 2.5, y: 0.2, z: 0 },
      fov: 45
    },
    annotations: [
      { id: 'male_testes', label: 'Testes & Epididymides', pos: [-8.2, -2.5, 0.2] },
      { id: 'vas_prostate', label: 'Vas Deferens & Prostate', pos: [-6.3, 1.0, 0.2] },
      { id: 'cervical_os', label: 'External Cervical Os', pos: [5.4, -1.2, 0.2] },
      { id: 'uterine_ascent', label: 'Uterine Cavity Ascent', pos: [5.4, 1.6, 0.2] },
      { id: 'fallopian_ostia', label: 'Fallopian Tube Entry', pos: [7.8, 2.2, 0.2] }
    ]
  },

  {
    id: 'odyssey',
    index: 3,
    branch: 'pregnancy',
    title: 'The Sperm Odyssey',
    subtitle: 'Navigating the Cervix, Uterus & Tube',
    timelineLabel: 'Hours 1–24',
    dayRange: 'Day 14 – 15',
    scale: '~50 µm (Sperm Head ~5 µm)',
    durationMs: 13000,
    heartbeatBpm: 0,
    category: 'Cellular Migration',
    summary: 'Millions of sperm face an epic gauntlet: cervical crypts, resident immune leukocytes, and a long swim across the uterine cavity. Only a few hundred survive to reach the fallopian tube.',
    narrative: `The sperm swim upwards using their helical flagellar motor, but they are also propelled by rhythmic <strong>uterine contractions</strong> stimulated by seminal prostaglandins and maternal oxytocin.
    
    During their 15 to 20 cm passage, the sperm undergo <strong>Capacitation</strong>: a biochemical maturation where maternal uterine secretions strip away protective cholesterol and glycoprotein coatings from the sperm's acrosomal cap.
    
    Capacitation triggers a rush of calcium ions into the sperm, causing <strong>Hyperactivation</strong>: flagellar movement switches from smooth symmetry into violent, high-amplitude whip-like lashing.
    
    Guidance is governed by both <strong>Thermotaxis</strong> (the fertilization ampulla is ~1.5°C warmer than the tube entrance) and <strong>Chemotaxis</strong> (sperm sense picomolar gradients of progesterone released by the egg). Out of hundreds of millions, fewer than <strong>200 to 500 sperm</strong> reach the ampulla!`,
    stats: [
      { label: 'Starting Swarm', value: '300,000,000', highlight: 'highlight-rose' },
      { label: 'Surviving at Ampulla', value: '~200 – 500', highlight: 'highlight-emerald' },
      { label: 'Swimming Speed', value: '2 – 3 mm/min', highlight: 'highlight-cyan' },
      { label: 'Capacitation Time', value: '5 – 7 Hours', highlight: 'highlight-amber' }
    ],
    hormones: [
      { name: 'Progesterone (Chemotaxis)', level: '45%', color: '#ffaa00' },
      { name: 'Estrogen', level: '70%', color: '#ff2a70' },
      { name: 'Uterine Cilia Activity', level: '90%', color: '#00f0ff' }
    ],
    structures: [
      { name: 'Sperm Head & Acrosome', desc: 'Packs 23 paternal chromosomes capped with digestive enzymes' },
      { name: 'Mitochondrial Sheath', desc: 'Spiraled ATP powerhouses fueling flagellar strokes' },
      { name: 'Flagellum (Tail)', desc: '9+2 microtubule axoneme generating propulsion' },
      { name: 'Fallopian Isthmus', desc: 'Narrow sphincter acting as a sperm reservoir' }
    ],
    clinicalFact: 'Capacitation is essential: an uncapacitated sperm cannot penetrate the egg even if placed directly onto its surface, acting as a natural safety lock against premature enzyme release.',
    camera: {
      position: { x: 1.5, y: 1.5, z: 22 },
      target: { x: 1.2, y: 0.2, z: 0 },
      fov: 45
    },
    annotations: [
      { id: 'capacitated_sperm', label: 'Capacitating Hyperactive Sperm', pos: [-2.2, -0.4, 0.4] },
      { id: 'tubal_cilia', label: 'Ciliated Mucosal Plicae', pos: [2.2, -2.4, 0.2] },
      { id: 'chemo_gradient', label: 'Progesterone Chemotaxis Gradient', pos: [9.5, 2.8, 0.3] }
    ]
  },

  {
    id: 'fertilization',
    index: 4,
    branch: 'pregnancy',
    title: 'Meeting & Fertilization',
    subtitle: 'Acrosome Reaction, Calcium Wave & Zygote',
    timelineLabel: 'Fertilization',
    dayRange: 'Day 0 (Conception)',
    scale: '~120 µm (Cellular)',
    durationMs: 14500,
    heartbeatBpm: 0,
    category: 'Syngamy & Conception',
    summary: 'The sperm binds to ZP3 receptors, triggering the acrosome reaction. Upon membrane fusion, a radiant calcium wave sweeps the oocyte, permanently blocking polyspermy and creating the diploid Zygote.',
    narrative: `Surrounding the egg, surviving sperm dig through the corona radiata. When the first sperm touches the <strong>Zona Pellucida</strong>, its membrane binds specifically to <strong>ZP3 glycoproteins</strong>.
    
    This activates the <strong>Acrosome Reaction</strong>: the tip of the sperm bursts open, releasing hyaluronidase and acrosin to melt a microscopic tunnel through the glassy zona.
    
    The sperm's plasma membrane fuses with the egg's <strong>Oolemma</strong>. The moment fusion occurs, an explosive wave of intracellular <strong>free calcium ions (Ca²⁺)</strong> spreads across the egg within seconds!
    
    This triggers the <strong>Cortical Reaction</strong>: thousands of cortical granules beneath the egg surface fuse with the plasma membrane, releasing enzymes into the perivitelline space that chemically crosslink the zona pellucida—the <strong>permanent block to polyspermy</strong>.
    
    The egg completes its second meiotic division, casting off the second polar body. The paternal and maternal pronuclei unite (<strong>Syngamy</strong>) to create a unique 46-chromosome diploid <strong>Zygote</strong>!`,
    stats: [
      { label: 'Winning Sperm', value: '1 of 300,000,000', highlight: 'highlight-emerald' },
      { label: 'Polyspermy Block', value: 'Cortical Hardening', highlight: 'highlight-cyan' },
      { label: 'Chromosome Count', value: '46 (23 + 23)', highlight: 'highlight-amber' },
      { label: 'Genome Status', value: 'Unique Individual', highlight: 'highlight-rose' }
    ],
    hormones: [
      { name: 'Intracellular Ca²⁺ Surge', level: '100%', color: '#00f0ff' },
      { name: 'Oocyte Metabolism Activation', level: '95%', color: '#ffaa00' },
      { name: 'Meiosis II Completion', level: '100%', color: '#00f59b' }
    ],
    structures: [
      { name: 'Acrosomal Cap', desc: 'Enzymatic drill digesting the zona pellucida' },
      { name: 'Cortical Granules', desc: 'Vesicles discharging enzymes to block other sperm' },
      { name: 'Male & Female Pronuclei', desc: 'Haploid sets of 23 chromosomes uniting' },
      { name: 'Second Polar Body', desc: 'Extruded excess maternal haploid DNA' }
    ],
    clinicalFact: 'The calcium wave triggered at fertilization is so intense that in laboratory fluorescence microscopy it produces a luminous flash called the "zinc spark" as billions of zinc atoms are expelled.',
    camera: {
      position: { x: 1.4, y: 1.0, z: 16.5 },
      target: { x: 1.1, y: 0.0, z: 0 },
      fov: 42
    },
    annotations: [
      { id: 'fusion_point', label: 'Acrosome Reaction & Fusion Site', pos: [2.4, 1.75, 1.0] },
      { id: 'calcium_wave', label: 'Pronuclear Syngamy & Ca²⁺ Wave', pos: [0, 0, 0.4] },
      { id: 'polar_body', label: 'Second Polar Body', pos: [-1.9, -1.55, 0.9] }
    ]
  },

  {
    id: 'cleavage',
    index: 5,
    branch: 'pregnancy',
    title: 'Cleavage & The Morula',
    subtitle: 'Mitotic Divisions Inside the Shell',
    timelineLabel: 'Days 1–4',
    dayRange: 'Days 1 – 4 Post-Fertilization',
    scale: '~120 µm (Cellular)',
    durationMs: 13000,
    heartbeatBpm: 0,
    category: 'Embryonic Mitosis',
    summary: 'The single-cell zygote undergoes rapid mitotic divisions (cleavage) within the rigid zona pellucida without increasing in total volume, creating 2, 4, 8 cells and ultimately the compacted mulberry-like Morula.',
    narrative: `Roughly 30 hours after fertilization, the zygote completes its first mitotic division, splitting into two equal daughter cells called <strong>Blastomeres</strong>.
    
    Subsequent divisions occur rapidly:
    • <strong>Day 1 (~30h):</strong> 2-Cell Stage
    • <strong>Day 2 (~40-50h):</strong> 4-Cell Stage
    • <strong>Day 3 (~72h):</strong> 8-Cell Stage
    
    Crucially, because the embryo remains encased within the inextensible glycoprotein cage of the <strong>Zona Pellucida</strong>, the overall diameter does not grow. With each division, individual cells become progressively smaller.
    
    At the 8-cell stage, the blastomeres undergo <strong>Compaction</strong>: their loose spherical shapes flatten against one another, forming tight intercellular junctions.
    
    By Day 4, the embryo consists of 16 to 32 compacted cells and resembles a solid mulberry fruit—the <strong>Morula</strong>—as gentle ciliary currents and tubal muscular peristalsis propel it into the uterine horn.`,
    stats: [
      { label: 'Cell Count', value: '16 – 32 Cells', highlight: 'highlight-cyan' },
      { label: 'Total Diameter', value: '120 µm (Constant)', highlight: 'highlight-amber' },
      { label: 'Cell Pluripotency', value: 'Totipotent', highlight: 'highlight-emerald' },
      { label: 'Tubal Transit', value: 'Journey to Uterus', highlight: 'highlight-rose' }
    ],
    hormones: [
      { name: 'Progesterone (Tube Relaxation)', level: '60%', color: '#ffaa00' },
      { name: 'Embryonic Genome Activation', level: '75%', color: '#00f0ff' }
    ],
    structures: [
      { name: 'Blastomeres', desc: 'Rapidly dividing totipotent embryonic cells' },
      { name: 'Compacted Morula', desc: 'Solid sphere of 16-32 tightly glued cells' },
      { name: 'Intact Zona Pellucida', desc: 'Prevents ectopic tubal adhesion before the uterus' }
    ],
    clinicalFact: 'Until the 8-cell stage, every single blastomere is totipotent—meaning any isolated cell could theoretically form a complete human being, the biological origin of identical (monozygotic) twins!',
    camera: {
      position: { x: 1.2, y: 1.2, z: 14.5 },
      target: { x: 1.0, y: 0.0, z: 0 },
      fov: 42
    },
    annotations: [
      { id: 'morula_sphere', label: 'Dividing Blastomeres → Morula', pos: [0, 0, 0.6] },
      { id: 'zona_shell', label: 'Constant-Diameter Zona Pellucida', pos: [2.3, 1.9, 0] }
    ]
  },

  {
    id: 'blastocyst',
    index: 6,
    branch: 'pregnancy',
    title: 'Blastocyst & Hatching',
    subtitle: 'Cavitation & Breaking Free from the Shell',
    timelineLabel: 'Days 5–6',
    dayRange: 'Days 5 – 6 Post-Fertilization',
    scale: '~150 µm (Cellular)',
    durationMs: 13000,
    heartbeatBpm: 0,
    category: 'Lineage Differentiation',
    summary: 'Fluid accumulates inside the morula to create the blastocoel cavity. Cells differentiate into the outer trophoblast and the inner cell mass, and the blastocyst hatches out of the zona pellucida.',
    narrative: `Around Day 5, sodium-potassium ATPase pumps in the outer cells pump sodium and water into the center of the morula, forming a fluid-filled cavity: the <strong>Blastocoel</strong>.
    
    This transformation turns the solid morula into a hollow sphere called the <strong>Blastocyst</strong>. For the first time, human cells segregate into two distinct lineages:
    1. <strong>Trophoblast (Trophectoderm):</strong> A single outer epithelial layer that will develop into the placenta and protective extraembryonic membranes.
    2. <strong>Inner Cell Mass (ICM / Embryoblast):</strong> An eccentric cluster of pluripotent stem cells that will build the actual human embryo.
    
    On Day 6, the expanding blastocyst and rhythmic contractions cause the thinning zona pellucida to crack open. The blastocyst squeezes out in a process called <strong>Zona Hatching</strong>, freeing itself to interact directly with the uterine endometrium.`,
    stats: [
      { label: 'Cell Count', value: '~120 – 150 Cells', highlight: 'highlight-cyan' },
      { label: 'Inner Cell Mass', value: 'Pluripotent Stem Cells', highlight: 'highlight-emerald' },
      { label: 'Trophoblast', value: 'Future Placenta', highlight: 'highlight-amber' },
      { label: 'Hatching Status', value: 'Freed from Shell', highlight: 'highlight-rose' }
    ],
    hormones: [
      { name: 'Uterine Receptivity Factors', level: '90%', color: '#00f0ff' },
      { name: 'Endometrial Glycodelin', level: '70%', color: '#a855f7' }
    ],
    structures: [
      { name: 'Inner Cell Mass (ICM)', desc: 'Pluripotent source of all embryonic tissues' },
      { name: 'Trophoblast Ring', desc: 'Outer cellular layer destined to build placenta' },
      { name: 'Blastocoel Cavity', desc: 'Central fluid-filled cavity' },
      { name: 'Ruptured Zona', desc: 'Empty glycoprotein husk left behind after hatching' }
    ],
    clinicalFact: 'Embryonic stem cells (ESCs) used in cutting-edge regenerative medicine are harvested from the Inner Cell Mass of Day-5 blastocysts, retaining the miraculous potential to differentiate into any of the 200+ cell types in the human body.',
    camera: {
      position: { x: 1.2, y: 1.0, z: 16.5 },
      target: { x: 0.8, y: 0.0, z: 0 },
      fov: 42
    },
    annotations: [
      { id: 'icm', label: 'Inner Cell Mass (Embryoblast)', pos: [-2.8, 1.2, 0.4] },
      { id: 'blastocoel', label: 'Fluid-Filled Blastocoel', pos: [-1.4, -0.8, 0.4] },
      { id: 'hatching_zona', label: 'Breached Zona Pellucida', pos: [2.2, 1.8, 0] }
    ]
  },

  {
    id: 'implantation',
    index: 7,
    branch: 'pregnancy',
    title: 'Endometrial Implantation',
    subtitle: 'Nesting in the Uterine Wall & hCG Surge',
    timelineLabel: 'Days 6–9',
    dayRange: 'Days 6 – 9 Post-Fertilization',
    scale: '~250 µm (In Tissue Stroma)',
    durationMs: 13000,
    heartbeatBpm: 0,
    category: 'Maternal-Fetal Interface',
    summary: 'The hatched blastocyst attaches to the receptive uterine endometrium. The invasive syncytiotrophoblast digests into maternal tissue, forming blood lacunae and secreting human Chorionic Gonadotropin (hCG).',
    narrative: `Around Day 6 to 7, the blastocyst orients its embryonic pole toward the secretory endometrium of the posterior uterine wall.
    
    Upon contact, the trophoblast cells proliferate and differentiate into two distinct layers:
    1. An inner cellular <strong>Cytotrophoblast</strong>.
    2. An outer multinucleated amoeboid mass with no cell borders: the <strong>Syncytiotrophoblast</strong>.
    
    The syncytiotrophoblast sends invasive finger-like pseudopodia into the maternal stroma, releasing matrix metalloproteinases that gently digest extracellular matrix and erode maternal capillary walls.
    
    These maternal vessels open into irregular blood spaces called <strong>Trophoblastic Lacunae</strong>, initiating primitive uteroplacental perfusion.
    
    Crucially, the syncytiotrophoblast secretes copious amounts of <strong>human Chorionic Gonadotropin (hCG)</strong> into the maternal bloodstream. This molecular message tells the ovary not to menstruate, ensuring the corpus luteum keeps pumping out life-sustaining progesterone!`,
    stats: [
      { label: 'Uterine Depth', value: 'Completely Interstitial', highlight: 'highlight-amber' },
      { label: 'hCG Secretion', value: 'Pregnancy Signal', highlight: 'highlight-cyan' },
      { label: 'Invasive Layer', value: 'Syncytiotrophoblast', highlight: 'highlight-rose' },
      { label: 'Lacunar Blood Flow', value: 'Dawn of Placenta', highlight: 'highlight-emerald' }
    ],
    hormones: [
      { name: 'hCG (Human Chorionic Gonadotropin)', level: '85%', color: '#00f0ff' },
      { name: 'Maternal Progesterone', level: '95%', color: '#ffaa00' },
      { name: 'Endometrial Decidualization', level: '90%', color: '#ff2a70' }
    ],
    structures: [
      { name: 'Syncytiotrophoblast', desc: 'Invasive tissue burrowing into maternal stroma' },
      { name: 'Trophoblastic Lacunae', desc: 'Maternal blood pools bathing the early placenta' },
      { name: 'Decidua Basalis', desc: 'Maternally transformed uterine wall tissue' },
      { name: 'Bilaminar Disc', desc: 'Epiblast and hypoblast forming within the blastocyst' }
    ],
    clinicalFact: 'hCG is the exact hormone detected by commercial urine home pregnancy tests. It is biologically vital: if hCG were not released, the uterine lining would shed within days, terminating the pregnancy.',
    camera: {
      position: { x: 1.8, y: 1.2, z: 18.5 },
      target: { x: 1.4, y: 0.0, z: 0 },
      fov: 44
    },
    annotations: [
      { id: 'bilaminar', label: 'Bilaminar Disc (Epiblast / Hypoblast)', pos: [-0.5, 0.3, 0.6] },
      { id: 'syncytio', label: 'Invasive Syncytiotrophoblast', pos: [2.2, 1.7, 0.5] },
      { id: 'lacunae', label: 'Maternal Spiral Arteries & Lacunae', pos: [3.6, -1.2, 0.4] }
    ]
  },

  {
    id: 'week3_gastrulation',
    index: 8,
    branch: 'pregnancy',
    title: 'Week 3: Gastrulation',
    subtitle: 'The 3 Primary Germ Layers & Notochord',
    timelineLabel: 'Week 3',
    dayRange: 'Week 3 (Days 15 – 21)',
    scale: '~1.5 mm (Embryonic Disc)',
    durationMs: 13000,
    heartbeatBpm: 0,
    category: 'Morphogenesis',
    summary: 'The flat embryonic disc undergoes gastrulation: cells migrate inward along the primitive streak to establish the three primary germ layers (Ectoderm, Mesoderm, Endoderm) and the primordial notochord.',
    narrative: `Week 3 represents one of the most critical events in all of human embryology: <strong>Gastrulation</strong>.
    
    A linear groove called the <strong>Primitive Streak</strong> appears on the dorsal surface of the epiblast disc. Epiblast cells migrate toward the streak, change shape, and invaginate inward between the cellular sheets.
    
    This establishes the <strong>Trilaminar Embryonic Disc</strong> composed of three primary germ layers:
    1. <strong>Ectoderm:</strong> Gives rise to the central and peripheral nervous systems, sensory organs, epidermis, hair, and nails.
    2. <strong>Mesoderm:</strong> Gives rise to the heart, blood vessels, skeleton, muscles, kidneys, and reproductive system.
    3. <strong>Endoderm:</strong> Gives rise to the epithelial lining of the gastrointestinal tract, liver, pancreas, and respiratory tree.
    
    Along the midline, invaginating cells form a solid cellular rod: the <strong>Notochord</strong>. The notochord acts as the primary embryonic organizer, sending chemical signals that induce the overlying ectoderm to thicken into the <strong>Neural Plate</strong>.`,
    stats: [
      { label: 'Embryo Length', value: '1.5 – 2.0 mm', highlight: 'highlight-cyan' },
      { label: 'Germ Layers', value: 'Trilaminar (3 Layers)', highlight: 'highlight-emerald' },
      { label: 'Primary Axis', value: 'Notochord Induction', highlight: 'highlight-amber' },
      { label: 'Neural Induction', value: 'Neural Plate Forms', highlight: 'highlight-rose' }
    ],
    hormones: [
      { name: 'Morphogen Gradients (BMP/FGF/Wnt)', level: '95%', color: '#a855f7' },
      { name: 'hCG Escalation', level: '90%', color: '#00f0ff' }
    ],
    structures: [
      { name: 'Primitive Streak', desc: 'The site where epiblast cells migrate inward' },
      { name: 'Notochordal Rod', desc: 'Midline organizer directing neural tube formation' },
      { name: 'Ectoderm (Outer)', desc: 'Future brain, spinal cord, and skin' },
      { name: 'Mesoderm (Middle)', desc: 'Future heart, blood, bones, and muscles' },
      { name: 'Endoderm (Inner)', desc: 'Future digestive tract and lungs' }
    ],
    clinicalFact: 'Famed embryologist Lewis Wolpert famously wrote: "It is not birth, marriage, or death, but gastrulation which is truly the most important time in your life."',
    camera: {
      position: { x: 1.4, y: 2.2, z: 15.5 },
      target: { x: 1.0, y: 0.1, z: 0 },
      fov: 44
    },
    annotations: [
      { id: 'primitive_streak', label: 'Primitive Streak & Hensen’s Node', pos: [0.4, -0.5, 1.4] },
      { id: 'neural_plate', label: 'Elevating Neural Folds', pos: [-0.4, 1.6, -1.2] },
      { id: 'mesoderm_layer', label: 'Trilaminar Cross-Section (Ecto/Meso/Endo)', pos: [2.4, 0.1, 0.8] }
    ]
  },

  {
    id: 'week4_heartbeat',
    index: 9,
    branch: 'pregnancy',
    title: 'Week 4: The First Heartbeat',
    subtitle: 'Neural Tube Closes & Heart Begins Pumping',
    timelineLabel: 'Week 4',
    dayRange: 'Week 4 (Days 22 – 28)',
    scale: '~3 – 4 mm (C-Shaped Embryo)',
    durationMs: 9000,
    heartbeatBpm: 105,
    category: 'Organogenesis Onset',
    summary: 'The embryo folds into a 3D C-shape. The neural tube seals shut, and around Day 21-22, the primitive tubular heart begins its very first rhythmic, autonomous contractions pumping red embryonic blood.',
    narrative: `During Week 4, rapid expansion causes the flat disc to undergo 3D cephalocaudal (head-to-tail) and lateral folding, curving into a distinct <strong>C-shaped cylindrical embryo</strong>.
    
    The neural folds elevate, converge in the midline, and fuse into the closed <strong>Neural Tube</strong>—the future brain and spinal cord. Flanking the dorsal axis are bilateral cube-shaped blocks of paraxial mesoderm called <strong>Somites</strong> (destined to become vertebrae, ribs, and back muscles).
    
    Most miraculously, paired angiogenic cell clusters fuse in the pericardial cavity to form a single, contractile <strong>Primitive Tubular Heart</strong>.
    
    On <strong>Day 21 to 22</strong>, rhythmic peristaltic waves of excitation spontaneously sweep through myocardial cells. <strong>The human heart begins to beat</strong> at approximately 100 to 110 beats per minute! It is the very first organ in the body to function, circulating early embryonic blood to sustain breakneck growth.`,
    stats: [
      { label: 'Embryo Length (CRL)', value: '3.5 – 4.5 mm', highlight: 'highlight-cyan' },
      { label: 'Heartbeat Frequency', value: '~105 BPM (Active)', highlight: 'highlight-rose' },
      { label: 'First Functioning Organ', value: 'Tubular Heart', highlight: 'highlight-rose' },
      { label: 'Neural Tube Status', value: 'Anterior / Posterior Pore Closure', highlight: 'highlight-emerald' }
    ],
    hormones: [
      { name: 'Cardiac Pacemaker Potential', level: '100%', color: '#ff2a70' },
      { name: 'Angiogenic Factors (VEGF)', level: '90%', color: '#00f0ff' }
    ],
    structures: [
      { name: 'Contractile Heart Tube', desc: 'First functioning organ visibly pumping embryonic blood' },
      { name: 'Closed Neural Tube', desc: 'Cranial brain vesicles and caudal spinal cord' },
      { name: 'Paired Somites', desc: 'Segmented building blocks of vertebrae and back muscles' },
      { name: 'Yolk Sac Lifeline', desc: 'Early nutrient source attached via vitelline duct' }
    ],
    clinicalFact: 'Folic acid (Vitamin B9) taken before conception reduces neural tube defects (such as spina bifida and anencephaly) by up to 70% because the human neural tube closes during this exact 4th week, often before a person even misses a period!',
    camera: {
      position: { x: 1.8, y: 1.0, z: 15.5 },
      target: { x: 1.5, y: 0.2, z: 0 },
      fov: 42
    },
    annotations: [
      { id: 'beating_heart', label: 'Looping Heart Tube (~105 BPM)', pos: [0.55, 0.5, 0.5] },
      { id: 'neural_ridge', label: 'Closing Neural Tube & Paired Somites', pos: [-2.4, 0.8, 0.4] },
      { id: 'yolk_sac', label: 'Yolk Sac & Vitelline Duct', pos: [3.55, -0.45, 0.3] }
    ]
  },

  {
    id: 'week5_limb_buds',
    index: 10,
    branch: 'pregnancy',
    title: 'Week 5: Brain & Limb Buds',
    subtitle: 'Cerebral Vesicles & Paddle Sprouts',
    timelineLabel: 'Week 5',
    dayRange: 'Week 5 (Days 29 – 35)',
    scale: '~6 – 8 mm (Crown-Rump Length)',
    durationMs: 13000,
    heartbeatBpm: 125,
    category: 'Appendicular Genesis',
    summary: 'The head enlarges rapidly as 5 secondary brain vesicles inflate. Paddle-shaped upper and lower limb buds sprout like tiny fins. Pharyngeal branchial arches frame the developing jaw and neck.',
    narrative: `In Week 5, the embryo grows to roughly 7 mm in Crown-Rump Length (CRL). Growth is dominated by spectacular cephalic expansion: the head balloons as the brain develops five secondary brain vesicles:
    • Telencephalon & Diencephalon (Forebrain)
    • Mesencephalon (Midbrain)
    • Metencephalon & Myelencephalon (Hindbrain)
    
    Along the lateral body wall, localized interactions between somatic mesoderm and the apical ectodermal ridge (AER) trigger the emergence of <strong>Limb Buds</strong>.
    
    The <strong>upper limb buds</strong> sprout first around Day 28-30, resembling tiny paddle-shaped flippers. Days later, the <strong>lower limb buds</strong> emerge.
    
    Along the future neck and jaw, four pairs of <strong>Pharyngeal Arches</strong> become prominent ridges. Though resembling fish gills, in humans they architect the lower and upper jaw, middle ear ossicles (malleus and incus), hyoid bone, and facial nerve pathways.
    
    The primitive heart has now looped into an S-shape and divided into primitive chambers, accelerating to ~125 beats per minute.`,
    stats: [
      { label: 'Crown-Rump Length', value: '6.0 – 8.0 mm', highlight: 'highlight-cyan' },
      { label: 'Heartbeat Frequency', value: '~125 BPM', highlight: 'highlight-rose' },
      { label: 'Limb Buds', value: 'Paddle Sprouts', highlight: 'highlight-amber' },
      { label: 'Brain Vesicles', value: '5 Secondary Chambers', highlight: 'highlight-emerald' }
    ],
    hormones: [
      { name: 'Apical Ectodermal Ridge (FGFs)', level: '95%', color: '#00f0ff' },
      { name: 'Sonic Hedgehog (Limb Polarity)', level: '90%', color: '#a855f7' }
    ],
    structures: [
      { name: 'Encephalic Brain Bulges', desc: 'Rapidly ballooning forebrain, midbrain, and hindbrain' },
      { name: 'Upper Limb Paddle Bud', desc: 'Sprouting bud that will form shoulder, arm, and hand' },
      { name: 'Lower Limb Bud', desc: 'Emerging sprout for hip, leg, and foot' },
      { name: 'Pharyngeal Arches', desc: 'Neck ridges building jaw, inner ear, and throat' }
    ],
    clinicalFact: 'The upper limbs always develop slightly ahead of the lower limbs—a developmental gradient that continues even after birth, which is why infants gain control of their hands and arms months before walking on their legs.',
    camera: {
      position: { x: 1.8, y: 1.0, z: 15.5 },
      target: { x: 1.4, y: 0.5, z: 0 },
      fov: 42
    },
    annotations: [
      { id: 'brain_vesicles', label: '5 Secondary Brain Vesicles', pos: [0.5, 3.3, 0.3] },
      { id: 'pharyngeal_arch', label: 'Pharyngeal Arches (Jaw/Neck)', pos: [0.85, 1.45, 0.7] },
      { id: 'arm_bud', label: 'Paddle Upper Limb Bud (AER)', pos: [0.75, 0.35, 1.05] },
      { id: 'heart_w5', label: 'S-Looped Heart (~125 BPM)', pos: [0.55, 0.65, 0.4] }
    ]
  },

  {
    id: 'week6_differentiation',
    index: 11,
    branch: 'pregnancy',
    title: 'Week 6: Retinal Pigment',
    subtitle: 'Digital Rays, Ear Hillocks & Rapid Growth',
    timelineLabel: 'Week 6',
    dayRange: 'Week 6 (Days 36 – 42)',
    scale: '~8 – 11 mm (Crown-Rump Length)',
    durationMs: 13000,
    heartbeatBpm: 145,
    category: 'Facial & Digital Formation',
    summary: 'Dark retinal eye pigment shines through translucent skin. Flattened hand paddles develop digital rays. The midgut loop undergoes normal physiological herniation into the umbilical cord.',
    narrative: `By Week 6, the embryo has reached 8 to 11 mm CRL. The facial landscape undergoes remarkable structural definition.
    
    Inside the optic cups, dark melanin produces the <strong>Retinal Pigment</strong>, visible through the tissue as dark, striking circular dots that give the embryo its first distinct gaze.
    
    Around the first pharyngeal groove, small tissue nodules called <strong>Auricular Hillocks</strong> coalesce to sculpt the external ear (pinna).
    
    The upper limb paddles have broadened into flat hand plates with faint grooves called <strong>Digital Rays</strong>—the earliest skeletal precursors of the fingers.
    
    Because the embryonic abdominal cavity is temporarily too small to contain the rapidly growing intestines and expanding liver, the midgut loop herniates through the umbilical ring into the extraembryonic coelom of the umbilical cord—a completely normal process known as <strong>Physiological Umbilical Herniation</strong>.
    
    The heart has partitioned into four functional chambers and beats energetically at ~145 beats per minute!`,
    stats: [
      { label: 'Crown-Rump Length', value: '8.0 – 11.0 mm', highlight: 'highlight-cyan' },
      { label: 'Heartbeat Frequency', value: '~145 BPM', highlight: 'highlight-rose' },
      { label: 'Eye Development', value: 'Retinal Pigment Dot', highlight: 'highlight-amber' },
      { label: 'Hand Plates', value: 'Digital Rays Grooves', highlight: 'highlight-emerald' }
    ],
    hormones: [
      { name: 'Cardiac Output', level: '100%', color: '#ff2a70' },
      { name: 'Hepatic Hematopoiesis (Liver Blood)', level: '80%', color: '#ffaa00' }
    ],
    structures: [
      { name: 'Pigmented Optic Cup', desc: 'Dark circular eye with retinal melanin' },
      { name: 'Hand Plate Digital Rays', desc: 'Grooves marking where fingers are condensing' },
      { name: 'Auricular Hillocks', desc: 'Nodules coalescing into the external ear' },
      { name: 'Physiological Gut Hernia', desc: 'Intestines temporarily residing in the umbilical cord' }
    ],
    clinicalFact: 'A routine transvaginal obstetric ultrasound at Week 6 can clearly visualize the flickering cardiac motion of the embryonic heart—often the deeply emotional moment when parents first "see" their baby\'s heartbeat.',
    camera: {
      position: { x: 1.8, y: 1.0, z: 15.5 },
      target: { x: 1.4, y: 0.6, z: 0 },
      fov: 42
    },
    annotations: [
      { id: 'retinal_pigment', label: 'Dark Retinal Eye Pigment', pos: [1.85, 2.55, 0.95] },
      { id: 'ear_hillocks', label: 'Auricular Hillocks (Ear)', pos: [0.45, 2.3, 1.35] },
      { id: 'digital_rays', label: 'Hand Plate & 5 Digital Rays', pos: [1.55, 0.45, 1.1] },
      { id: 'herniation', label: 'Physiological Midgut Herniation', pos: [1.35, -1.25, 0.55] }
    ]
  },

  {
    id: 'week7_blueberry',
    index: 12,
    branch: 'pregnancy',
    title: 'Week 7: The Little Human',
    subtitle: 'Separate Fingers, Facial Features & Weightless Wonder',
    timelineLabel: 'Week 7',
    dayRange: 'Week 7 (Days 43 – 49)',
    scale: '~10 – 13 mm (Size of a Blueberry)',
    durationMs: 10000,
    heartbeatBpm: 155,
    category: 'Embryonic Climax',
    summary: 'At ~12 mm, the embryo resembles a tiny human. Programmed cell apoptosis frees individual fingers, eyelids and facial features emerge, and the embryo floats weightlessly in the crystal-clear amniotic fluid.',
    narrative: `At Week 7, the embryo reaches roughly <strong>10 to 13 mm in Crown-Rump Length</strong>—almost exactly the size of a fresh blueberry!
    
    The transformation of the hands is breathtaking: programmed cellular suicide (<strong>Apoptosis</strong>) selectively dissolves the tissue web between the digital rays, carving out <strong>distinct, separate fingers</strong>. The upper limbs bend sharply at the elbows, holding the tiny hands gently over the precordial heart bulge.
    
    The face is undeniably human: delicate eyelid folds form over the dark pigmented eyes, tiny nostrils appear on the elevated nose tip, and the upper lip fuses seamlessly.
    
    The embryo floats weightlessly inside the transparent, shimmering <strong>Amniotic Sac</strong>, surrounded by warm amniotic fluid that cushions delicate tissues and permits free movement.
    
    Spontaneous neuromuscular twitches begin: the embryo can subtly flex its trunk and flutter its tiny arms!
    
    Anchored by the spiraling <strong>Umbilical Cord</strong> containing two umbilical arteries and one vein, maternal nutrients and oxygen flow across the lush <strong>Chorionic Villi</strong> of the developing placenta, powering the unstoppable genesis of new life.`,
    stats: [
      { label: 'Crown-Rump Length', value: '11.0 – 13.5 mm', highlight: 'highlight-cyan' },
      { label: 'Real-World Size', value: 'Size of a Blueberry', highlight: 'highlight-amber' },
      { label: 'Heartbeat Frequency', value: '~155 BPM (Vigorous)', highlight: 'highlight-rose' },
      { label: 'Digital Webbing', value: 'Apoptosis Frees Fingers', highlight: 'highlight-emerald' }
    ],
    hormones: [
      { name: 'Maternal-Placental Exchange', level: '95%', color: '#00f0ff' },
      { name: 'Peak hCG Levels', level: '98%', color: '#ff2a70' },
      { name: 'Progesterone Sustained', level: '100%', color: '#ffaa00' }
    ],
    structures: [
      { name: 'Freed Fingers & Bent Elbows', desc: 'Individual digits separated by cellular apoptosis' },
      { name: 'Amniotic Sac & Fluid', desc: 'Crystal-clear protective bubble in which the embryo floats' },
      { name: 'Spiral Umbilical Cord', desc: 'Vascular lifeline connecting abdomen to placenta' },
      { name: 'Facial Features & Eyelids', desc: 'Distinct nostrils, upper lip, and delicate eye folds' },
      { name: 'Precordial Heart Bulge', desc: 'Powerful 4-chambered heart beating at 155 BPM' }
    ],
    clinicalFact: 'Week 7 is when hCG levels reach their peak in maternal circulation, which is why "morning sickness" (nausea and fatigue) typically reaches its absolute height around weeks 7 to 9.',
    camera: {
      position: { x: 2.0, y: 0.6, z: 20.5 },
      target: { x: 1.5, y: -0.2, z: 0 },
      fov: 42
    },
    annotations: [
      { id: 'eyelids_face', label: 'Eyelids, Nasal Profile & Auricles', pos: [2.35, 3.25, 0.85] },
      { id: 'freed_fingers', label: '5 Distinct Freed Fingers (Apoptosis)', pos: [1.65, 0.45, 1.05] },
      { id: 'amniotic_bubble', label: 'Iridescent Amniotic Sac', pos: [-3.9, 2.5, 0.4] },
      { id: 'umbilical_spiral', label: 'Spiraling Umbilical Cord & Placenta', pos: [-2.2, -2.9, 2.2] }
    ]
  },

  // ===========================================================================
  // ADVANCED DEVELOPMENT & OBSTETRIC DELIVERY STAGES (Optional Toggle: Wk 12–40)
  // ===========================================================================
  {
    id: 'week12_fetal',
    index: 13,
    branch: 'pregnancy',
    advanced: true,
    title: 'Week 12: Fetal Transition',
    subtitle: 'End of 1st Trimester, Ossification & Reflexes',
    timelineLabel: 'Wk 12',
    dayRange: 'Week 12 (End of 1st Trimester)',
    scale: '~5.4 cm CRL (Size of a Plum)',
    durationMs: 13000,
    heartbeatBpm: 160,
    category: 'Fetal Period Onset',
    summary: 'All major organ systems are formed. The physiological midgut herniation retracts completely into the abdomen, primary bone ossification centers illuminate the skeleton, and coordinated reflexes begin.',
    narrative: `By Week 12, the embryonic period is complete and the developing human is officially termed a <strong>Fetus</strong>—measuring ~5.4 cm in Crown-Rump Length.
    
    The intestines, which temporarily grew inside the umbilical cord during Weeks 6–10, have rotated and returned completely inside the smooth abdominal cavity.
    
    <strong>Primary Ossification Centers</strong> rapidly mineralize cartilage into bone along the skull vault, vertebral arches, ribs, and long bones of the limbs.
    
    Neuromuscular pathways mature enough to drive coordinated <strong>fetal reflexes</strong>: the fetus stretches, kicks its legs, curls its tiny toes, and brings its hands toward its face as the 4-chamber heart pumps briskly at ~160 BPM.`,
    stats: [
      { label: 'Crown-Rump Length', value: '~5.4 cm', highlight: 'highlight-cyan' },
      { label: 'Heartbeat Frequency', value: '~160 BPM', highlight: 'highlight-rose' },
      { label: 'Skeletal Status', value: 'Primary Ossification', highlight: 'highlight-amber' },
      { label: 'Midgut Hernia', value: 'Fully Retracted', highlight: 'highlight-emerald' }
    ],
    hormones: [
      { name: 'Placental Progesterone Takeover', level: '92%', color: '#ffaa00' },
      { name: 'hCG Plateau / Tapering', level: '75%', color: '#00f0ff' },
      { name: 'Fetal Thyroid Activity', level: '45%', color: '#a855f7' }
    ],
    structures: [
      { name: 'Ossifying Ribcage & Spine', desc: 'Mineralizing bone centers visible beneath translucent skin' },
      { name: 'Closed Abdominal Wall', desc: 'Intestines have returned inside the abdomen' },
      { name: 'Discoid Placenta', desc: 'Fully established maternal-fetal gas and nutrient exchanger' },
      { name: 'Reflexive Limbs', desc: 'Coordinated stretching, kicking, and hand-to-face motion' }
    ],
    clinicalFact: 'Around Weeks 10–12, the placenta completely assumes progesterone production from the ovarian corpus luteum—a milestone known as the luteal-placental shift.',
    camera: {
      position: { x: 2.0, y: 0.7, z: 18.5 },
      target: { x: 1.5, y: 0.0, z: 0 },
      fov: 42
    },
    annotations: [
      { id: 'w12_skeleton', label: 'Ossifying Spine & Ribs', pos: [-0.8, 0.9, 0.4] },
      { id: 'w12_reflex', label: 'Fetal Hand & Kick Reflexes', pos: [1.5, 0.4, 0.8] },
      { id: 'w12_placenta', label: 'Discoid Placenta & Cord', pos: [-3.2, -3.0, 2.2] }
    ]
  },

  {
    id: 'week20_quickening',
    index: 14,
    branch: 'pregnancy',
    advanced: true,
    title: 'Week 20: Mid-Pregnancy & Quickening',
    subtitle: 'Active Kicking, Vernix Coating & Hearing Onset',
    timelineLabel: 'Wk 20',
    dayRange: 'Week 20 (Halfway Milestone)',
    scale: '~25 cm Length (~300 g)',
    durationMs: 13000,
    heartbeatBpm: 150,
    category: 'Second Trimester Growth',
    summary: 'Halfway through pregnancy, the fetus reaches ~25 cm in total length. Protected by waxy vernix caseosa and fine lanugo, vigorous kicks ("quickening") are felt by the mother, and the inner ear hears maternal sounds.',
    narrative: `Week 20 marks the midpoint of human gestation—the classic window for the comprehensive clinical <strong>anatomy ultrasound scan</strong>.
    
    Skin glands secrete a protective, creamy lipid barrier called <strong>Vernix Caseosa</strong> anchored by fine downy hair (<strong>Lanugo</strong>), shielding delicate skin from prolonged immersion in amniotic fluid.
    
    With ample amniotic space and strengthening skeletal muscles, the fetus performs unmistakable somersaults, punches, and kicks—movements first felt by the mother as <strong>Quickening</strong>.
    
    Inside the skull, the tiny middle-ear ossicles harden and cochlear nerves link to the auditory cortex: the fetus can now hear the rhythmic whoosh of the maternal heartbeat, digestion, and voice!`,
    stats: [
      { label: 'Total Length', value: '~25 cm (10 in)', highlight: 'highlight-cyan' },
      { label: 'Estimated Weight', value: '~300 g', highlight: 'highlight-amber' },
      { label: 'Heartbeat Frequency', value: '~150 BPM', highlight: 'highlight-rose' },
      { label: 'Sensory Milestone', value: 'Auditory Onset', highlight: 'highlight-emerald' }
    ],
    hormones: [
      { name: 'Estriol (Fetoplacental Unit)', level: '70%', color: '#ff2a70' },
      { name: 'Progesterone', level: '94%', color: '#ffaa00' },
      { name: 'Human Placental Lactogen', level: '68%', color: '#00f0ff' }
    ],
    structures: [
      { name: 'Vernix & Lanugo', desc: 'Protective waxy biofilm shielding fetal skin' },
      { name: 'Auditory System', desc: 'Cochlea and ossicles sensitive to maternal voice' },
      { name: 'Spacious Amniotic Cavity', desc: 'Permits full limb extension and somersaults' },
      { name: '4-Chamber Fetal Heart', desc: 'Pumping ~28 liters of blood daily' }
    ],
    clinicalFact: 'By Week 20, the fetus swallows several hundred milliliters of amniotic fluid daily, practicing gastrointestinal peristalsis and producing early meconium.',
    camera: {
      position: { x: 2.2, y: 0.6, z: 18.5 },
      target: { x: 1.6, y: 0.1, z: 0 },
      fov: 43
    },
    annotations: [
      { id: 'w20_hearing', label: 'Hearing Onset (Maternal Sound)', pos: [0.6, 3.0, 1.0] },
      { id: 'w20_kicks', label: 'Quickening (Active Limb Kicks)', pos: [1.8, -1.6, 0.8] },
      { id: 'w20_placenta', label: 'Posterior Discoid Placenta', pos: [-3.9, 0.8, -0.8] }
    ]
  },

  {
    id: 'week32_vertex',
    index: 15,
    branch: 'pregnancy',
    advanced: true,
    title: 'Week 32: Cephalic Presentation',
    subtitle: 'Head-Down Turn, Brain Folding & Lung Surfactant',
    timelineLabel: 'Wk 32',
    dayRange: 'Week 32 (Third Trimester)',
    scale: '~42 cm Length (~1.8 kg)',
    durationMs: 14000,
    heartbeatBpm: 140,
    category: 'Third Trimester Maturation',
    summary: 'As uterine space becomes snug, most fetuses rotate head-down into optimal cephalic (vertex) presentation. Subcutaneous fat rounds out the body, brain sulci deepen, and type II pneumocytes produce lung surfactant.',
    narrative: `During the third trimester, growth shifts from organ patterning to rapid weight gain, brain wiring, and respiratory readiness.
    
    Because the pear-shaped uterine fundus is roomier at the top than at the lower pelvic segment, the fetus naturally turns head-down—<strong>Cephalic (Vertex) Presentation</strong>—tucking its chin to its chest and folding arms and knees snugly.
    
    Beneath the skull, smooth cerebral surfaces fold rapidly into intricate <strong>gyri and sulci</strong>, supporting distinct REM sleep cycles.
    
    Inside the chest, rhythmic diaphragmatic "practice breathing" moves amniotic fluid into developing alveoli while specialized type II alveolar cells secrete <strong>pulmonary surfactant</strong>—the crucial phospholipid film that prevents lung collapse at birth.`,
    stats: [
      { label: 'Total Length', value: '~42 cm (16.5 in)', highlight: 'highlight-cyan' },
      { label: 'Estimated Weight', value: '~1.8 kg (4 lbs)', highlight: 'highlight-amber' },
      { label: 'Heartbeat Frequency', value: '~140 BPM', highlight: 'highlight-rose' },
      { label: 'Presentation', value: 'Cephalic Vertex', highlight: 'highlight-emerald' }
    ],
    hormones: [
      { name: 'Fetal Cortisol (Lung Maturation)', level: '72%', color: '#00f0ff' },
      { name: 'Progesterone (Uterine Quiescence)', level: '96%', color: '#ffaa00' },
      { name: 'Pulmonary Surfactant Synthesis', level: '80%', color: '#00f59b' }
    ],
    structures: [
      { name: 'Vertex Head-Down Alignment', desc: 'Optimal cephalic alignment toward the pelvic inlet' },
      { name: 'Folding Cerebral Cortex', desc: 'Deepening gyri and sulci powering sleep/wake cycles' },
      { name: 'Surfactant-Primed Lungs', desc: 'Alveoli preparing for air inflation at birth' },
      { name: 'Fundal Placenta', desc: 'Peak maternal-fetal oxygen and antibody transfer' }
    ],
    clinicalFact: 'More than 95% of full-term babies settle into cephalic (head-down) presentation prior to labor so that the firm cranial dome can smoothly guide cervical dilation.',
    camera: {
      position: { x: 2.2, y: 0.4, z: 19.5 },
      target: { x: 1.6, y: 0.0, z: 0 },
      fov: 43
    },
    annotations: [
      { id: 'w32_fundus', label: 'Fundal Placenta & Snug Uterus', pos: [-2.6, 3.4, -0.4] },
      { id: 'w32_vertex', label: 'Head-Down Vertex Turn', pos: [0.3, -2.1, 0.6] },
      { id: 'w32_lungs', label: 'Practice Breathing & Surfactant', pos: [0.2, 0.2, 0.6] }
    ]
  },

  {
    id: 'delivery_stage1',
    index: 16,
    branch: 'pregnancy',
    advanced: true,
    title: 'Labor Stage 1: Cervical Dilation',
    subtitle: 'Contraction Waves, Effacement & Opening (0 → 10 cm)',
    timelineLabel: 'Labor 1',
    dayRange: 'Week 40 — Stage 1 of Labor',
    scale: 'Full-Term (~50 cm, ~3.4 kg)',
    durationMs: 14500,
    heartbeatBpm: 138,
    category: 'Obstetric Labor — Stage 1',
    summary: 'Triggered by oxytocin and prostaglandins, rhythmic fundal uterine contractions sweep downward, progressively effacing (thinning) and dilating the cervix from 0 cm to complete 10 cm opening.',
    narrative: `<strong>Stage 1 of Labor</strong> spans from the onset of regular uterine contractions to full cervical dilation (10 cm).
    
    <strong>1. Fundal Dominance & Myometrial Waves:</strong>
    Rising <strong>Oxytocin</strong> receptors and gap junctions synchronize uterine smooth muscle. Powerful rhythmic contractions originate at the upper uterine fundus and propagate downward, pulling the lower segment upward over the fetal head.
    
    <strong>2. Cervical Effacement (0% → 100%):</strong>
    Prostaglandins remodel cervical collagen fibers so the firm, thick 3–4 cm cervical neck softens, shortens, and thins completely into the lower uterine wall.
    
    <strong>3. Cervical Dilation (0 → 10 cm) & Rupture of Membranes:</strong>
    With each contraction, gentle hydrostatic pressure from the fetal head and amniotic forebag opens the cervical os through the <strong>Latent Phase (0–6 cm)</strong> and <strong>Active / Transition Phase (6–10 cm)</strong> as the fetal vertex engages into the pelvic inlet.`,
    stats: [
      { label: 'Cervical Dilation', value: '0 → 10 cm', highlight: 'highlight-cyan' },
      { label: 'Cervical Effacement', value: '0% → 100% Thin', highlight: 'highlight-amber' },
      { label: 'Fetal Heartbeat', value: '~138 BPM', highlight: 'highlight-rose' },
      { label: 'Contraction Driver', value: 'Oxytocin Pulse', highlight: 'highlight-emerald' }
    ],
    hormones: [
      { name: 'Oxytocin (Uterine Contractions)', level: '94%', color: '#ff2a70' },
      { name: 'Prostaglandins (Cervical Ripening)', level: '92%', color: '#00f0ff' },
      { name: 'Endorphins (Natural Analgesia)', level: '80%', color: '#a855f7' }
    ],
    structures: [
      { name: 'Fundal Contraction Waves', desc: 'Top-to-bottom myometrial pulses shortening the fundus' },
      { name: 'Effacing & Dilating Cervix', desc: 'Thins and expands from closed os to 10 cm' },
      { name: 'Pelvic Inlet Brim', desc: 'Bony maternal pelvic landmark where vertex engages' },
      { name: 'Amniotic Forebag', desc: 'Fluid cushion that parts upon rupture of membranes' }
    ],
    clinicalFact: 'Oxytocin operates via a classic biological positive feedback loop (the Ferguson reflex): pressure of the descending fetal head on the cervix signals the pituitary to release even stronger oxytocin pulses.',
    camera: {
      position: { x: 2.3, y: 0.4, z: 21.5 },
      target: { x: 1.7, y: 0.2, z: 0 },
      fov: 44
    },
    annotations: [
      { id: 'd1_waves', label: 'Fundal Contraction Waves', pos: [-3.2, 2.8, 0.4] },
      { id: 'd1_dilation', label: 'Cervical Dilation (0 → 10 cm)', pos: [-2.1, -3.65, 0.8] },
      { id: 'd1_pelvis', label: 'Pelvic Brim Engagement', pos: [2.5, -3.55, 0.2] }
    ]
  },

  {
    id: 'delivery_stage2',
    index: 17,
    branch: 'pregnancy',
    advanced: true,
    title: 'Labor Stage 2: Birth & First Breath',
    subtitle: 'Cardinal Movements Along the Curve of Carus',
    timelineLabel: 'Labor 2',
    dayRange: 'Week 40 — Stage 2 of Labor',
    scale: 'Full-Term Newborn (~50 cm)',
    durationMs: 15500,
    heartbeatBpm: 145,
    category: 'Obstetric Labor — Stage 2',
    summary: 'From full 10 cm dilation to birth, the baby navigates the J-shaped pelvic birth canal through the cardinal movements—descent, flexion, internal rotation, extension, and restitution—culminating in the first breath.',
    narrative: `<strong>Stage 2 of Labor</strong> begins once the cervix reaches full 10 cm dilation and concludes with the delivery of the newborn.
    
    Because the maternal bony pelvis changes orientation from inlet to outlet, the baby navigates a J-shaped anatomical trajectory (the <strong>Curve of Carus</strong>) via the classic <strong>Cardinal Movements of Labor</strong>:
    1. <strong>Descent & Flexion:</strong> Uterine contractions and maternal pushing advance the head while the chin tucks firmly to the chest.
    2. <strong>Internal Rotation:</strong> Mid-pelvic floor muscles rotate the head smoothly to occiput-anterior alignment.
    3. <strong>Extension:</strong> Pivoting gently beneath the <strong>pubic symphysis arch</strong>, the head extends forward and emerges.
    4. <strong>External Rotation (Restitution) & Expulsion:</strong> The shoulders align and deliver smoothly into open air.
    
    Within seconds of birth, cool air and chest recoil trigger the <strong>first neonatal breath</strong>: fluid clears from the alveoli, pulmonary blood flow surges, and independent life begins!`,
    stats: [
      { label: 'Pelvic Axis', value: 'Curve of Carus', highlight: 'highlight-cyan' },
      { label: 'Key Mechanics', value: '7 Cardinal Moves', highlight: 'highlight-amber' },
      { label: 'Newborn Heartbeat', value: '~145 BPM', highlight: 'highlight-rose' },
      { label: 'Respiratory Switch', value: 'Lung Aeration', highlight: 'highlight-emerald' }
    ],
    hormones: [
      { name: 'Peak Oxytocin Surge', level: '100%', color: '#ff2a70' },
      { name: 'Fetal Catecholamines (Lung Clearing)', level: '98%', color: '#00f0ff' },
      { name: 'Neonatal Pulmonary Oxygenation', level: '100%', color: '#00f59b' }
    ],
    structures: [
      { name: 'Pubic Symphysis Arch', desc: 'Anterior pelvic pivot guiding cranial extension' },
      { name: 'Sacral Hollow', desc: 'Curved posterior wall forming the Curve of Carus' },
      { name: 'Cardinal Rotation Path', desc: 'Flexion, internal rotation, extension, and delivery' },
      { name: 'Aerating Newborn Lungs', desc: 'Alveoli inflating with oxygen on the first breath' }
    ],
    clinicalFact: 'Passage through the birth canal mechanically compresses the newborn thorax while triggering a surge of adrenaline—together rapidly clearing lung fluid so the first breath inflates the lungs cleanly.',
    camera: {
      position: { x: 2.8, y: 0.2, z: 20.0 },
      target: { x: 2.2, y: -0.2, z: 0 },
      fov: 44
    },
    annotations: [
      { id: 'd2_pubis', label: 'Pubic Arch Pivot', pos: [2.0, -0.2, 0.5] },
      { id: 'd2_sacrum', label: 'Sacral Curve of Carus', pos: [-2.4, -1.6, 0.3] },
      { id: 'd2_birth', label: 'Extension, Delivery & First Breath', pos: [4.2, -1.8, 0.6] }
    ]
  },

  {
    id: 'delivery_stage3',
    index: 18,
    branch: 'pregnancy',
    advanced: true,
    title: 'Labor Stage 3: Placental Delivery',
    subtitle: 'Uterine Involution, Separation & Hemostasis',
    timelineLabel: 'Labor 3',
    dayRange: 'Week 40 — Stage 3 of Labor (5–30 min)',
    scale: 'Discoid Placenta (~20 cm, ~500 g)',
    durationMs: 13500,
    heartbeatBpm: 0,
    category: 'Obstetric Labor — Stage 3',
    summary: 'Minutes after birth, forceful oxytocin contractions shrink the empty uterus, shearing the placenta from the uterine wall while criss-crossing myometrial fibers clamp maternal spiral arteries shut.',
    narrative: `<strong>Stage 3 of Labor</strong> spans from the delivery of the baby to the complete delivery of the placenta and fetal membranes (typically 5 to 30 minutes).
    
    <strong>1. Uterine Involution & Separation:</strong>
    Once the baby is born, continued oxytocin pulses contract the muscular myometrium dramatically smaller. Because the discoid <strong>placenta</strong> cannot shrink with the uterine wall, sheer mechanical tension cleanly detaches it along the spongy decidua basalis.
    
    <strong>2. "Living Ligatures" (Hemostasis):</strong>
    Simultaneously, interlacing smooth muscle fibers of the contracting uterus act as natural biological clamps around the torn maternal <strong>spiral arteries</strong>, swiftly halting postpartum bleeding.
    
    <strong>3. Placental Delivery (Schultze Mechanism):</strong>
    The separated placenta folds smoothly downward through the dilated cervix—trailing the umbilical cord and chorioamniotic membranes—completing the remarkable journey from a single cell to newborn life.`,
    stats: [
      { label: 'Duration', value: '5 – 30 Minutes', highlight: 'highlight-cyan' },
      { label: 'Placenta Weight', value: '~500 g (~20 cm)', highlight: 'highlight-amber' },
      { label: 'Bleeding Control', value: 'Living Ligatures', highlight: 'highlight-emerald' },
      { label: 'Delivery Mode', value: 'Schultze Descent', highlight: 'highlight-rose' }
    ],
    hormones: [
      { name: 'Postpartum Oxytocin Peak', level: '100%', color: '#ff2a70' },
      { name: 'Myometrial Hemostasis Tone', level: '96%', color: '#00f59b' },
      { name: 'Prolactin Rise (Lactation Prep)', level: '75%', color: '#38bdf8' }
    ],
    structures: [
      { name: 'Contracting Uterine Fundus', desc: 'Shrinks firmly to detach placenta and seal vessels' },
      { name: 'Clamped Spiral Arteries', desc: 'Compressed by crisscrossing uterine muscle fibers' },
      { name: 'Detaching Discoid Placenta', desc: 'Shears cleanly from the decidua basalis' },
      { name: 'Chorioamniotic Membranes & Cord', desc: 'Trail smoothly out behind the delivered placenta' }
    ],
    clinicalFact: 'Skin-to-skin contact and early breastfeeding immediately after birth trigger a natural surge of maternal oxytocin, strengthening Stage 3 uterine contractions and reducing postpartum blood loss.',
    camera: {
      position: { x: 2.0, y: -0.3, z: 21.0 },
      target: { x: 1.5, y: -0.75, z: 0 },
      fov: 44
    },
    annotations: [
      { id: 'd3_fundus', label: 'Uterine Involution & Vessel Clamping', pos: [-1.8, 2.3, 0.3] },
      { id: 'd3_placenta', label: 'Detaching Placenta (Schultze)', pos: [0.3, -1.6, 0.8] },
      { id: 'd3_cord', label: 'Trailing Umbilical Cord', pos: [1.1, -3.3, 0.6] }
    ]
  }
];
