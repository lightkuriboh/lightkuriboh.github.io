export const ORIGIN_GROUPS = {
  1: {
    id: 1,
    key: 'tubercle',
    colorHex: '#e09145',
    colorRgb: [0.878, 0.569, 0.271],
    en: 'Genital Tubercle',
    vi: 'Củ sinh dục',
    latin: 'Tuberculum genitale'
  },
  2: {
    id: 2,
    key: 'folds',
    colorHex: '#d95b7a',
    colorRgb: [0.851, 0.357, 0.478],
    en: 'Urogenital Folds',
    vi: 'Nếp niệu-sinh dục',
    latin: 'Plicae urogenitales'
  },
  3: {
    id: 3,
    key: 'swellings',
    colorHex: '#3e96b8',
    colorRgb: [0.243, 0.588, 0.722],
    en: 'Labioscrotal Swellings',
    vi: 'Gờ môi-bìu',
    latin: 'Tori labioscrotales'
  },
  4: {
    id: 4,
    key: 'sinus',
    colorHex: '#8b62c9',
    colorRgb: [0.545, 0.384, 0.788],
    en: 'Urogenital Sinus',
    vi: 'Xoang niệu-sinh dục',
    latin: 'Sinus urogenitalis'
  },
  5: {
    id: 5,
    key: 'gonads',
    colorHex: '#48a87a',
    colorRgb: [0.282, 0.659, 0.478],
    en: 'Gonads & Gubernaculum',
    vi: 'Tuyến sinh dục & Dây chằng',
    latin: 'Gonades et Gubernaculum'
  },
  0: {
    id: 0,
    key: 'pelvis',
    colorHex: '#94a3b8',
    colorRgb: [0.68, 0.67, 0.64],
    en: 'Pelvic Base & Support',
    vi: 'Khung chậu & Nâng đỡ',
    latin: 'Regio pudendalis / Pelvis'
  }
};

export const HOMOLOGY_MATRIX = [
  {
    originId: 1,
    primordium: {
      en: 'Genital Tubercle',
      vi: 'Củ sinh dục',
      latin: 'Tuberculum genitale'
    },
    xx: {
      en: 'Glans clitoridis, body & crura (corpora cavernosa), clitoral prepuce (hood)',
      vi: 'Quy đầu âm vật, thân & trụ thể hang âm vật, mũ (bao quy đầu) âm vật'
    },
    xy: {
      en: 'Glans penis, corona, body & crura (corpora cavernosa), dorsal prepuce',
      vi: 'Quy đầu dương vật, vành quy đầu, thân & trụ thể hang, bao quy đầu mặt lưng'
    },
    signal: {
      en: 'DHT → AR elongation (XY); SHH & FGF8 distal outgrowth (both)',
      vi: 'DHT → AR kéo dài (XY); SHH & FGF8 tăng trưởng ngọn (cả hai giới)'
    }
  },
  {
    originId: 2,
    primordium: {
      en: 'Urogenital (Urethral) Folds',
      vi: 'Nếp niệu-sinh dục (Nếp niệu đạo)',
      latin: 'Plicae urogenitales'
    },
    xx: {
      en: 'Labia minora, frenulum of clitoris, fourchette, vestibular bulbs (with bulbospongiosus)',
      vi: 'Môi bé, hãm âm vật, hãm môi âm hộ (fourchette), hành tiền đình'
    },
    xy: {
      en: 'Zippered ventral shaft skin, spongy (penile) urethra, corpus spongiosum, median penile raphe',
      vi: 'Da mặt bụng thân dương vật, niệu đạo xốp khép kín, thể xốp, đường đan dương vật'
    },
    signal: {
      en: 'DHT-driven posterior-to-anterior zippering fusion (Wk 9–14)',
      vi: 'DHT điều khiển quá trình khép khóa từ sau ra trước (Tuần 9–14)'
    }
  },
  {
    originId: 3,
    primordium: {
      en: 'Labioscrotal Swellings',
      vi: 'Gờ môi-bìu',
      latin: 'Tori labioscrotales'
    },
    xx: {
      en: 'Labia majora, anterior & posterior labial commissures, mons pubis continuity',
      vi: 'Môi lớn, mép môi trước & mép môi sau, liên tiếp gò mu'
    },
    xy: {
      en: 'Scrotum, dartos fascia & corrugated rugae, median scrotal raphe & septum',
      vi: 'Bìu, cân-cơ bìu (Dartos) & nếp nhăn bìu, đường đan & vách ngăn bìu'
    },
    signal: {
      en: 'High local 5α-reductase type 2 → DHT midline migration & fusion',
      vi: 'Hoạt tính cao 5α-reductase tuýp 2 tại chỗ → DHT di cư & hợp nhất đường giữa'
    }
  },
  {
    originId: 4,
    primordium: {
      en: 'Urogenital Sinus',
      vi: 'Xoang niệu-sinh dục',
      latin: 'Sinus urogenitalis'
    },
    xx: {
      en: 'Vaginal vestibule, lower vagina/hymen, greater vestibular (Bartholin) & paraurethral (Skene) glands',
      vi: 'Tiền đình âm đạo, phần dưới âm đạo/màng trinh, tuyến Bartholin & tuyến Skene'
    },
    xy: {
      en: 'Prostatic & membranous urethra, prostate gland, bulbourethral (Cowper) glands, prostatic utricle',
      vi: 'Niệu đạo tiền liệt & màng, tuyến tiền liệt, tuyến hành-niệu đạo (Cowper), túi bầu dục'
    },
    signal: {
      en: 'Endodermal canalization; prostatic budding requires paracrine mesenchymal DHT',
      vi: 'Tạo lòng nội bì; nảy mầm tiền liệt cần tín hiệu DHT cận tiết từ trung mô'
    }
  },
  {
    originId: 5,
    primordium: {
      en: 'Gonads, Ducts & Gubernaculum',
      vi: 'Tuyến sinh dục, Ống & Dây chằng dẫn',
      latin: 'Gonades, Ductus et Gubernaculum'
    },
    xx: {
      en: 'Intrapelvic ovaries, ovarian ligament + round ligament of uterus (entering labium majus), epoophoron',
      vi: 'Buồng trứng trong chậu, dây chằng riêng buồng trứng + dây chằng tròn tử cung, vật trên buồng trứng'
    },
    xy: {
      en: 'Descended testes (left lower), epididymis, vas deferens & pampiniform plexus, scrotal ligament',
      vi: 'Tinh hoàn xuống bìu (trái thấp hơn), mào tinh, ống dẫn tinh & đám rối hình dây leo, dây chằng bìu'
    },
    signal: {
      en: 'SRY/SOX9, AMH, Testosterone (Wolffian), INSL3 + Androgens (2-phase descent)',
      vi: 'SRY/SOX9, AMH, Testosterone (ống Wolff), INSL3 + Androgen (đi xuống 2 pha)'
    }
  }
];

