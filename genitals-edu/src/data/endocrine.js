export const ENDOCRINE_CASCADES = [
  {
    id: 'differentiation',
    titleKey: 'cascade1Title',
    viewBox: '0 0 380 265',
    nodes: [
      {
        id: 'sry',
        x: 16, y: 14, w: 155, h: 42, color: '#38bdf8', targetOrigin: 5,
        labelEn: 'SRY (Yp11.3) → SOX9',
        labelVi: 'SRY (Yp11.3) → SOX9',
        subEn: '46,XY Bip. Gonad → Testis',
        subVi: 'Mầm 46,XY → Tinh hoàn',
        descEn: 'At Week 6–7, SRY upregulates SOX9 and FGF9 in Sertoli precursors, committing the bipotential genital ridge to testicular cord formation.',
        descVi: 'Ở Tuần 6–7, gen SRY hoạt hóa SOX9 và FGF9 tại tiền tế bào Sertoli, biệt hóa gờ sinh dục lưỡng tiềm thành dây tinh hoàn.'
      },
      {
        id: 'wnt4',
        x: 209, y: 14, w: 155, h: 42, color: '#f472b6', targetOrigin: 5,
        labelEn: 'WNT4 / RSPO1 / FOXL2',
        labelVi: 'WNT4 / RSPO1 / FOXL2',
        subEn: '46,XX Absence of SRY → Ovary',
        subVi: '46,XX Không SRY → Buồng trứng',
        descEn: 'In 46,XX embryos, WNT4/RSPO1/β-catenin and FOXL2 actively repress SOX9 and guide ovarian follicular development without AMH or fetal DHT surge.',
        descVi: 'Ở phôi 46,XX, trục WNT4/RSPO1/β-catenin và FOXL2 chủ động ức chế SOX9 và dẫn dắt biệt hóa buồng trứng, không có đỉnh AMH hay DHT bào thai.'
      },
      {
        id: 'leydig',
        x: 16, y: 80, w: 155, h: 44, color: '#48a87a', targetOrigin: 5,
        labelEn: 'Leydig T + Sertoli AMH',
        labelVi: 'Leydig T + Sertoli AMH',
        subEn: 'Wolffian ↑ · Müllerian ↓',
        subVi: 'Duy trì Wolff · Thoái triển Müller',
        descEn: 'Placental hCG (Wk 8–12) stimulates Leydig cells to secrete Testosterone (stabilizing Wolffian ducts into epididymis & vas deferens) while Sertoli AMH regresses Müllerian ducts.',
        descVi: 'hCG nhau thai (Tuần 8–12) kích thích tế bào Leydig tiết Testosterone (ổn định ống Wolff thành mào tinh & ống dẫn tinh) còn AMH làm thoái triển ống Müller.'
      },
      {
        id: 'srd5a2',
        x: 16, y: 148, w: 155, h: 44, color: '#e09145', targetOrigin: 1,
        labelEn: '5α-Reductase 2 → DHT',
        labelVi: '5α-Reductase 2 → DHT',
        subEn: 'High-Affinity AR Ligand',
        subVi: 'Gắn mạnh Thụ thể Androgen (AR)',
        descEn: 'In genital skin and urogenital sinus mesenchyme, SRD5A2 converts T to Dihydrotestosterone (DHT, ~3–5× higher AR affinity), driving external virilization during Weeks 8–14.',
        descVi: 'Tại da sinh dục ngoài và trung mô xoang niệu-sinh dục, men SRD5A2 chuyển T thành DHT (ái lực gắn AR mạnh gấp 3–5 lần), thúc đẩy nam hóa ngoài Tuần 8–14.'
      },
      {
        id: 'xy_ext',
        x: 16, y: 214, w: 155, h: 40, color: '#3e96b8', targetOrigin: 3,
        labelEn: 'Penis · Zippered Urethra · Scrotum',
        labelVi: 'Dương vật · Khép Niệu Đạo · Bìu',
        subEn: 'DHT-Dependent Morphogenesis',
        subVi: 'Hình thái phụ thuộc DHT',
        descEn: 'DHT triggers tubercle elongation, posterior-to-anterior urogenital fold zippering (spongy urethra), midline labioscrotal fusion (scrotum), and prostatic budding.',
        descVi: 'DHT thúc đẩy kéo dài củ sinh dục, khép khóa nếp niệu-sinh dục từ sau ra trước (niệu đạo xốp), hợp nhất gờ môi-bìu (bìu) và nảy mầm tiền liệt.'
      },
      {
        id: 'xx_ext',
        x: 209, y: 148, w: 155, h: 44, color: '#d95b7a', targetOrigin: 2,
        labelEn: 'No Fetal DHT / AR Signaling',
        labelVi: 'Không Tín Hiệu DHT / AR',
        subEn: 'Unfused Primordial Pathway',
        subVi: 'Con đường không hợp nhất',
        descEn: 'Without local DHT-AR activation (or in CAIS due to AR loss-of-function), urogenital folds remain parted and labioscrotal swellings remain unfused.',
        descVi: 'Khi không có kích hoạt DHT-AR tại chỗ (hoặc mất chức năng AR trong CAIS), nếp niệu-sinh dục và gờ môi-bìu giữ nguyên trạng thái tách mở.'
      },
      {
        id: 'xx_morph',
        x: 209, y: 214, w: 155, h: 40, color: '#8b62c9', targetOrigin: 4,
        labelEn: 'Clitoris · Labia · Vestibule',
        labelVi: 'Âm vật · Môi âm hộ · Tiền đình',
        subEn: 'Unfused External Phenotype',
        subVi: 'Kiểu hình ngoài tách mở',
        descEn: 'Genital tubercle forms clitoris + hood; urogenital folds form translucent labia minora; labioscrotal swellings form smooth labia majora; urogenital sinus opens into vestibule.',
        descVi: 'Củ sinh dục tạo âm vật & mũ; nếp niệu-sinh dục tạo môi bé bán trong; gờ môi-bìu tạo môi lớn mịn; xoang niệu-sinh dục mở thành tiền đình.'
      }
    ],
    edges: [
      ['sry', 'leydig'],
      ['leydig', 'srd5a2'],
      ['srd5a2', 'xy_ext'],
      ['wnt4', 'xx_ext'],
      ['xx_ext', 'xx_morph']
    ]
  },
  {
    id: 'descent',
    titleKey: 'cascade2Title',
    viewBox: '0 0 380 185',
    nodes: [
      {
        id: 'insl3',
        x: 16, y: 14, w: 160, h: 46, color: '#48a87a', targetOrigin: 5,
        labelEn: 'Phase 1: Leydig INSL3',
        labelVi: 'Pha 1: Hormone INSL3',
        subEn: 'Weeks 8–15 · Transabdominal',
        subVi: 'Tuần 8–15 · Trong ổ bụng',
        descEn: 'Insulin-like peptide 3 (INSL3) binds RXFP2 on the gubernaculum, causing swelling that anchors the testis near the deep inguinal ring as the abdominal cavity grows.',
        descVi: 'INSL3 gắn thụ thể RXFP2 trên dây chằng bìu (gubernaculum), làm phì đại neo giữ tinh hoàn sát lỗ bẹn sâu khi ổ bụng dài ra.'
      },
      {
        id: 'cgrp',
        x: 204, y: 14, w: 160, h: 46, color: '#38bdf8', targetOrigin: 5,
        labelEn: 'Phase 2: Androgens + CGRP',
        labelVi: 'Pha 2: Androgen + CGRP',
        subEn: 'Weeks 25–35 · Inguinoscrotal',
        subVi: 'Tuần 25–35 · Qua ống bẹn',
        descEn: 'Androgens act on the genitofemoral nerve to release Calcitonin Gene-Related Peptide (CGRP), driving rhythmic gubernacular migration through the inguinal canal into the scrotum.',
        descVi: 'Androgen tác động lên thần kinh sinh dục-đùi giải phóng CGRP, điều phối dây chằng bìu kéo tinh hoàn đi qua ống bẹn xuống đáy bìu.'
      },
      {
        id: 'scrotal_pos',
        x: 16, y: 112, w: 348, h: 52, color: '#3e96b8', targetOrigin: 5,
        labelEn: 'Scrotal Position & Physiological Left-Lower Asymmetry',
        labelVi: 'Vị Trí Trong Bìu & Bất Đối Xứng Tinh Hoàn Trái Thấp',
        subEn: 'Left spermatic cord longer · Left gonadal vein → Left renal vein (90°)',
        subVi: 'Thừng tinh trái dài hơn · TM tinh trái → TM thận trái (90°)',
        descEn: 'Testes settle ~2–3 °C below core temperature; left testis naturally descends ~8–12 mm lower than right. Disruption of Phase 2 causes inguinal cryptorchidism.',
        descVi: 'Tinh hoàn ổn định thấp hơn thân nhiệt ~2–3 °C; tinh hoàn trái thấp hơn phải ~8–12 mm. Ngưng trệ Pha 2 gây tinh hoàn ẩn ống bẹn.'
      }
    ],
    edges: [
      ['insl3', 'cgrp'],
      ['insl3', 'scrotal_pos'],
      ['cgrp', 'scrotal_pos']
    ]
  },
  {
    id: 'hemodynamics',
    titleKey: 'cascade3Title',
    viewBox: '0 0 380 240',
    nodes: [
      {
        id: 's2s4',
        x: 16, y: 12, w: 162, h: 42, color: '#38bdf8', targetOrigin: 0,
        labelEn: 'Pelvic Splanchnic (S2–S4)',
        labelVi: 'TK Tạng Chậu (S2–S4)',
        subEn: 'NANC Cavernous Nerves',
        subVi: 'TK Thể Hang Phó Giao Cảm',
        descEn: 'Afferent pudendal tactile or central erotic signals activate sacral parasympathetic (S2–S4) cavernous nerves releasing Nitric Oxide via neuronal NOS (nNOS).',
        descVi: 'Tín hiệu cảm giác thẹn hoặc trung ương hoạt hóa sợi phó giao cảm cùng S2–S4 tại dây thần kinh thể hang, giải phóng Nitric Oxide qua nNOS.'
      },
      {
        id: 'no_sgc',
        x: 202, y: 12, w: 162, h: 42, color: '#f43f5e', targetOrigin: 1,
        labelEn: 'NO → sGC → ↑ cGMP',
        labelVi: 'NO → sGC → ↑ cGMP',
        subEn: 'nNOS + Shear-Stress eNOS',
        subVi: 'nNOS + eNOS Nội Mạc Mạch',
        descEn: 'Nitric oxide diffuses into trabecular & helicine vascular smooth muscle, activating soluble guanylyl cyclase (sGC) to convert GTP into cGMP; shear stress sustains endothelial eNOS.',
        descVi: 'NO khuếch tán vào tế bào cơ trơn bè mạch & động mạch xoắn, kích hoạt guanylyl cyclase hòa tan (sGC) chuyển GTP thành cGMP; lực trượt dòng máu duy trì eNOS.'
      },
      {
        id: 'relax',
        x: 16, y: 92, w: 162, h: 46, color: '#e09145', targetOrigin: 1,
        labelEn: 'PKG → ↓ [Ca²⁺]i Relaxation',
        labelVi: 'PKG → ↓ [Ca²⁺]i Giãn Cơ',
        subEn: 'Helicine Artery Dilation',
        subVi: 'Giãn Động Mạch Xoắn',
        descEn: 'cGMP activates Protein Kinase G (PKG), hyperpolarizing smooth muscle and sequestering Ca²⁺. Helicine arteries dilate, surging arterial inflow into cavernosal & vestibular bulb sinusoids.',
        descVi: 'cGMP hoạt hóa PKG làm giảm Ca²⁺ nội bào, giãn cơ trơn động mạch xoắn và bè hang, làm tăng vọt dòng máu động mạch đổ vào thể hang và hành tiền đình.'
      },
      {
        id: 'veno',
        x: 202, y: 92, w: 162, h: 46, color: '#d95b7a', targetOrigin: 2,
        labelEn: 'Veno-Occlusion & Blush',
        labelVi: 'Chèn Ép Tĩnh Mạch & Sung Huyết',
        subEn: 'ICP > 90 mmHg · Transudation',
        subVi: 'Áp lực > 90 mmHg · Tiết dịch ẩm',
        descEn: 'Expanding sinusoids compress subtunical emissary veins against the rigid tunica albuginea (veno-occlusion), driving full erection/clitoral-bulb tumescence, mucosal blush, and vaginal transudation.',
        descVi: 'Các xoang giãn căng ép dẹt tĩnh mạch xuyên vào màng trắng cứng (tắc tĩnh mạch cơ học), duy trì độ cương, ửng đỏ niêm mạc và thấm dịch bôi trơn.'
      },
      {
        id: 'pde5',
        x: 68, y: 174, w: 244, h: 48, color: '#8b62c9', targetOrigin: 1,
        labelEn: 'PDE5 Hydrolysis (cGMP → 5′-GMP) → Detumescence',
        labelVi: 'Men PDE5 Phân Hủy (cGMP → 5′-GMP) → Xìu Mềm',
        subEn: 'Target of PDE5 Inhibitors (Sildenafil / Tadalafil)',
        subVi: 'Đích tác động của thuốc ức chế PDE5 (Sildenafil / Tadalafil)',
        descEn: 'Phosphodiesterase-5 (PDE5) breaks down cGMP, restoring α1-sympathetic basal tone. PDE5 inhibitors preserve NO-generated cGMP to treat vasculogenic erectile dysfunction.',
        descVi: 'Men PDE5 phân hủy cGMP, phục hồi trương lực giao cảm α1 làm xìu mềm. Thuốc ức chế PDE5 bảo tồn cGMP nội sinh giúp điều trị rối loạn cương.'
      }
    ],
    edges: [
      ['s2s4', 'no_sgc'],
      ['no_sgc', 'relax'],
      ['relax', 'veno'],
      ['veno', 'pde5']
    ]
  }
];
