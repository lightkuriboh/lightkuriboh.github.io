// 27 Higher-Education Human External Genital & Internal Gonadal/Erectile Structures
// IDs 1..27 map directly to GPU Picking IDs and 3D dynamic anchors computed by geometry.js

export const STRUCTURES = [
  // === Group A: Genital Tubercle Derivatives (1-6) ===
  {
    id: 1,
    originId: 1,
    internal: false,
    en: 'Glans (Glans Penis / Glans Clitoridis)',
    vi: 'Quy đầu (Quy đầu dương vật / Quy đầu âm vật)',
    latin: 'Glans penis / Glans clitoridis',
    homologue: {
      en: 'Glans clitoridis (46,XX) ↔ Glans penis (46,XY)',
      vi: 'Quy đầu âm vật (46,XX) ↔ Quy đầu dương vật (46,XY)'
    },
    histology: {
      en: 'Thin non-keratinized or lightly keratinized stratified squamous mucosa rich in genital corpuscles (Krause-Finger endings) overlying a dense venous plexus continuous with the corpus spongiosum / pars intermedia.',
      vi: 'Biểu mô lát tầng không sừng hóa hoặc sừng hóa rất mỏng giàu tiểu thể xúc giác sinh dục (Krause-Finger), phủ trực tiếp trên đám rối tĩnh mạch dày nối liên tục với thể xốp / phần trung gian.'
    },
    neurovasc: {
      en: 'Dorsal artery & deep dorsal vein (internal pudendal); Dorsal nerve of penis/clitoris (pudendal nerve, S2–S4).',
      vi: 'Động mạch mu & tĩnh mạch mu sâu (thẹn trong); Thần kinh mu dương vật/âm vật (nhánh TK thẹn S2–S4).'
    },
    clinical: {
      en: 'High sensory density drives the afferent limb of the parasympathetic sacral reflex arc (S2–S4 → nNOS release). In ischemic priapism, the glans typically stays soft because corpus spongiosum retains venous outflow.',
      vi: 'Mật độ thụ thể cảm giác dày đặc khởi phát cung phản xạ phó giao cảm cùng S2–S4 (giải phóng nNOS). Trong cương đau thiếu máu, quy đầu thường vẫn mềm vì thể xốp vẫn còn đường thoát tĩnh mạch.'
    },
    camera: { yaw: 0.25, pitch: 0.12, dist: 14.5 }
  },
  {
    id: 2,
    originId: 1,
    internal: false,
    en: 'Corona & Retroglandular Sulcus',
    vi: 'Vành quy đầu & Rãnh quy đầu',
    latin: 'Corona glandis / Collum glandis',
    homologue: {
      en: 'Clitoral coronal margin (46,XX) ↔ Corona & neck of glans penis (46,XY)',
      vi: 'Bờ vành quy đầu âm vật (46,XX) ↔ Vành & cổ quy đầu dương vật (46,XY)'
    },
    histology: {
      en: 'Oblique fibrovascular rim projecting over the retroglandular neck; harbors pearly penile papules (benign angiofibromas) and sebaceous Tyson glands in the coronal sulcus.',
      vi: 'Gờ xơ-mạch chếch nhô lên trên cổ quy đầu; có thể hiện diện chuỗi hạt ngọc dương vật (u xơ mạch lành tính) và tuyến bã Tyson tại rãnh quy đầu.'
    },
    neurovasc: {
      en: 'Terminal circumflex branches of dorsal artery; dense mechanoreceptors via dorsal nerve.',
      vi: 'Nhánh mũ tận của động mạch mu; tập trung cao nhất các cơ thụ thể của thần kinh mu.'
    },
    clinical: {
      en: 'Primary landmark for evaluating paraphimosis (constriction of retracted prepuce behind the corona) and differentiating normal pearly papules from condyloma acuminata.',
      vi: 'Mốc giải phẫu quan trọng khi chẩn đoán nghẹt bao quy đầu (paraphimosis) và phân biệt chuỗi hạt ngọc sinh lý với sùi mào gà.'
    },
    camera: { yaw: 0.45, pitch: 0.2, dist: 13.5 }
  },
  {
    id: 3,
    originId: 1,
    internal: false,
    en: 'Shaft / Body (Corpus Penis / Corpus Clitoridis)',
    vi: 'Thân dương vật / Thân âm vật',
    latin: 'Corpus penis / Corpus clitoridis',
    homologue: {
      en: 'Subcutaneous clitoral body (46,XX) ↔ Pendulous penile shaft (46,XY)',
      vi: 'Thân âm vật dưới da (46,XX) ↔ Thân dương vật (46,XY)'
    },
    histology: {
      en: 'Thin, highly elastic hairless dermis devoid of subcutaneous fat, gliding over loose superficial (Dartos) fascia and dense Buck (deep) fascia enclosing the erectile cylinders.',
      vi: 'Da mỏng đàn hồi cao, không mô mỡ dưới da, trượt tự do trên mạc nông (Dartos) lỏng lẻo và mạc sâu Buck ôm chặt các thể cương.'
    },
    neurovasc: {
      en: 'External & internal pudendal arterial anastomoses; superficial dorsal vein; dorsal & ilioinguinal nerves.',
      vi: 'Vòng nối động mạch thẹn ngoài & thẹn trong; tĩnh mạch mu nông; thần kinh mu và chậu-bẹn.'
    },
    clinical: {
      en: 'Gravity-draped flaccid angle transitions smoothly to erect elevation via intracavernosal pressure (> 90 mmHg). Ventral curvature (chordee) often accompanies hypospadias.',
      vi: 'Góc rủ trọng lực lúc mềm nâng dần khi áp lực thể hang tăng (> 90 mmHg). Cong bụng dương vật (chordee) thường đi kèm lỗ tiểu đóng thấp.'
    },
    camera: { yaw: 0.55, pitch: 0.1, dist: 16.5 }
  },
  {
    id: 4,
    originId: 1,
    internal: true,
    en: 'Corpora Cavernosa & Crura',
    vi: 'Thể hang & Trụ thể hang',
    latin: 'Corpora cavernosa / Crura penis et clitoridis',
    homologue: {
      en: 'Clitoral crura & paired cavernosa (46,XX) ↔ Penile crura & paired dorsal corpora cavernosa (46,XY)',
      vi: 'Trụ & thể hang âm vật (46,XX) ↔ Trụ & đôi thể hang mặt lưng dương vật (46,XY)'
    },
    histology: {
      en: 'Paired trabecular smooth-muscle sinusoids sheathed in thick bilayered collagenous tunica albuginea (inner circular, outer longitudinal) anchored to the ischiopubic rami by crura.',
      vi: 'Đôi khoang xoang cơ trơn bè mạch bọc trong màng trắng (tunica albuginea) hai lớp collagen dày bám chắc vào ngành ngồi-mu qua hai trụ.'
    },
    neurovasc: {
      en: 'Cavernosal (deep) arteries giving helicine branches; subtunical emissary veins; cavernous nerves (S2–S4 nNOS).',
      vi: 'Động mạch thể hang (sâu) tách nhánh động mạch xoắn; tĩnh mạch xuyên dưới màng trắng; thần kinh thể hang (S2–S4 nNOS).'
    },
    clinical: {
      en: 'Site of NO → cGMP sinusoidal relaxation and veno-occlusion against tunica albuginea. Tunica plaque fibrosis causes Peyronie disease; tunica rupture causes penile fracture.',
      vi: 'Nơi diễn ra cơ chế giãn xoang mạch NO → cGMP và chèn ép tĩnh mạch dưới màng trắng. Xơ hóa mảng màng trắng gây bệnh Peyronie; rách màng trắng gây gãy dương vật.'
    },
    camera: { yaw: 0.42, pitch: 0.08, dist: 16.0 }
  },
  {
    id: 5,
    originId: 1,
    internal: false,
    en: 'Prepuce / Clitoral Hood',
    vi: 'Bao quy đầu / Mũ âm vật',
    latin: 'Preputium penis / Preputium clitoridis',
    homologue: {
      en: 'Clitoral hood / prepuce (46,XX) ↔ Penile prepuce / foreskin (46,XY)',
      vi: 'Mũ âm vật (46,XX) ↔ Bao quy đầu dương vật (46,XY)'
    },
    histology: {
      en: 'Specialized double-layered mucocutaneous fold (outer keratinized epidermis, inner moist squamous mucosa with ridged band) exhibiting marked thin-fold translucency at its free rim.',
      vi: 'Nếp da-niêm mạc hai lớp chuyên biệt (mặt ngoài biểu bì sừng hóa, mặt trong niêm mạc ẩm với dải gờ xúc giác), có độ bán trong rõ ở bờ tự do.'
    },
    neurovasc: {
      en: 'Superficial external pudendal & dorsal arterial branches; fine-touch Meissner corpuscles via dorsal nerve.',
      vi: 'Nhánh động mạch thẹn ngoài nông & động mạch mu; giàu tiểu thể Meissner qua thần kinh mu.'
    },
    clinical: {
      en: 'In hypospadias, ventral preputial fusion fails, producing a characteristic "dorsal hooded foreskin." Physiological phimosis in infants resolves spontaneously during childhood.',
      vi: 'Trong lỗ tiểu đóng thấp, mặt bụng bao quy đầu không khép tạo hình ảnh "bao quy đầu dạng mũ trùm mặt lưng". Hẹp bao quy đầu sinh lý ở trẻ nhỏ thường tự cải thiện.'
    },
    camera: { yaw: 0.35, pitch: 0.16, dist: 14.0 }
  },
  {
    id: 6,
    originId: 1,
    internal: false,
    en: 'Frenulum (Preputial / Clitoral)',
    vi: 'Hãm bao quy đầu / Hãm âm vật',
    latin: 'Frenulum preputii / Frenulum clitoridis',
    homologue: {
      en: 'Frenulum of clitoris (medial anterior limbs of labia minora) ↔ Ventral penile frenulum',
      vi: 'Hãm âm vật (nhánh trong phía trước môi bé) ↔ Hãm bao quy đầu mặt bụng'
    },
    histology: {
      en: 'Delicate elastic triangular mucosal fold tethering the ventral glans to the inner prepuce or labia minora, with high thin-fold vascularity and translucency.',
      vi: 'Nếp niêm mạc đàn hồi hình tam giác nối mặt bụng quy đầu với bao quy đầu hoặc môi bé, rất giàu mạch máu và độ bán trong cao.'
    },
    neurovasc: {
      en: 'Frenular artery (branch of dorsal/urethral arcade); dense afferent endings from perineal & dorsal nerves.',
      vi: 'Động mạch hãm quy đầu; tập trung đầu mút thần kinh cảm giác từ TK đáy chậu và TK mu.'
    },
    clinical: {
      en: 'Frenulum breve restricts full preputial retraction and risks tearing with brisk arterial bleeding from the frenular artery.',
      vi: 'Dây hãm ngắn (frenulum breve) hạn chế tuột bao quy đầu và dễ rách gây chảy máu động mạch hãm.'
    },
    camera: { yaw: 0.15, pitch: -0.35, dist: 13.5 }
  },

  // === Group B: Urogenital Fold Derivatives (7-11) ===
  {
    id: 7,
    originId: 2,
    internal: false,
    en: 'Labia Minora / Ventral Penile Fold',
    vi: 'Môi bé / Nếp bụng dương vật',
    latin: 'Labia minora pudendi / Cutis ventralis penis',
    homologue: {
      en: 'Unfused labia minora (46,XX) ↔ Zippered ventral penile shaft skin (46,XY)',
      vi: 'Môi bé tách mở (46,XX) ↔ Da mặt bụng thân dương vật đã khép (46,XY)'
    },
    histology: {
      en: 'Hairless, fat-free fibrovascular mucosal-cutaneous folds rich in elastin, sebaceous glands, and venous spaces. Thin free margins exhibit prominent hemoglobin translucency and arousal eversion.',
      vi: 'Nếp da-niêm mạc không lông, không mô mỡ, giàu sợi chun, tuyến bã và mạng tĩnh mạch. Bờ tự do mỏng thể hiện rõ ánh bán trong hemoglobin và sưng lật nhẹ khi sung huyết.'
    },
    neurovasc: {
      en: 'Posterior labial & perineal branches of internal pudendal artery; perineal branch of pudendal nerve.',
      vi: 'Nhánh môi sau & đáy chậu của động mạch thẹn trong; nhánh đáy chậu của thần kinh thẹn.'
    },
    clinical: {
      en: 'Naturally displays wide morphological diversity in length, scalloping, and asymmetry. During Weeks 9–14 in 46,XY, DHT causes these folds to zipper midline over the urethral plate.',
      vi: 'Có sự đa dạng hình thái sinh lý rộng về kích thước, nếp gợn và bất đối xứng. Ở tuần 9–14 phôi 46,XY, DHT khiến hai nếp này khép khóa ở đường giữa.'
    },
    camera: { yaw: 0.22, pitch: -0.22, dist: 14.5 }
  },
  {
    id: 8,
    originId: 2,
    internal: true,
    en: 'Spongy Urethra / Urethral Groove',
    vi: 'Niệu đạo xốp / Rãnh niệu đạo',
    latin: 'Urethra spongiosa / Sulcus urethralis',
    homologue: {
      en: 'Open urethral groove & vestibular floor (46,XX) ↔ Tubular spongy urethra (46,XY)',
      vi: 'Rãnh niệu đạo mở & sàn tiền đình (46,XX) ↔ Ống niệu đạo xốp (46,XY)'
    },
    histology: {
      en: 'Endoderm-derived pseudostratified columnar epithelium transitioning distally to stratified squamous epithelium in the navicular fossa, housing mucus-secreting Littré glands.',
      vi: 'Biểu mô trụ giả tầng nguồn gốc nội bì chuyển sang lát tầng ở hố thuyền, chứa các tuyến tiết nhầy Littré.'
    },
    neurovasc: {
      en: 'Bulbourethral & dorsal urethral arteries; autonomic pelvic plexus & pudendal sensory afferents.',
      vi: 'Động mạch hành-niệu đạo & động mạch niệu đạo; đám rối chậu tự chủ & cảm giác TK thẹn.'
    },
    clinical: {
      en: 'Failure of urogenital fold zippering leaves a ventral urethral defect (hypospadias). Straddle trauma commonly injures the bulbar spongy urethra.',
      vi: 'Khép khóa nếp niệu-sinh dục không hoàn toàn gây lỗ tiểu đóng thấp. Chấn thương ngã ngồi dạng chân thường làm tổn thương đoạn niệu đạo hành.'
    },
    camera: { yaw: 0.45, pitch: -0.15, dist: 15.0 }
  },
  {
    id: 9,
    originId: 2,
    internal: true,
    en: 'Corpus Spongiosum / Vestibular Bulbs',
    vi: 'Thể xốp / Hành tiền đình',
    latin: 'Corpus spongiosum penis / Bulbi vestibuli',
    homologue: {
      en: 'Paired bulbs of vestibule flanking introitus (46,XX) ↔ Midline bulb & corpus spongiosum (46,XY)',
      vi: 'Đôi hành tiền đình ôm hai bên cửa âm đạo (46,XX) ↔ Hành dương vật & thể xốp đường giữa (46,XY)'
    },
    histology: {
      en: 'Highly compliant low-pressure erectile tissue with thinner elastic tunica albuginea than corpora cavernosa, allowing urethral patency during ejaculation or vestibular cuff engorgement.',
      vi: 'Mô cương đàn hồi áp lực thấp với màng trắng mỏng hơn thể hang, giúp niệu đạo vẫn thông thoáng khi xuất tinh hoặc tạo đệm sung huyết quanh tiền đình.'
    },
    neurovasc: {
      en: 'Artery of the bulb (internal pudendal); venous drainage via internal pudendal & dorsal veins; cavernous nerves.',
      vi: 'Động mạch hành (từ ĐM thẹn trong); dẫn lưu tĩnh mạch thẹn trong & mu; thần kinh thể hang.'
    },
    clinical: {
      en: 'Watch the paired vestibular bulbs migrate medially and fuse around the spongy urethra as differentiation moves XX → XY. Vestibular bulb rupture during childbirth causes vulvar hematoma.',
      vi: 'Khi trượt từ XX → XY, hai hành tiền đình di chuyển vào giữa và hợp nhất bọc quanh niệu đạo xốp. Vỡ hành tiền đình trong chuyển dạ có thể gây tụ máu âm hộ.'
    },
    camera: { yaw: 0.3, pitch: -0.2, dist: 15.5 }
  },
  {
    id: 10,
    originId: 2,
    internal: false,
    en: 'External Urethral Meatus',
    vi: 'Lỗ niệu đạo ngoài',
    latin: 'Ostium urethrae externum',
    homologue: {
      en: 'Vestibular urethral meatus below clitoris (46,XX) ↔ Distal glanular slit meatus (46,XY)',
      vi: 'Lỗ tiểu tại tiền đình dưới âm vật (46,XX) ↔ Khe lỗ tiểu ở đỉnh quy đầu (46,XY)'
    },
    histology: {
      en: 'Moist stratified squamous mucosal orifice; in XY the distal glanular segment canalizes via ectodermal ingrowth (or endodermal remodeling) meeting the zippered spongy urethra.',
      vi: 'Lỗ niêm mạc lát tầng ẩm; ở XY đoạn lỗ tiểu quy đầu hình thành nhờ sự tạo lòng tại đỉnh nối khớp với niệu đạo xốp.'
    },
    neurovasc: {
      en: 'Terminal urethral & dorsal arteries; somatic pudendal sensory fibers.',
      vi: 'Nhánh tận động mạch niệu đạo & động mạch mu; sợi cảm giác thân thể thần kinh thẹn.'
    },
    clinical: {
      en: 'Key diagnostic site for hypospadias (ventral displacement), epispadias (dorsal defect), and meatal stenosis.',
      vi: 'Mốc chẩn đoán chính cho lỗ tiểu đóng thấp (lệch mặt bụng), lỗ tiểu đóng cao (mặt lưng) và hẹp lỗ sáo.'
    },
    camera: { yaw: 0.1, pitch: -0.25, dist: 13.0 }
  },
  {
    id: 11,
    originId: 2,
    internal: false,
    en: 'Penile Median Raphe / Fourchette',
    vi: 'Đường đan dương vật / Hãm môi âm hộ',
    latin: 'Raphe penis / Frenulum labiorum pudendi',
    homologue: {
      en: 'Posterior junction of labia minora / fourchette (46,XX) ↔ Ventral penile median raphe (46,XY)',
      vi: 'Hãm môi bé phía sau / fourchette (46,XX) ↔ Đường đan giữa mặt bụng dương vật (46,XY)'
    },
    histology: {
      en: 'Slightly hyperpigmented midline epidermal seam marking the embryological zipper line of urogenital fold fusion (XY) or posterior commissural bridge of labia minora (XX).',
      vi: 'Đường nối biểu bì hơi sẫm sắc tố đánh dấu vết khép khóa phôi thai của hai nếp niệu-sinh dục (XY) hoặc cầu nối sau của hai môi bé (XX).'
    },
    neurovasc: {
      en: 'Perineal & superficial external pudendal capillaries; perineal nerve branches.',
      vi: 'Mao mạch đáy chậu & thẹn ngoài nông; nhánh thần kinh đáy chậu.'
    },
    clinical: {
      en: 'Median raphe cysts arise from trapped epithelial rests along the fusion line. The fourchette is the most frequent site of minor superficial perineal lacerations.',
      vi: 'Nang đường đan giữa hình thành do sót tế bào biểu mô dọc đường khép. Hãm môi sau (fourchette) là vị trí hay rách nông nhất trong sản khoa.'
    },
    camera: { yaw: 0.08, pitch: -0.55, dist: 15.0 }
  },

  // === Group C: Labioscrotal Swelling & Superficial Derivatives (12-17) ===
  {
    id: 12,
    originId: 3,
    internal: false,
    en: 'Scrotal Sac / Labia Majora',
    vi: 'Túi bìu / Môi lớn',
    latin: 'Scrotum / Labia majora pudendi',
    homologue: {
      en: 'Unfused adipose-rich labia majora (46,XX) ↔ Midline-fused pendulous scrotum (46,XY)',
      vi: 'Môi lớn giàu mô mỡ tách đôi (46,XX) ↔ Túi bìu hợp nhất đường giữa (46,XY)'
    },
    histology: {
      en: 'In XX: smooth skin over paired fibro-adipose cushions with abundant sweat & sebaceous glands. In XY: fat-free thin hyperpigmented dermis bonded directly to corrugated smooth-muscle dartos fascia.',
      vi: 'Ở XX: da mịn phủ đệm xơ-mỡ giàu tuyến mồ hôi & tuyến bã. Ở XY: da mỏng sẫm màu không mô mỡ, dính chặt vào lớp cơ trơn Dartos tạo nếp nhăn.'
    },
    neurovasc: {
      en: 'Anterior scrotal/labial (external pudendal) & posterior (internal pudendal) arteries; ilioinguinal, genitofemoral (anterior 1/3) & pudendal / posterior femoral cutaneous nerves (posterior 2/3).',
      vi: 'Động mạch bìu/môi trước (thẹn ngoài) & sau (thẹn trong); TK chậu-bẹn, sinh dục-đùi (1/3 trước) & TK thẹn, bì đùi sau (2/3 sau).'
    },
    clinical: {
      en: 'Thermoregulatory scrotal suspension keeps intratesticular temperature ~2–3 °C below core body temperature for spermatogenesis; notice the physiological left-lower sag.',
      vi: 'Cơ chế điều nhiệt của bìu giữ nhiệt độ tinh hoàn thấp hơn thân nhiệt ~2–3 °C để sinh tinh; quan sát độ rủ thấp tự nhiên bên trái.'
    },
    camera: { yaw: 0.3, pitch: -0.1, dist: 17.5 }
  },
  {
    id: 13,
    originId: 3,
    internal: false,
    en: 'Median Scrotal Raphe & Septum / Pudendal Cleft',
    vi: 'Đường đan & Vách ngăn bìu / Khe âm hộ',
    latin: 'Raphe et septum scroti / Rima pudendi',
    homologue: {
      en: 'Open pudendal cleft between labia majora (46,XX) ↔ Fused median scrotal raphe & internal fibrous septum (46,XY)',
      vi: 'Khe âm hộ mở giữa hai môi lớn (46,XX) ↔ Đường đan bìu & vách ngăn bìu đường giữa (46,XY)'
    },
    histology: {
      en: 'Elevated cutaneous ridge continuous internally with the dartos-derived scrotal septum dividing left and right testicular compartments.',
      vi: 'Gờ da đường giữa liên tiếp vào trong thành vách ngăn bìu xuất phát từ cân Dartos chia tách khoang tinh hoàn trái và phải.'
    },
    neurovasc: {
      en: 'Midline watershed between right and left scrotal vascular territories; lymph drains to superficial inguinal nodes.',
      vi: 'Ranh giới cấp máu giữa nửa bìu phải và trái; bạch huyết dẫn lưu về hạch bẹn nông.'
    },
    clinical: {
      en: 'Bifid scrotum results from incomplete DHT-mediated labioscrotal fusion (e.g., severe hypospadias or 5α-reductase deficiency).',
      vi: 'Bìu chẻ đôi (bifid scrotum) xảy ra khi gờ môi-bìu hợp nhất không hoàn toàn do thiếu DHT (như thiếu 5α-reductase hoặc lỗ tiểu đóng thấp nặng).'
    },
    camera: { yaw: 0.05, pitch: -0.25, dist: 16.5 }
  },
  {
    id: 14,
    originId: 3,
    internal: false,
    en: 'Dartos Fascia & Corrugated Rugae',
    vi: 'Cân-cơ bìu (Dartos) & Nếp nhăn bìu',
    latin: 'Tunica dartos',
    homologue: {
      en: 'Superficial labial smooth muscle & Colles fascia (46,XX) ↔ Corrugated scrotal tunica dartos (46,XY)',
      vi: 'Lớp cơ trơn nông môi lớn & mạc Colles (46,XX) ↔ Cân-cơ bìu tạo nếp nhăn (46,XY)'
    },
    histology: {
      en: 'Continuous sheet of sympathetically innervated smooth muscle fibers embedded in superficial fascia directly beneath scrotal dermis, generating transverse corrugated rugae when contracted.',
      vi: 'Lá cơ trơn chịu chi phối giao cảm nằm ngay dưới trung bì da bìu, co rút tạo các nếp nhăn ngang đặc trưng (rugae) giúp thu giảm diện tích tỏa nhiệt.'
    },
    neurovasc: {
      en: 'Sympathetic α1-adrenergic fibers (T11–L2) mediate tonic rugation; continuous with Scarpa & Colles fasciae.',
      vi: 'Sợi giao cảm α1-adrenergic (T11–L2) duy trì trương lực nếp nhăn; liên tiếp với mạc Scarpa và mạc Colles.'
    },
    clinical: {
      en: 'Continuous fascial plane with Colles fascia and Scarpa fascia explains why urine extravasation from a ruptured bulbar urethra spreads into scrotum, penis, and anterior abdominal wall—but not the thighs.',
      vi: 'Sự liên tục giữa Dartos–Colles–Scarpa giải thích vì sao nước tiểu thoát mạch khi vỡ niệu đạo hành lan vào bìu, dương vật và thành bụng trước nhưng không lan xuống đùi.'
    },
    camera: { yaw: -0.35, pitch: -0.12, dist: 16.0 }
  },
  {
    id: 15,
    originId: 3,
    internal: false,
    en: 'Mons Pubis & Anterior Commissure',
    vi: 'Gò mu & Mép môi trước',
    latin: 'Mons pubis / Commissura labiorum anterior',
    homologue: {
      en: 'Prominent mons pubis & anterior labial commissure (46,XX) ↔ Pubic fat pad & suspensory root (46,XY)',
      vi: 'Gò mu đầy & mép môi trước (46,XX) ↔ Vùng mu & gốc dây chằng treo dương vật (46,XY)'
    },
    histology: {
      en: 'Subcutaneous adipose cushion overlying the pubic symphysis, providing biomechanical shock absorption and housing terminal fibers of the round ligament (XX) or fundiform ligament (XY).',
      vi: 'Đệm mô mỡ dưới da phủ phía trước khớp mu, giúp giảm chấn cơ học và chứa đầu tận dây chằng tròn tử cung (XX) hoặc dây chằng treo dương vật (XY).'
    },
    neurovasc: {
      en: 'Superficial external pudendal vessels; ilioinguinal nerve (L1) & genital branch of genitofemoral nerve.',
      vi: 'Mạch thẹn ngoài nông; thần kinh chậu-bẹn (L1) & nhánh sinh dục của thần kinh sinh dục-đùi.'
    },
    clinical: {
      en: 'Superficial inguinal lymph nodes drain the mons, labia, scrotum, and penile skin (whereas testes and ovaries drain directly to para-aortic nodes).',
      vi: 'Hạch bẹn nông dẫn lưu bạch huyết cho gò mu, môi âm hộ, bìu và da dương vật (trong khi tinh hoàn và buồng trứng dẫn lưu thẳng về hạch cạnh động mạch chủ bụng).'
    },
    camera: { yaw: 0.12, pitch: 0.3, dist: 18.0 }
  },
  {
    id: 16,
    originId: 3,
    internal: false,
    en: 'Posterior Commissure & Perineal Body',
    vi: 'Mép sau & Trung tâm gân đáy chậu',
    latin: 'Commissura labiorum posterior / Corpus perineale',
    homologue: {
      en: 'Posterior labial commissure & perineal body (46,XX) ↔ Perineal raphe & central tendon (46,XY)',
      vi: 'Mép môi sau & trung tâm gân đáy chậu (46,XX) ↔ Đường đan đáy chậu & gân trung tâm (46,XY)'
    },
    histology: {
      en: 'Fibromuscular anchor where bulbospongiosus, superficial/deep transverse perineal, and external anal sphincter muscles converge between urogenital and anal triangles.',
      vi: 'Nút xơ-cơ hội tụ của cơ hành-xốp, cơ ngang đáy chậu nông/sâu và cơ thắt ngoài hậu môn giữa tam giác niệu-sinh dục và tam giác hậu môn.'
    },
    neurovasc: {
      en: 'Perineal artery & nerve (pudendal S2–S4).',
      vi: 'Động mạch và thần kinh đáy chậu (từ bó mạch-thần kinh thẹn S2–S4).'
    },
    clinical: {
      en: 'Anogenital distance (AGD) from anus to posterior commissure / scrotal base is a sensitive biomarker of fetal Weeks 8–14 androgen exposure.',
      vi: 'Khoảng cách hậu môn-sinh dục (AGD) là chỉ dấu sinh học nhạy phản ánh mức độ phơi nhiễm androgen bào thai giai đoạn Tuần 8–14.'
    },
    camera: { yaw: 0.0, pitch: -0.82, dist: 16.5 }
  },
  {
    id: 17,
    originId: 0,
    internal: false,
    en: 'Perianal Region & Anal Fold',
    vi: 'Vùng quanh hậu môn & Nếp hậu môn',
    latin: 'Regio analis / Plica analis',
    homologue: {
      en: 'Posterior cloacal fold derivative (identical in 46,XX and 46,XY)',
      vi: 'Dẫn xuất phần sau nếp ổ nhớp (tương đồng ở cả 46,XX và 46,XY)'
    },
    histology: {
      en: 'Pigmented radially folded perianal skin overlying the external anal sphincter; separated from the urogenital triangle by the descending urorectal septum (Weeks 5–7).',
      vi: 'Da quanh hậu môn có sắc tố và nếp gấp nan hoa phủ cơ thắt ngoài hậu môn; tách khỏi tam giác niệu-sinh dục bởi vách niệu-trực tràng (Tuần 5–7).'
    },
    neurovasc: {
      en: 'Inferior rectal artery & inferior rectal nerve (pudendal S2–S4).',
      vi: 'Động mạch trực tràng dưới & thần kinh trực tràng dưới (TK thẹn S2–S4).'
    },
    clinical: {
      en: 'Maldevelopment of the urorectal septum produces anorectal malformations and rectourethral or rectovestibular fistulae.',
      vi: 'Bất thường vách niệu-trực tràng gây dị tật hậu môn-trực tràng và lỗ rò trực tràng-niệu đạo hoặc trực tràng-tiền đình.'
    },
    camera: { yaw: 0.0, pitch: -1.02, dist: 17.0 }
  },

  // === Group D: Urogenital Sinus Derivatives (18-21) ===
  {
    id: 18,
    originId: 4,
    internal: false,
    en: 'Vaginal Vestibule / Membranous Urethra',
    vi: 'Tiền đình âm đạo / Niệu đạo màng',
    latin: 'Vestibulum vaginae / Pars membranacea urethrae',
    homologue: {
      en: 'Open moist vaginal vestibule (46,XX) ↔ Closed membranous urethra (46,XY)',
      vi: 'Tiền đình âm đạo mở ẩm ướt (46,XX) ↔ Niệu đạo màng khép kín (46,XY)'
    },
    histology: {
      en: 'Endoderm-derived non-keratinized moist pink squamous mucosa with high aqueous surface film (wet mucosal sheen) bounded by Hart line laterally and receiving urethral, vaginal, and vestibular gland ducts.',
      vi: 'Niêm mạc lát tầng ẩm không sừng hóa nguồn gốc nội bì có màng dịch bóng ẩm rõ, giới hạn bởi đường Hart hai bên và chứa lỗ đổ của niệu đạo, âm đạo và tuyến tiền đình.'
    },
    neurovasc: {
      en: 'Internal pudendal mucosal plexuses; autonomic parasympathetic vasodilator fibers & pudendal sensory branches.',
      vi: 'Đám rối niêm mạc từ ĐM thẹn trong; sợi phó giao cảm giãn mạch & nhánh cảm giác thần kinh thẹn.'
    },
    clinical: {
      en: 'In 46,XX CAH (Prader IV–V), the urogenital sinus fails to open onto the perineum, forming a single common urogenital confluence.',
      vi: 'Trong CAH 46,XX (Prader IV–V), xoang niệu-sinh dục không mở rộng ra đáy chậu mà tạo một kênh chung niệu-sinh dục.'
    },
    camera: { yaw: 0.08, pitch: -0.45, dist: 14.5 }
  },
  {
    id: 19,
    originId: 4,
    internal: false,
    en: 'Vaginal Introitus & Hymenal Ring / Prostatic Utricle',
    vi: 'Cửa âm đạo & Vòng màng trinh / Túi bầu dục tiền liệt',
    latin: 'Ostium vaginae / Hymen / Utriculus prostaticus',
    homologue: {
      en: 'Lower vagina & hymenal ring (46,XX) ↔ Prostatic utricle & sinovaginal remnant (46,XY)',
      vi: 'Phần dưới âm đạo & vòng màng trinh (46,XX) ↔ Túi bầu dục tuyến tiền liệt (46,XY)'
    },
    histology: {
      en: 'Lower third of vagina derives from sinovaginal bulbs of the urogenital sinus; estrogen-sensitive glycogenated stratified squamous epithelium increases transudative lubrication during vasocongestion.',
      vi: 'Một phần ba dưới âm đạo xuất phát từ hành xoang-âm đạo của xoang niệu-sinh dục; biểu mô lát tầng giàu glycogen nhạy estrogen tăng dịch thấm bôi trơn khi sung huyết.'
    },
    neurovasc: {
      en: 'Vaginal & internal pudendal arteries; uterovaginal plexus & somatic pudendal innervation at distal introitus.',
      vi: 'Động mạch âm đạo & thẹn trong; đám rối tử cung-âm đạo và cảm giác thân thể TK thẹn tại cửa âm đạo.'
    },
    clinical: {
      en: 'In Complete Androgen Insensitivity Syndrome (46,XY CAIS), AMH causes Müllerian regression so the vagina ends as a blind urogenital-sinus pouch.',
      vi: 'Trong hội chứng không nhạy cảm androgen hoàn toàn (CAIS 46,XY), AMH làm thoái triển ống Müller khiến âm đạo là túi cùng ngắn nguồn gốc xoang niệu-sinh dục.'
    },
    camera: { yaw: 0.0, pitch: -0.58, dist: 14.5 }
  },
  {
    id: 20,
    originId: 4,
    internal: true,
    en: 'Greater Vestibular (Bartholin) / Bulbourethral (Cowper) Glands',
    vi: 'Tuyến tiền đình lớn (Bartholin) / Tuyến hành-niệu đạo (Cowper)',
    latin: 'Glandulae vestibulares majores / Glandulae bulbourethrales',
    homologue: {
      en: 'Bartholin glands posterolateral to introitus (46,XX) ↔ Cowper glands in deep perineal pouch (46,XY)',
      vi: 'Tuyến Bartholin sau-bên cửa âm đạo (46,XX) ↔ Tuyến Cowper trong khoang đáy chậu sâu (46,XY)'
    },
    histology: {
      en: 'Paired pea-sized tubuloalveolar mucinous glands secreting clear alkaline mucin-rich lubricating fluid during NO-mediated parasympathetic arousal.',
      vi: 'Đôi tuyến ống-túi cỡ hạt đậu tiết dịch nhầy kiềm trong suốt giúp bôi trơn và trung hòa pH niệu đạo trong pha kích thích phó giao cảm.'
    },
    neurovasc: {
      en: 'Artery of the bulb (internal pudendal); parasympathetic secretomotor fibers via pelvic splanchnic nerves (S2–S4).',
      vi: 'Động mạch hành (thẹn trong); sợi phó giao cảm kích tiết từ thần kinh tạng chậu (S2–S4).'
    },
    clinical: {
      en: 'Obstruction of the Bartholin duct (opening at 4 and 8 o’clock in the vestibule) leads to a painful Bartholin cyst or abscess.',
      vi: 'Tắc ống tuyến Bartholin (đổ vào vị trí 4 giờ và 8 giờ ở tiền đình) gây nang hoặc áp xe tuyến Bartholin.'
    },
    camera: { yaw: 0.25, pitch: -0.32, dist: 15.0 }
  },
  {
    id: 21,
    originId: 4,
    internal: true,
    en: 'Paraurethral (Skene) Glands / Prostate Gland',
    vi: 'Tuyến cạnh niệu đạo (Skene) / Tuyến tiền liệt',
    latin: 'Glandulae paraurethrales / Prostata',
    homologue: {
      en: 'Paraurethral (Skene) glands flanking distal urethra (46,XX) ↔ Prostate gland (46,XY)',
      vi: 'Tuyến Skene quanh niệu đạo (46,XX) ↔ Tuyến tiền liệt (46,XY)'
    },
    histology: {
      en: 'Endodermal prostatic buds branching into surrounding urogenital mesenchyme under paracrine DHT signaling; both Skene glands and prostate express PSA (prostate-specific antigen).',
      vi: 'Các nụ nội bì đâm chồi vào trung mô xoang niệu-sinh dục dưới tác động cận tiết của DHT; cả tuyến Skene và tuyến tiền liệt đều biểu hiện PSA.'
    },
    neurovasc: {
      en: 'Inferior vesical & internal pudendal branches; prostatic / uterovaginal autonomic nerve plexuses.',
      vi: 'Nhánh động mạch bàng quang dưới & thẹn trong; đám rối thần kinh tự chủ chậu.'
    },
    clinical: {
      en: '5α-reductase inhibitors (finasteride/dutasteride) shrink benign prostatic hyperplasia by blocking local T → DHT conversion, mirroring the embryological DHT dependence.',
      vi: 'Thuốc ức chế 5α-reductase (finasteride) làm nhỏ phì đại lành tính tiền liệt tuyến bằng cách chặn chuyển đổi T → DHT tại chỗ.'
    },
    camera: { yaw: 0.38, pitch: 0.18, dist: 16.5 }
  },

  // === Group E: Internal Gonads, Descent & Support (22-27) ===
  {
    id: 22,
    originId: 5,
    internal: true,
    en: 'Left Gonad (Left Testis — Natural Lower / Left Ovary)',
    vi: 'Tuyến sinh dục trái (Tinh hoàn trái — Thấp sinh lý / Buồng trứng trái)',
    latin: 'Testis sinister / Ovarium sinistrum',
    homologue: {
      en: 'Intrapelvic left ovary (46,XX) ↔ Descended left testis hanging ~9 mm lower (46,XY)',
      vi: 'Buồng trứng trái trong chậu (46,XX) ↔ Tinh hoàn trái xuống bìu thấp hơn ~9 mm (46,XY)'
    },
    histology: {
      en: 'Ovoid testis (~4.5 × 3.0 × 2.5 cm, ~18–22 mL) encased in pearlescent fibrous tunica albuginea and serosal tunica vaginalis; contains seminiferous tubules (Sertoli cells) & interstitial Leydig cells. Ovary exhibits cortical follicles & tunica albuginea.',
      vi: 'Tinh hoàn hình trứng (~4,5 × 3,0 × 2,5 cm) bọc trong màng trắng xơ óng ngà và màng tinh hoàn; gồm ống sinh tinh (Sertoli) & tế bào Leydig. Buồng trứng có vỏ nang noãn.'
    },
    neurovasc: {
      en: 'Left gonadal artery (abdominal aorta L2); Left gonadal vein drains at 90° into the LEFT RENAL VEIN; para-aortic lymph nodes; T10–T11 sympathetic pain referral.',
      vi: 'Động mạch sinh dục trái (ĐMC bụng L2); Tĩnh mạch sinh dục trái đổ VUÔNG GÓC 90° vào TĨNH MẠCH THẬN TRÁI; hạch cạnh động mạch chủ; đau quy chiếu T10–T11.'
    },
    clinical: {
      en: 'Left testis naturally hangs lower than right to prevent bilateral compression and because the left spermatic cord is longer and left gonadal venous pressure is higher (explaining > 85% left-sided varicoceles).',
      vi: 'Tinh hoàn trái thấp hơn bên phải giúp tránh chèn ép nhau khi đi lại, đồng thời do thừng tinh trái dài hơn và áp lực tĩnh mạch tinh trái cao hơn (giải thích > 85% giãn tĩnh mạch thừng tinh ở bên trái).'
    },
    camera: { yaw: -0.35, pitch: -0.05, dist: 14.0 }
  },
  {
    id: 23,
    originId: 5,
    internal: true,
    en: 'Right Gonad (Right Testis / Right Ovary)',
    vi: 'Tuyến sinh dục phải (Tinh hoàn phải / Buồng trứng phải)',
    latin: 'Testis dexter / Ovarium dextrum',
    homologue: {
      en: 'Intrapelvic right ovary (46,XX) ↔ Descended right testis in higher scrotal position (46,XY)',
      vi: 'Buồng trứng phải trong chậu (46,XX) ↔ Tinh hoàn phải ở vị trí cao hơn trong bìu (46,XY)'
    },
    histology: {
      en: 'Identical seminiferous/Leydig (XY) or follicular/thecal (XX) histoarchitecture; normally positioned ~8–12 mm superior to the left testis in the mature scrotum.',
      vi: 'Cấu trúc mô học ống sinh tinh/Leydig (XY) hoặc nang noãn (XX) tương tự; ở nam trưởng thành thường nằm cao hơn tinh hoàn trái ~8–12 mm.'
    },
    neurovasc: {
      en: 'Right gonadal artery (abdominal aorta); Right gonadal vein drains obliquely directly into the INFERIOR VENA CAVA (low hydrostatic resistance).',
      vi: 'Động mạch sinh dục phải (ĐMC bụng); Tĩnh mạch sinh dục phải đổ chéo trực tiếp vào TĨNH MẠCH CHỦ DƯỚI (trở kháng thủy tĩnh thấp).'
    },
    clinical: {
      en: 'An isolated sudden right-sided varicocele warrants retroperitoneal imaging to exclude IVC compression or right renal mass. Right unilateral cryptorchidism is slightly more common than left.',
      vi: 'Giãn tĩnh mạch thừng tinh phải xuất hiện đột ngột cần khảo sát sau phúc mạc loại trừ chèn ép tĩnh mạch chủ dưới hoặc u thận phải.'
    },
    camera: { yaw: 0.35, pitch: -0.05, dist: 14.0 }
  },
  {
    id: 24,
    originId: 5,
    internal: true,
    en: 'Epididymis (Caput, Corpus, Cauda) / Epoophoron',
    vi: 'Mào tinh hoàn (Đầu, Thân, Đuôi) / Vật trên buồng trứng',
    latin: 'Epididymis / Epoophoron',
    homologue: {
      en: 'Vestigial epoophoron & Gartner duct remnants (46,XX) ↔ Coiled mesonephric epididymis (46,XY)',
      vi: 'Di tích vật trên buồng trứng & ống Gartner (46,XX) ↔ Mào tinh hoàn xoắn cuộn nguồn gốc trung thận (46,XY)'
    },
    histology: {
      en: 'Single ~6 m coiled Wolffian-duct tubule lined by pseudostratified columnar epithelium with stereocilia, draped posterolaterally over the testis for sperm maturation and storage.',
      vi: 'Ống đơn dài ~6 m nguồn gốc ống Wolff lót biểu mô trụ giả tầng có lông giả, ôm sát bờ sau-ngoài tinh hoàn giúp tinh trùng trưởng thành và dự trữ.'
    },
    neurovasc: {
      en: 'Testicular & deferential arterial branches; pampiniform venous plexus; inferior hypogastric autonomic plexus.',
      vi: 'Nhánh động mạch tinh hoàn & ống dẫn tinh; đám rối tĩnh mạch hình dây leo; đám rối hạ vị dưới.'
    },
    clinical: {
      en: 'Testosterone (NOT DHT) sustains the mesonephric/Wolffian duct. Acute epididymitis produces tenderness relieved by elevation (Prehn sign), contrasting with testicular torsion.',
      vi: 'Testosterone trực tiếp (không cần DHT) duy trì ống trung thận Wolff. Viêm mào tinh cấp đau giảm khi nâng bìu (dấu hiệu Prehn), giúp phân biệt với xoắn tinh hoàn.'
    },
    camera: { yaw: -0.65, pitch: 0.0, dist: 14.0 }
  },
  {
    id: 25,
    originId: 5,
    internal: true,
    en: 'Spermatic Cord & Pampiniform Venous Plexus',
    vi: 'Thừng tinh & Đám rối tĩnh mạch hình dây leo',
    latin: 'Funiculus spermaticus / Plexus pampiniformis',
    homologue: {
      en: 'Inguinal canal contents / round ligament neurovasculature (46,XX) ↔ Spermatic cord & countercurrent plexus (46,XY)',
      vi: 'Thành phần ống bẹn & mạch dây chằng tròn (46,XX) ↔ Thừng tinh & đám rối trao đổi nhiệt ngược dòng (46,XY)'
    },
    histology: {
      en: 'Contains vas deferens, testicular artery, coiled pampiniform venous plexus (countercurrent heat exchanger cooling arterial blood by ~2 °C), lymphatics, and genital branch of genitofemoral nerve inside cremasteric & spermatic fasciae.',
      vi: 'Gồm ống dẫn tinh, động mạch tinh hoàn, đám rối tĩnh mạch hình dây leo (trao đổi nhiệt ngược dòng làm mát máu động mạch ~2 °C), mạch bạch huyết và cơ bìu nâng (cremaster).'
    },
    neurovasc: {
      en: 'Cremasteric artery (inferior epigastric) + testicular artery; cremaster reflex afferent L1 (ilioinguinal) → efferent L1–L2 (genitofemoral).',
      vi: 'Động mạch cơ bìu & động mạch tinh hoàn; cung phản xạ cơ bìu hướng tâm L1 (chậu-bẹn) → ly tâm L1–L2 (sinh dục-đùi).'
    },
    clinical: {
      en: 'Dilation of the left pampiniform plexus produces a varicocele ("bag of worms") that impairs countercurrent cooling and spermatogenesis. Spermatic cord twisting causes surgical emergency testicular torsion.',
      vi: 'Giãn đám rối hình dây leo trái gây giãn tĩnh mạch thừng tinh ("búi giun") làm rối loạn cơ chế làm mát và giảm sinh tinh. Xoắn thừng tinh là cấp cứu ngoại khoa.'
    },
    camera: { yaw: -0.25, pitch: 0.12, dist: 15.0 }
  },
  {
    id: 26,
    originId: 5,
    internal: true,
    en: 'Gubernaculum Testis / Round Ligament of Uterus',
    vi: 'Dây chằng bìu (Gubernaculum) / Dây chằng tròn tử cung',
    latin: 'Gubernaculum testis / Ligamentum teres uteri',
    homologue: {
      en: 'Ovarian ligament + Round ligament of uterus (46,XX) ↔ Gubernaculum / Scrotal ligament (46,XY)',
      vi: 'Dây chằng riêng buồng trứng + Dây chằng tròn tử cung (46,XX) ↔ Dây chằng bìu (46,XY)'
    },
    histology: {
      en: 'Mesenchymal fibromuscular guiding cord rich in RXFP2 receptors (INSL3 target) anchoring the inferior pole of the testis to the scrotal dartos, or coursing through the inguinal canal into labium majus in XX.',
      vi: 'Dải xơ-cơ trung mô giàu thụ thể RXFP2 (đích của hormone INSL3) neo cực dưới tinh hoàn vào đáy bìu, hoặc đi qua ống bẹn gắn vào mô liên kết môi lớn ở nữ.'
    },
    neurovasc: {
      en: 'Cremasteric / Sampson artery branches; genitofemoral nerve releases CGRP during Phase 2 gubernacular migration.',
      vi: 'Nhánh động mạch cơ bìu / động mạch Sampson; thần kinh sinh dục-đùi tiết CGRP điều phối pha di cư qua ống bẹn.'
    },
    clinical: {
      en: 'Disruption of INSL3–RXFP2 or androgen–CGRP gubernacular signaling leads to cryptorchidism. The round ligament is a classic surgical landmark in female inguinal hernia repair.',
      vi: 'Rối loạn tín hiệu INSL3–RXFP2 hoặc androgen–CGRP tại dây chằng bìu gây tinh hoàn ẩn. Dây chằng tròn là mốc giải phẫu kinh điển trong phẫu thuật thoát vị bẹn ở nữ.'
    },
    camera: { yaw: -0.2, pitch: -0.22, dist: 15.0 }
  },
  {
    id: 27,
    originId: 0,
    internal: true,
    en: 'Pubic Symphysis & Dorsal Neurovascular Bundle (NO Axis)',
    vi: 'Khớp mu & Bó mạch-thần kinh mu (Trục NO)',
    latin: 'Symphysis pubica / Fasciculus neurovascularis dorsalis',
    homologue: {
      en: 'Ischiopubic skeletal anchor & pudendal/cavernosal NO–cGMP neurovascular axis (shared in XX & XY)',
      vi: 'Khung xương khớp mu-ngồi & bó mạch-thần kinh thẹn/thể hang trục NO–cGMP (chung cho cả XX & XY)'
    },
    histology: {
      en: 'Fibrocartilaginous pubic symphysis & ischiopubic rami anchor the erectile crura and suspensory ligament; deep dorsal vein, paired dorsal arteries, and dorsal/cavernosal nNOS nerves travel beneath Buck fascia.',
      vi: 'Khớp sụn xơ xương mu & ngành ngồi-mu neo giữ trụ thể hang và dây chằng treo; tĩnh mạch mu sâu, đôi động mạch mu và sợi thần kinh nNOS đi dọc mặt lưng dưới mạc Buck.'
    },
    neurovasc: {
      en: 'Internal pudendal artery + Parasympathetic pelvic splanchnic nerves (S2–S4) → Cavernous nerves → NO release → sGC → cGMP.',
      vi: 'Động mạch thẹn trong + Thần kinh tạng chậu phó giao cảm (S2–S4) → TK thể hang → giải phóng NO → sGC → cGMP.'
    },
    clinical: {
      en: 'Nerve-sparing radical prostatectomy and pelvic floor surgeries specifically preserve the S2–S4 cavernous neurovascular bundle to maintain NO-mediated vasocongestion.',
      vi: 'Phẫu thuật cắt tiền liệt tuyến triệt căn bảo tồn thần kinh tập trung bảo vệ bó mạch-thần kinh thể hang S2–S4 nhằm duy trì khả năng sung huyết qua trục NO.'
    },
    camera: { yaw: 0.32, pitch: 0.28, dist: 17.5 }
  }
];

export const STRUCTURE_BY_ID = Object.fromEntries(STRUCTURES.map((s) => [s.id, s]));
