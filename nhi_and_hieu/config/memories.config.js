/**
 * ============================================================================
 *  NHI & HIẾU — MEMORYPAD (Curated Emotional Flow)
 * ============================================================================
 *  Thứ tự được sắp xếp theo mạch cảm xúc — không gò bó theo thời gian:
 *    Chương I   : Nơi Mọi Thứ Bắt Đầu (First Date -> Làng Mèo)
 *    Chương II  : Đi Khắp Thế Gian Cùng Nhau (Chuyến Đi Nhỏ -> Bành Hồ -> 4 Cực -> Thượng Hải -> Nhật Bản)
 *    Chương III : Những Điều Nhỏ Bé Anh Thương Nhất (Thử Đồ Trước Gương -> Ôm Em & Ngủ Trên Đùi)
 *    Lời Kết    : Bức Thư Hai Năm (overall_ending_note.md trong site.config.js)
 */
window.MEMORIES_DATA = [
  // ── CHƯƠNG I · NƠI MỌI THỨ BẮT ĐẦU ────────────────────────────────────────
  {
    id: "first-date",
    chapter: "chapter-1",
    date: "2024-11-24",
    title: "First Date — Lần Đầu Dám Nắm Tay Em",
    location: "Đêm Ánh Sáng Đầu Tiên",
    mood: "sakura",
    layout: "editorial-left",
    milestone: true,
    tags: ["khoi-dau", "first-date", "dau-moc"],
    story: [
      "Có thể coi đây là first date nhỉ, lần đầu anh dám đưa tay ra nắm tay em, thích lắm.",
    ],
    photos: [
      {
        src: "./memories/01-first-date/01-first-date.jpg",
        orientation: "landscape",
        caption: "Dưới vòm đèn rực rỡ cùng bé gấu trắng — buổi hẹn đầu tiên của tụi mình.",
        alt: "Nhi và Hiếu mỉm cười bên nhau dưới đường hầm đèn nhiều màu, Nhi ôm chú gấu bông trắng.",
        focalPoint: "50% 38%",
      },
    ],
  },

  {
    id: "lang-meo",
    chapter: "chapter-1",
    date: "2024-12-14",
    title: "Mưa Lạnh Làng Mèo & Cái Ôm Ấm Đầu Tiên",
    location: "Làng Mèo Houtong, Đài Loan",
    mood: "ember",
    layout: "editorial-right",
    milestone: true,
    tags: ["khoi-dau", "mua-dong", "lang-meo"],
    story: [
      "Đi làng mèo siêu lạnh mưa nhỏ nhưng rất ấm vì được ôm em siêu gần lần đầu tiên, và Peppi cũng chào em nhiều lần lắm luôn hí hí.",
    ],
    photos: [
      {
        src: "./memories/02-lang-meo/01-lang-meo.jpg",
        orientation: "landscape",
        caption: "Dưới chiếc ô nhỏ giữa trời mưa lạnh, nụ hôn má ấm áp cạnh mấy bé mèo.",
        alt: "Hiếu hôn má Nhi dưới chiếc ô nhỏ trong đêm mưa lạnh ở Làng Mèo Houtong, có tượng mèo dễ thương phía sau.",
        focalPoint: "52% 38%",
      },
    ],
  },

  // ── CHƯƠNG II · ĐI KHẮP THẾ GIAN CÙNG NHAU ────────────────────────────────
  {
    id: "small-trips",
    chapter: "chapter-2",
    date: "2025-02-08",
    displayDateOverride: "2025 · Bốn Mùa Bên Nhau",
    title: "Những Chuyến Đi Nhỏ Qua Bốn Mùa",
    location: "Pingxi · Mùa Hoa Đào · Biển Hoàng Hôn",
    mood: "golden",
    layout: "polaroid-spread",
    milestone: false,
    tags: ["chuyen-di-nho", "pingxi", "hoa-dao", "hoang-hon"],
    story: [
      "Bao nhiêu chuyến đi nhỏ: cắm trại phía bắc, đi thả đèn Pingxi, ngắm hoa đào (first spring date), nhiều nữa nhiều nữa, mình cùng làm danh sách này dài thêm nữa nhé.",
    ],
    photos: [
      {
        src: "./memories/03-small-trips/01-pingxi-lanterns.jpg",
        orientation: "portrait",
        caption: "Đêm thả đèn trời Pingxi — những đốm sáng nhỏ bay lên giữa bầu trời tối.",
        alt: "Nhi và Hiếu mặc áo ấm, quàng khăn chụp selfie dưới bầu trời đêm đầy đèn trời Pingxi.",
        focalPoint: "50% 48%",
      },
      {
        src: "./memories/03-small-trips/02-spring-cherry-blossoms.jpg",
        orientation: "landscape",
        caption: "First spring date dưới tán hoa đào hồng rực.",
        alt: "Nhi chọc má tạo dáng dễ thương bên Hiếu giữa vườn hoa đào hồng nở rộ mùa xuân.",
        focalPoint: "50% 42%",
      },
      {
        src: "./memories/03-small-trips/03-sunset-kiss.jpg",
        orientation: "portrait",
        caption: "Nụ hôn má bên biển lúc mặt trời lặn vàng rực cả góc trời.",
        alt: "Nhi hôn má Hiếu bên lan can ven biển lúc hoàng hôn nhuộm cam cả mặt nước phía sau.",
        focalPoint: "50% 52%",
      },
    ],
  },

  {
    id: "penghu",
    chapter: "chapter-2",
    date: "2025-05-02",
    title: "Bành Hồ Nắng Gió & Chuyện Ghen Với Đà Điểu",
    location: "Đảo Bành Hồ (Penghu), Đài Loan",
    mood: "ocean",
    layout: "diptych",
    milestone: false,
    tags: ["du-lich", "bien", "penghu", "vui-cuoi"],
    quote: "Phóng xe vút vút trên đảo rồi vừa đi về vừa lo sợ hết xăng haha.",
    story: [
      "Mình book vé bay ngược xong phải đổi ngày rồi mình đi sở thú nhỉ. Xong phóng xe vút vút trên đảo rồi vừa đi về trong trạng thái lo sợ hết xăng haha. Xem ai còn ghen với em đà điểu kìa hehehe.",
    ],
    photos: [
      {
        src: "./memories/04-penghu/01-capybara-beach.jpg",
        orientation: "landscape",
        caption: "Áo đôi capybara \"My Spirit Animal\" giữa nắng biển Bành Hồ.",
        alt: "Nhi và Hiếu mặc áo đôi in hình capybara đứng trên bãi biển cát vàng đầy nắng ở Bành Hồ.",
        focalPoint: "50% 42%",
      },
      {
        src: "./memories/04-penghu/02-penghu-basalt-bay.jpg",
        orientation: "landscape",
        caption: "Check-in vịnh biển đẹp nhất thế giới bên vách đá bazan.",
        alt: "Nhi và Hiếu đội mũ chụp ảnh trước biển báo vịnh biển Bành Hồ và dãy đá cột bazan nổi tiếng.",
        focalPoint: "46% 42%",
      },
    ],
  },

  {
    id: "4-cuc-dai-loan",
    chapter: "chapter-2",
    date: "2025-08-24",
    title: "Đánh Dấu Chủ Quyền Hết 4 Cực Đài Loan",
    location: "4 Cực Đài Loan",
    mood: "ocean",
    layout: "editorial-left",
    milestone: true,
    tags: ["du-lich", "phuot", "dau-moc"],
    story: [
      "Cùng em đi phượt và đánh dấu chủ quyền ở hết 4 cực của Đài Loan.",
    ],
    photos: [
      {
        src: "./memories/05-4-cuc-dai-loan/01-lighthouse-4-cuc.jpg",
        orientation: "portrait",
        caption: "Dưới ngọn hải đăng sọc đen trắng trời xanh ngắt — chinh phục trọn 4 cực cùng nhau!",
        alt: "Hiếu cười tươi giơ tay tạo khung chữ L trước Nhi đang chào nắng trên bậc thang dưới ngọn hải đăng sọc đen trắng.",
        focalPoint: "50% 42%",
      },
    ],
  },

  {
    id: "shanghai",
    chapter: "chapter-2",
    date: "2026-08-24",
    title: "Thượng Hải, Đồ Ăn Ngon & Lời Hứa Đền Bù",
    location: "Thượng Hải & Tô Châu",
    mood: "midnight",
    layout: "polaroid-spread",
    milestone: false,
    tags: ["du-lich", "shanghai", "am-thuc"],
    quote: "Anh sẽ đền bù dẫn em đi chơi nhiều chỗ hơn và chụp nhiều ảnh đẹp hơn nha.",
    story: [
      "Dẫn em đi ăn hết đồ ăn Shanghai go go. Rồi \"public\" ở Intercontinental hehe. Đi làng cổ dỗi nhau tý, anh sẽ đền bù dẫn em đi chơi nhiều chỗ hơn và chụp nhiều ảnh đẹp hơn nha.",
    ],
    photos: [
      {
        src: "./memories/06-shanghai/01-bund-night.jpg",
        orientation: "portrait",
        caption: "Bến Thượng Hải đêm lấp lánh ánh đèn — nụ cười rạng rỡ dưới tháp Đông Phương Minh Châu.",
        alt: "Nhi và Hiếu cười rạng rỡ chụp selfie đêm bên bờ sông với tháp truyền hình Đông Phương Minh Châu và các tòa nhà rực sáng phía sau.",
        focalPoint: "50% 52%",
      },
      {
        src: "./memories/06-shanghai/02-canglang-pavilion.jpg",
        orientation: "portrait",
        caption: "Ghé thăm Thương Lãng Đình cổ kính — vẫn kịp làm kiểu dễ thương trước khung cửa gỗ.",
        alt: "Nhi và Hiếu chụp ảnh trước cổng đá cổ khắc chữ Thương Lãng Đình, Nhi chọc má mỉm cười.",
        focalPoint: "50% 42%",
      },
      {
        src: "./memories/06-shanghai/03-ancient-pagoda.jpg",
        orientation: "portrait",
        caption: "Bên hồ nước yên bình và ngọn bảo tháp cổ giữa chiều dịu nắng.",
        alt: "Nhi và Hiếu đứng bên mặt hồ phản chiếu cây xanh và tòa tháp cổ nhiều tầng phía xa.",
        focalPoint: "50% 48%",
      },
    ],
  },

  {
    id: "japan",
    chapter: "chapter-2",
    date: "2025-12-04",
    title: "Mùa Đông Nước Nhật & Dưới Chân Núi Phú Sỹ",
    location: "Tokyo · Hồ Kawaguchiko · Núi Phú Sỹ",
    mood: "forest",
    layout: "polaroid-spread",
    milestone: true,
    tags: ["du-lich", "nhat-ban", "mua-dong", "dau-moc"],
    quote: "Thích nhất là lúc mình tắm nước nóng ngoài trời âm độ, cũng là lần đầu Peppi gặp trực tiếp Lily ha ^^",
    story: [
      "Chuyến đi Nhật thật nhiều kỷ niệm nhỉ. Mình thuê cái nhà thấp dưới mặt đường, bỏ nhà thuê đi chỗ khác vì quá xa, đạp xe quanh hồ ngắm núi Phú Sỹ. Còn anh thích nhất là lúc mình tắm nước nóng ngoài trời âm độ, cũng là lần đầu Peppi gặp trực tiếp Lily ha ^^",
    ],
    photos: [
      {
        src: "./memories/07-japan/01-fuji-autumn-maple.jpg",
        orientation: "portrait",
        caption: "Lá phong đỏ rực, mặt hồ yên ả và đỉnh núi Phú Sỹ phía sau hai đứa.",
        alt: "Nhi quàng khăn xanh nhạt và Hiếu quàng khăn đỏ đứng cạnh tán lá phong đỏ, phía xa là hồ nước và núi Phú Sỹ phủ tuyết.",
        focalPoint: "50% 46%",
      },
      {
        src: "./memories/07-japan/02-shibuya-hachiko.jpg",
        orientation: "portrait",
        caption: "Đêm Shibuya lấp lánh đèn Giáng Sinh — em xoa đầu chú chó Hachiko từ xa siêu cưng.",
        alt: "Nhi giơ tay như đang xoa đầu tượng chó Hachiko phía sau, cả hai mỉm cười giữa đêm Shibuya rực ánh đèn.",
        focalPoint: "50% 48%",
      },
      {
        src: "./memories/07-japan/03-fuji-roadside.jpg",
        orientation: "portrait",
        caption: "Trời lạnh co ro trong áo khoác dày mà phía sau là núi Phú Sỹ phủ tuyết trắng.",
        alt: "Nhi và Hiếu trùm mũ áo khoác ấm áp đứng trên con đường nhỏ nhìn về phía núi Phú Sỹ ẩn hiện trong mây.",
        focalPoint: "50% 46%",
      },
      {
        src: "./memories/07-japan/04-winter-blossoms.jpg",
        orientation: "portrait",
        caption: "Dưới tán hoa mùa đông, em nhắm mắt cười dịu dàng bên anh.",
        alt: "Nhi nhắm mắt cười nhẹ áp tay lên má bên Hiếu dưới hàng cây nở hoa trắng hồng giữa trời đông.",
        focalPoint: "50% 48%",
      },
      {
        src: "./memories/07-japan/05-tokyo-street.jpg",
        orientation: "portrait",
        caption: "Giữa dòng người và biển hiệu rực rỡ trên phố Tokyo ngày đông.",
        alt: "Nhi và Hiếu diện đồ mùa đông chụp selfie trên con phố Tokyo sầm uất đầy biển hiệu Nhật Bản.",
        focalPoint: "50% 50%",
      },
    ],
  },

  // ── CHƯƠNG III · NHỮNG ĐIỀU NHỎ BÉ ANH THƯƠNG NHẤT ────────────────────────
  {
    id: "shopping",
    chapter: "chapter-3",
    date: "2024-12-21",
    displayDateOverride: "2024 – 2026 · Mọi Chiếc Gương Đều Có Hai Đứa",
    title: "Fun Fact: Trước Gương Cùng Em",
    location: "Mọi Phòng Thử Đồ & Chiếc Gương Tụi Mình Đi Qua",
    mood: "amber",
    layout: "polaroid-spread",
    milestone: false,
    tags: ["fun-fact", "doi-thuong", "thu-do", "ngot-ngao"],
    story: [
      "Fun Fact: Anh thích cùng em đi thử đồ chụp ảnh trước gương cực lunnnn.",
    ],
    photos: [
      {
        src: "./memories/08-shopping/01-mall-christmas-mirror.jpg",
        orientation: "portrait",
        caption: "Ánh mắt anh nhìn em bên cây thông Giáng Sinh trong gương.",
        alt: "Nhi và Hiếu chụp ảnh trước gương trong trung tâm thương mại có cây thông Noel phía sau, Hiếu nhìn Nhi dịu dàng.",
        focalPoint: "50% 42%",
      },
      {
        src: "./memories/08-shopping/02-fitting-room-hug.jpg",
        orientation: "portrait",
        caption: "Vòng tay ôm em từ phía sau trong phòng thử đồ nhỏ xíu.",
        alt: "Hiếu ôm eo Nhi từ phía sau khi cả hai cùng chụp selfie trước gương phòng thử đồ.",
        focalPoint: "50% 40%",
      },
      {
        src: "./memories/08-shopping/03-white-maxi-dress.jpg",
        orientation: "portrait",
        caption: "Chiếc váy trắng thướt tha — em xinh như công chúa luôn.",
        alt: "Nhi thử chiếc váy dài màu trắng thanh lịch, Hiếu đứng sau ôm eo chụp ảnh trước chiếc gương nghệ thuật.",
        focalPoint: "52% 36%",
      },
      {
        src: "./memories/08-shopping/04-white-shirt-dress.jpg",
        orientation: "portrait",
        caption: "Thử tiếp một chiếc váy trắng khác, còn anh thì làm phó nháy kiêm người ôm.",
        alt: "Nhi mặc váy sơ mi trắng ngắn xinh xắn cùng Hiếu chụp ảnh trước gương cửa hàng.",
        focalPoint: "50% 42%",
      },
      {
        src: "./memories/08-shopping/05-pink-stripe-dress.jpg",
        orientation: "portrait",
        caption: "Sọc hồng dịu dàng trước chiếc gương \"Be your own kind of beautiful\".",
        alt: "Nhi thử chiếc váy dài sọc hồng phấn dịu dàng, Hiếu đứng sát phía sau chụp ảnh trong gương.",
        focalPoint: "50% 42%",
      },
      {
        src: "./memories/08-shopping/06-black-dress-mirror.jpg",
        orientation: "portrait",
        caption: "Váy đen sang chảnh và ánh nhìn nghiêng đầy tự hào.",
        alt: "Nhi mặc váy đen hai dây mỉm cười nhìn sang Hiếu đang cầm điện thoại chụp ảnh trước gương phòng thử đồ.",
        focalPoint: "50% 36%",
      },
      {
        src: "./memories/08-shopping/07-trying-glasses.jpg",
        orientation: "portrait",
        caption: "Cả hai chăm chú chọn gọng kính mới cùng nhau.",
        alt: "Nhi và Hiếu cúi sát chụp ảnh trước gương tiệm kính với nhiều khay gọng kính phía trước.",
        focalPoint: "50% 38%",
      },
      {
        src: "./memories/08-shopping/08-salon-mirror.jpg",
        orientation: "portrait",
        caption: "Ngay cả lúc đi cắt tóc cũng phải làm ngay một tấm trước gương.",
        alt: "Nhi tựa vào vai Hiếu mỉm cười nhìn anh chụp ảnh trước gương ở tiệm tóc.",
        focalPoint: "50% 42%",
      },
    ],
  },

  {
    id: "om-em-va-ngu-tren-dui",
    chapter: "chapter-3",
    date: "2026-08-27",
    displayDateOverride: "Những Phút Bình Yên Nhất",
    title: "Thích Ôm Em, Ngủ Trên Đùi & Cảm Giác Được Yêu",
    location: "Bình Yên Nơi Có Em",
    mood: "ember",
    layout: "diptych",
    milestone: true,
    tags: ["binh-yen", "yeu-em", "dau-moc"],
    quote: "Những lúc ấy anh có cảm giác được em yêu mạnh nhất.",
    story: [
      "Thích ôm em và ngủ trên đùi... và luôn thích được em chăm sóc đầu (trên) nữaaa. Những lúc ấy anh có cảm giác được em yêu mạnh nhất.",
    ],
    photos: [
      {
        src: "./memories/09-om-em-va-ngu-tren-dui/01-shoulder-hug.jpg",
        orientation: "landscape",
        caption: "Tựa vào vai em trên lối mòn nắng nhẹ, chỉ muốn thời gian dừng lại.",
        alt: "Hiếu đội mũ vải tựa sát vào vai Nhi trên con đường rợp nắng, Nhi chu môi đáng yêu chụp selfie.",
        focalPoint: "42% 40%",
      },
      {
        src: "./memories/09-om-em-va-ngu-tren-dui/02-nap-on-lap.jpg",
        orientation: "portrait",
        caption: "Nhắm mắt yên bình gối đầu trên đùi em, để bàn tay em nhẹ nhàng vuốt ve.",
        alt: "Hiếu nhắm mắt mỉm cười bình yên nằm gối đầu lên đùi Nhi, bàn tay Nhi dịu dàng nâng cằm anh dưới ánh nắng.",
        focalPoint: "50% 52%",
      },
    ],
  },
];