export const DEVELOPMENT_MILESTONES = [
  {
    id: 'wk7',
    t: 0.0,
    shortEn: 'Wk 7',
    shortVi: 'Tuần 7',
    labelEn: 'Week 7 (Indifferent)',
    labelVi: 'Tuần 7 (Giai đoạn bất định)',
    crlEn: 'CRL ~20 mm',
    crlVi: 'Chiều dài đầu-mông ~20 mm',
    noteEn: 'Bipotential stage: genital tubercle, open urethral groove flanked by urogenital folds, and lateral labioscrotal swellings are morphologically identical in 46,XX and 46,XY embryos.',
    noteVi: 'Giai đoạn lưỡng tiềm: củ sinh dục, rãnh niệu đạo mở nằm giữa hai nếp niệu-sinh dục và hai gờ môi-bìu bên ngoài có hình thái giống hệt nhau ở phôi 46,XX và 46,XY.'
  },
  {
    id: 'wk9',
    t: 0.16,
    shortEn: 'Wk 9',
    shortVi: 'Tuần 9',
    labelEn: 'Week 9 (DHT Initiation)',
    labelVi: 'Tuần 9 (Khởi phát DHT)',
    crlEn: 'CRL ~45 mm',
    crlVi: 'CRL ~45 mm',
    noteEn: 'Leydig-cell testosterone is converted by 5α-reductase type 2 into DHT in 46,XY genital skin: anogenital distance widens and the genital tubercle begins elongating into a phallus.',
    noteVi: 'Testosterone từ tế bào Leydig được men 5α-reductase tuýp 2 chuyển thành DHT tại da sinh dục 46,XY: khoảng cách hậu môn-sinh dục giãn rộng và củ sinh dục bắt đầu dài ra.'
  },
  {
    id: 'wk12',
    t: 0.34,
    shortEn: 'Wk 12',
    shortVi: 'Tuần 12',
    labelEn: 'Week 12 (Fold Zippering)',
    labelVi: 'Tuần 12 (Khép khóa niệu đạo)',
    crlEn: 'CRL ~80 mm',
    crlVi: 'CRL ~80 mm',
    noteEn: 'Urogenital folds zipper posterior-to-anterior along the ventral phallus in XY (forming spongy urethra), while remaining unfused as thin labia minora framing the vestibule in XX.',
    noteVi: 'Ở XY, nếp niệu-sinh dục khép khóa từ sau ra trước dọc mặt bụng (tạo niệu đạo xốp); ở XX, hai nếp giữ mở tạo môi bé ôm lấy tiền đình âm đạo.'
  },
  {
    id: 'wk16',
    t: 0.50,
    shortEn: 'Wk 16',
    shortVi: 'Tuần 16',
    labelEn: 'Week 16 (Midline Fusion)',
    labelVi: 'Tuần 16 (Hợp nhất đường giữa)',
    crlEn: 'CRL ~140 mm',
    crlVi: 'CRL ~140 mm',
    noteEn: 'Labioscrotal swellings complete midline raphe fusion in XY and prepuce begins enveloping the glans; ectodermal ingrowth canalizes the glanular meatus. INSL3 completes transabdominal descent.',
    noteVi: 'Gờ môi-bìu hoàn tất hợp nhất đường đan bìu ở XY và bao quy đầu bắt đầu trùm quy đầu; ngoại bì tạo lòng lỗ niệu đạo ngoài. INSL3 hoàn tất pha đi xuống trong ổ bụng.'
  },
  {
    id: 'wk24',
    t: 0.65,
    shortEn: 'Wk 24',
    shortVi: 'Tuần 24',
    labelEn: 'Week 24 (Inguinal Phase)',
    labelVi: 'Tuần 24 (Pha qua ống bẹn)',
    crlEn: 'Fetal ~30 cm',
    crlVi: 'Thai ~30 cm',
    noteEn: 'Androgen-dependent Phase 2 testicular descent begins: testes traverse the inguinal canal guided by the gubernaculum toward the scrotal pouches; in XX, ovaries remain intrapelvic.',
    noteVi: 'Khởi phát Pha 2 tinh hoàn đi xuống phụ thuộc androgen: tinh hoàn trượt qua ống bẹn theo dây chằng bìu; ở XX, buồng trứng lưu lại trong khung chậu.'
  },
  {
    id: 'birth',
    t: 0.78,
    shortEn: 'Birth',
    shortVi: 'Sơ sinh',
    labelEn: 'Term Birth (Wk 38–40)',
    labelVi: 'Trẻ Sơ Sinh Đủ Tháng',
    crlEn: 'Term Newborn',
    crlVi: 'Sơ sinh đủ tháng',
    noteEn: 'Both testes normally occupy the rugated scrotum (left slightly lower). Prepuce is typically physiologically adherent to the glans; maternal estrogen causes transient labial fullness in XX.',
    noteVi: 'Hai tinh hoàn thường đã xuống trọn vẹn trong bìu có nếp nhăn (trái thấp hơn nhẹ). Bao quy đầu thường dính sinh lý; estrogen từ mẹ làm môi âm hộ bé gái hơi đầy tạm thời.'
  },
  {
    id: 'puberty',
    t: 0.90,
    shortEn: 'Puberty',
    shortVi: 'Dậy thì',
    labelEn: 'Puberty (Tanner III–IV)',
    labelVi: 'Dậy Thì (Tanner III–IV)',
    crlEn: 'HPG Axis Surge',
    crlVi: 'Hoạt hóa trục HPG',
    noteEn: 'GnRH → LH/FSH surge drives rapid gonadal volume expansion (testes > 12 mL), increased scrotal rugation/pigmentation, phallic growth, or estrogenic labial & mucosal maturation.',
    noteVi: 'Tăng vọt trục GnRH → LH/FSH thúc đẩy tăng nhanh thể tích tuyến sinh dục (tinh hoàn > 12 mL), đậm sắc tố & rõ nếp bìu, phát triển thể hang hoặc trưởng thành niêm mạc môi âm hộ.'
  },
  {
    id: 'adult',
    t: 1.0,
    shortEn: 'Adult',
    shortVi: 'Trưởng thành',
    labelEn: 'Adulthood (Tanner V)',
    labelVi: 'Trưởng Thành (Tanner V)',
    crlEn: 'Mature Anatomy',
    crlVi: 'Giải phẫu trưởng thành',
    noteEn: 'Full adult proportions, gravity-draped penoscrotal suspension with ~9 mm left-lower testicular asymmetry, mature fibro-adipose labia majora, translucent labia minora, and full NO-cGMP hemodynamic capacity.',
    noteVi: 'Tỷ lệ trưởng thành hoàn chỉnh, độ rủ trọng lực dương vật-bìu kèm tinh hoàn trái thấp ~9 mm, môi lớn mô mỡ-xơ đầy đặn, môi bé bán trong và đáp ứng huyết động NO–cGMP hoàn thiện.'
  }
];

export function getMilestoneForStage(tVal) {
  let closest = DEVELOPMENT_MILESTONES[0];
  let best = Infinity;
  for (const m of DEVELOPMENT_MILESTONES) {
    const d = Math.abs(m.t - tVal);
    if (d < best) {
      best = d;
      closest = m;
    }
  }
  return closest;
}
