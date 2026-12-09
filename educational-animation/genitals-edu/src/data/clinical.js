// Seven Higher-Education Interactive Clinical Correlates
// Each entry drives direct procedural 3D morph overrides in geometry.js

export const CLINICAL_CORRELATES = [
  {
    id: 'hypospadias',
    karyotype: '46,XY',
    windowEn: 'Weeks 9–14',
    windowVi: 'Tuần 9–14',
    titleEn: '1. Hypospadias (Ventral Urethral Zippering Arrest)',
    titleVi: '1. Lỗ Tiểu Đóng Thấp (Ngưng Khép Khóa Niệu Đạo Bụng)',
    shortEn: 'Hypospadias · Mid-shaft ventral meatus & dorsal hooded prepuce',
    shortVi: 'Lỗ tiểu đóng thấp · Lỗ tiểu mặt bụng & bao quy đầu dạng mũ lưng',
    summaryEn: 'Incomplete posterior-to-anterior fusion of the urogenital folds leaves the external urethral meatus on the ventral penile shaft, accompanied by a ventrally deficient "dorsal hooded" prepuce and ventral chordee.',
    summaryVi: 'Sự khép khóa không hoàn toàn từ sau ra trước của nếp niệu-sinh dục khiến lỗ niệu đạo ngoài mở lệch ở mặt bụng thân dương vật, kèm bao quy đầu hở mặt bụng ("mũ trùm mặt lưng") và cong bụng dương vật.',
    mechanismEn: 'Embryology: Focal arrest of DHT-regulated urethral fold fusion along the ventral urethral groove. Note: Avoid routine neonatal circumcision because the dorsal hooded prepuce is preserved for surgical urethroplasty (TIP/Snodgrass repair).',
    mechanismVi: 'Phôi thai học: Ngưng trệ cục bộ quá trình khép nếp niệu đạo phụ thuộc DHT. Lưu ý lâm sàng: Không cắt bao quy đầu sơ sinh vì vạt da bao quy đầu lưng cần giữ lại để tạo hình niệu đạo.',
    simState: {
      sexMorph: 1.0,
      stage: 1.0,
      arousal: 0.42,
      opacity: 1.0,
      cutaway: 0.0,
      cutawayMode: 'anterior',
      highlightStructure: 10,
      camera: { yaw: 0.38, pitch: -0.32, dist: 19.5 }
    }
  },
  {
    id: 'srd5a2',
    karyotype: '46,XY · SRD5A2',
    windowEn: 'Wk 8–14 → Puberty',
    windowVi: 'Tuần 8–14 → Dậy thì',
    hasVariants: true,
    variants: [
      { id: 'birth', labelKey: 'btnVariantBirth', stage: 0.78, sexMorph: 0.34, arousal: 0.05 },
      { id: 'puberty', labelKey: 'btnVariantPuberty', stage: 0.94, sexMorph: 0.76, arousal: 0.25 }
    ],
    titleEn: '2. 5α-Reductase Type 2 Deficiency (SRD5A2)',
    titleVi: '2. Thiếu Hụt Men 5α-Reductase Tuýp 2 (SRD5A2)',
    shortEn: '5α-Reductase-2 Deficiency · Impaired T → DHT conversion',
    shortVi: 'Thiếu 5α-Reductase-2 · Suy giảm chuyển đổi T → DHT',
    summaryEn: 'Autosomal recessive SRD5A2 loss impairs peripheral T → DHT conversion: internal Wolffian ducts and testes develop normally (with normal AMH suppressing the uterus), but neonatal external genitalia are undervirilized (clitoromegaly-like phallus, bifid scrotum).',
    summaryVi: 'Đột biến lặn nhiễm sắc thể thường ở SRD5A2 làm giảm chuyển T → DHT tại mô đích: ống Wolff và tinh hoàn phát triển bình thường (AMH tiêu biến tử cung), nhưng cơ quan sinh dục ngoài lúc sinh kém nam hóa (bìu chẻ đôi, phì đại củ sinh dục).',
    mechanismEn: 'Toggle Birth vs. Puberty: At puberty, the dramatic rise in serum Testosterone (and peripheral 5α-reductase type 1) directly activates androgen receptors, driving pronounced phallic growth, rugation, and testicular descent into the bifid scrotum.',
    mechanismVi: 'Chuyển đổi Sơ sinh / Dậy thì: Đến tuổi dậy thì, nồng độ Testosterone tăng mạnh (cùng men 5α-reductase tuýp 1) kích hoạt trực tiếp AR gây nam hóa mạnh mẽ và tinh hoàn xuống bìu.',
    simState: {
      sexMorph: 0.34,
      stage: 0.78,
      arousal: 0.05,
      opacity: 0.55,
      cutaway: 0.45,
      cutawayMode: 'anterior',
      highlightStructure: 13,
      camera: { yaw: 0.25, pitch: -0.10, dist: 20.5 }
    }
  },
  {
    id: 'cais',
    karyotype: '46,XY · AR (Xq12)',
    windowEn: 'Wk 8–Adult',
    windowVi: 'Tuần 8–Trưởng thành',
    titleEn: '3. Complete Androgen Insensitivity Syndrome (CAIS)',
    titleVi: '3. Hội Chứng Không Nhạy Cảm Androgen Hoàn Toàn (CAIS)',
    shortEn: 'CAIS (46,XY) · Female external phenotype with undescended testes',
    shortVi: 'CAIS (46,XY) · Kiểu hình ngoài nữ kèm tinh hoàn ẩn trong ống bẹn',
    summaryEn: 'X-linked loss-of-function mutation in the Androgen Receptor (AR) renders target tissues completely unresponsive to both Testosterone and DHT. External genitalia follow the typical 46,XX pathway while functional testes remain undescended in the inguinal canal or abdomen.',
    summaryVi: 'Đột biến mất chức năng thụ thể Androgen (AR trên Xq12) làm mô đích hoàn toàn không đáp ứng với T và DHT. Cơ quan sinh dục ngoài phát triển hoàn toàn kiểu nữ, trong khi hai tinh hoàn vẫn nằm ẩn trong ống bẹn hoặc ổ bụng.',
    mechanismEn: 'Inspect the open cutaway window: Notice smooth labia majora, translucent labia minora, and a blind urogenital-sinus vaginal pouch (AMH regresses Müllerian structures), alongside bilateral undescended inguinal testes. Aromatization of high T → Estradiol drives breast development at puberty.',
    mechanismVi: 'Quan sát qua cửa sổ cắt lớp: Môi lớn mịn, môi bé bán trong và túi cùng âm đạo ngắn (vì AMH vẫn làm tiêu biến ống Müller), kèm hai tinh hoàn nằm ẩn vùng ống bẹn. Hương hóa T cao thành Estradiol giúp phát triển tuyến vú khi dậy thì.',
    simState: {
      sexMorph: 0.0,
      stage: 1.0,
      arousal: 0.1,
      opacity: 0.42,
      cutaway: 0.62,
      cutawayMode: 'anterior',
      highlightStructure: 22,
      camera: { yaw: 0.24, pitch: 0.08, dist: 20.8 }
    }
  },
  {
    id: 'cah',
    karyotype: '46,XX · CYP21A2',
    windowEn: 'Weeks 8–14',
    windowVi: 'Tuần 8–14',
    titleEn: '4. Congenital Adrenal Hyperplasia (21-Hydroxylase CAH)',
    titleVi: '4. Tăng Sản Thượng Thận Bẩm Sinh (Thiếu 21-Hydroxylase)',
    shortEn: '46,XX CAH (Prader III–IV) · Virilized external genitalia, intact ovaries',
    shortVi: 'CAH 46,XX (Prader III–IV) · Nam hóa cơ quan ngoài, buồng trứng bình thường',
    summaryEn: '21-Hydroxylase deficiency impairs cortisol synthesis → elevated ACTH → adrenal shunting into excess androgens during Weeks 8–14. 46,XX external genitalia undergo Prader III–IV virilization (clitoromegaly, partial posterior labial fusion) while internal ovaries and Müllerian organs remain intact.',
    summaryVi: 'Thiếu men 21-hydroxylase giảm tổng hợp cortisol → tăng ACTH → thượng thận tăng sản xuất androgen quá mức ở Tuần 8–14. Cơ quan ngoài phôi 46,XX bị nam hóa (phì đại âm vật, dính một phần môi lớn sau) nhưng buồng trứng và tử cung bên trong vẫn bình thường.',
    mechanismEn: 'Inspect cutaway: External tubercle enlargement and partial labioscrotal rugation contrast clearly with the high intrapelvic ovaries and round ligaments (no testes, no AMH).',
    mechanismVi: 'Quan sát lớp sâu: Củ sinh dục phì đại và gờ môi-bìu dính một phần, đối lập rõ với buồng trứng nằm cao trong khung chậu và dây chằng tròn (không có tinh hoàn, không có AMH).',
    simState: {
      sexMorph: 0.56,
      stage: 0.86,
      arousal: 0.12,
      opacity: 0.45,
      cutaway: 0.55,
      cutawayMode: 'anterior',
      highlightStructure: 1,
      camera: { yaw: 0.28, pitch: -0.05, dist: 20.5 }
    }
  },
  {
    id: 'cryptorchidism',
    karyotype: '46,XY · Phase 2 Arrest',
    windowEn: 'Weeks 25–35',
    windowVi: 'Tuần 25–35',
    titleEn: '5. Unilateral Cryptorchidism (Inguinal Testicular Arrest)',
    titleVi: '5. Tinh Hoàn Ẩn Một Bên (Ngưng Xuống Tại Ống Bẹn)',
    shortEn: 'Right inguinal cryptorchidism · Empty hypoplastic right hemiscrotum',
    shortVi: 'Tinh hoàn ẩn ống bẹn phải · Nửa bìu phải rỗng kém phát triển',
    summaryEn: 'Failure of Phase 2 (inguinoscrotal) testicular descent arrests the right testis inside the inguinal canal, leaving an empty, less pendulous right hemiscrotum while the left testis rests normally low in the left pouch.',
    summaryVi: 'Rối loạn Pha 2 tinh hoàn đi xuống qua ống bẹn làm tinh hoàn phải kẹt lại trong ống bẹn, để lại nửa bìu phải rỗng và kém rủ trong khi tinh hoàn trái nằm đúng vị trí thấp sinh lý.',
    mechanismEn: 'Prolonged elevated temperature (> 35 °C) in the inguinal canal impairs germ-cell maturation (infertility risk) and increases testicular germ-cell tumor risk ~4–8×. Orchidopexy is recommended between 6–18 months of age.',
    mechanismVi: 'Nhiệt độ cao kéo dài (> 35 °C) trong ống bẹn làm tổn thương tế bào mầm (nguy cơ vô sinh) và tăng nguy cơ ung thư tế bào mầm tinh hoàn gấp 4–8 lần. Phẫu thuật hạ tinh hoàn khuyến cáo lúc 6–18 tháng tuổi.',
    simState: {
      sexMorph: 1.0,
      stage: 0.82,
      arousal: 0.08,
      opacity: 0.36,
      cutaway: 0.72,
      cutawayMode: 'anterior',
      highlightStructure: 23,
      camera: { yaw: 0.16, pitch: 0.04, dist: 20.5 }
    }
  },
  {
    id: 'varicocele',
    karyotype: '46,XY · Vascular',
    windowEn: 'Adolescence / Adult',
    windowVi: 'Thanh thiếu niên / Trưởng thành',
    titleEn: '6. Left Varicocele & Physiological Asymmetry',
    titleVi: '6. Giãn Tĩnh Mạch Thừng Tinh Trái & Bất Đối Xứng Sinh Lý',
    shortEn: 'Left pampiniform venous dilation ("bag of worms") & lower left testis',
    shortVi: 'Giãn ngoằn ngoèo đám rối hình dây leo trái & tinh hoàn trái rủ thấp',
    summaryEn: 'Illustrates the anatomical basis for both normal left-lower testicular asymmetry and why > 85% of varicoceles arise on the left: the left gonadal vein ascends vertically to join the left renal vein at a 90° angle (higher hydrostatic pressure + SMA/aorta nutcracker compression).',
    summaryVi: 'Minh họa cơ sở giải phẫu giải thích cả bất đối xứng tinh hoàn trái thấp sinh lý lẫn > 85% giãn tĩnh mạch thừng tinh ở bên trái: tĩnh mạch tinh trái đổ vuông góc 90° vào tĩnh mạch thận trái (áp lực thủy tĩnh cao + hiệu ứng kẹp hạt dẻ).',
    mechanismEn: 'Inspect the open left scrotal cutaway: Tortuous, engorged blue-violet coils of the left pampiniform venous plexus cluster directly superior to the lower-hanging left testis, disrupting countercurrent cooling.',
    mechanismVi: 'Quan sát cửa sổ cắt lớp bìu trái: Búi tĩnh mạch hình dây leo giãn ngoằn ngoèo xanh tím tụ dày phía trên tinh hoàn trái rủ thấp, làm suy giảm cơ chế trao đổi nhiệt ngược dòng.',
    simState: {
      sexMorph: 1.0,
      stage: 1.0,
      arousal: 0.12,
      opacity: 0.3,
      cutaway: 0.8,
      cutawayMode: 'anterior',
      highlightStructure: 25,
      camera: { yaw: -0.32, pitch: -0.06, dist: 19.5 }
    }
  },
  {
    id: 'hemodynamics_clinical',
    karyotype: 'NO–cGMP–PDE5 Axis',
    windowEn: 'Adult Physiology',
    windowVi: 'Sinh lý trưởng thành',
    hasVariants: true,
    variants: [
      { id: 'priapism', labelKey: 'btnVariantPriapism', stage: 1.0, sexMorph: 1.0, arousal: 1.0 },
      { id: 'ed', labelKey: 'btnVariantED', stage: 1.0, sexMorph: 1.0, arousal: 0.22 }
    ],
    titleEn: '7. NO–cGMP Vasocongestion: Ischemic Priapism vs. ED',
    titleVi: '7. Huyết Động NO–cGMP: Cương Đau Thiếu Máu & Rối Loạn Cương',
    shortEn: 'Hemodynamic extremes · Cavernosal veno-occlusion vs. impaired NO inflow',
    shortVi: 'Thái cực huyết động · Tắc nghẽn tĩnh mạch thể hang so với suy giảm NO',
    summaryEn: 'Compares ischemic (low-flow) priapism—persistent > 4 h veno-occlusive engorgement of rigid corpora cavernosa with a relatively soft glans/corpus spongiosum—against vasculogenic/neurogenic erectile dysfunction caused by impaired endothelial eNOS/nNOS signaling.',
    summaryVi: 'So sánh cương đau thiếu máu (dòng thấp > 4 giờ: hai thể hang cương cứng tắc mạch nhưng quy đầu/thể xốp vẫn tương đối mềm) với rối loạn cương do suy giảm tín hiệu NO từ nội mạc (eNOS) hoặc thần kinh thể hang (nNOS).',
    mechanismEn: 'In Deep Erectile cutaway mode, observe high-pressure dark-crimson cavernosal distension compressing subtunical veins against tunica albuginea, and toggle Impaired NO vs. Ischemic Priapism to compare hemodynamics.',
    mechanismVi: 'Ở chế độ cắt lớp thể cương sâu, quan sát hai thể hang căng tím sẫm chèn ép tĩnh mạch xuyên dưới màng trắng; chuyển đổi giữa Suy giảm NO và Cương đau thiếu máu để đối chiếu huyết động.',
    simState: {
      sexMorph: 1.0,
      stage: 1.0,
      arousal: 1.0,
      opacity: 0.42,
      cutaway: 0.65,
      cutawayMode: 'deep',
      highlightStructure: 4,
      camera: { yaw: 0.56, pitch: 0.14, dist: 21.5 }
    }
  }
];
