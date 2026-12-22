/**
 * ============================================================================
 *  CẤU HÌNH TRANG WEB (TIẾNG VIỆT MẶC ĐỊNH)
 *  Mọi văn bản tĩnh, nhãn nút, chủ đề màu sắc & hành vi đều chỉnh sửa tại đây.
 * ============================================================================
 *  Hoạt động trực tiếp trên GitHub Pages VÀ khi mở file index.html trên máy.
 *  Ngôn ngữ mặc định là Tiếng Việt ("vi"). Có thể bật/tắt nút chuyển đổi
 *  VI / EN tùy chọn bằng `meta.enableLanguageToggle`.
 */
window.MEMORY_SITE_CONFIG = {
  // ── Thông tin trang & Ngôn ngữ ───────────────────────────────────────────
  meta: {
    lang: "vi",
    locale: "vi-VN", // Định dạng ngày tháng tự động theo Tiếng Việt
    enableLanguageToggle: true, // Đặt false nếu chỉ muốn giữ duy nhất Tiếng Việt
    pageTitle: "Nhi & Hiếu — Cuốn Phim Ký Ức & Ánh Sáng",
    description:
      "Không gian lưu giữ kỷ niệm tương tác đầy điện ảnh — trôi ngược thời gian từ những ngày mới nhất về nơi câu chuyện bắt đầu.",
    author: "Nhi & Hiếu",
    ogImage: "./assets/samples/2026-12-winter-lanterns.jpg",
  },

  // ── Giao diện & Hiệu ứng mặc định ────────────────────────────────────────
  theme: {
    defaultMode: "dark", // "dark" (Rạp Phim Trầm Ấm) | "light" (Trang Album Nắng Sớm)
    allowModeToggle: true,
    defaultView: "timeline", // "timeline" | "playground"
    enableAmbientParticles: true,
    enableFilmGrain: true,
    enableTiltEffect: true,
    /**
     * Bảng màu không khí tự động chuyển mượt khi cuộn qua từng kỷ niệm.
     * Dùng khóa (key) bên dưới cho thuộc tính `mood` trong memories.config.js.
     */
    moods: {
      ember: {
        label: "Đèn Lồng Ấm",
        accent: "#e8a86b",
        glowDark: "rgba(232, 146, 78, 0.24)",
        glowLight: "rgba(217, 134, 65, 0.16)",
      },
      forest: {
        label: "Sương Rừng Thông",
        accent: "#8ab89a",
        glowDark: "rgba(116, 178, 140, 0.22)",
        glowLight: "rgba(74, 135, 98, 0.14)",
      },
      ocean: {
        label: "Hoàng Hôn Biển",
        accent: "#7ba7cc",
        glowDark: "rgba(95, 152, 206, 0.24)",
        glowLight: "rgba(69, 124, 178, 0.15)",
      },
      amber: {
        label: "Mưa & Đĩa Than",
        accent: "#d99d66",
        glowDark: "rgba(209, 134, 69, 0.23)",
        glowLight: "rgba(186, 114, 52, 0.15)",
      },
      sakura: {
        label: "Cánh Hoa Xuân",
        accent: "#e3a1b0",
        glowDark: "rgba(227, 151, 170, 0.22)",
        glowLight: "rgba(204, 115, 138, 0.15)",
      },
      midnight: {
        label: "Đêm Đầy Sao",
        accent: "#9f9ae8",
        glowDark: "rgba(130, 124, 224, 0.24)",
        glowLight: "rgba(104, 96, 198, 0.14)",
      },
      golden: {
        label: "Nắng Chiều Thu",
        accent: "#e5c176",
        glowDark: "rgba(229, 188, 98, 0.24)",
        glowLight: "rgba(196, 154, 62, 0.16)",
      },
    },
  },

  // ── Âm thanh nền tùy chọn ────────────────────────────────────────────────
  audio: {
    enabled: true,
    /**
     * Để trống `src: ""` để dùng giai điệu đàn dịu nhẹ tạo sẵn bằng Web Audio
     * (chạy offline không cần file nhạc). Hoặc điền đường dẫn file nhạc riêng,
     * ví dụ: "./assets/audio/nhac-nen.mp3".
     */
    src: "",
    trackTitle: "Giai Điệu Ánh Sao (Nhạc Nền)",
    volume: 0.35,
  },

  // ── Dữ liệu & Lưu trữ ────────────────────────────────────────────────────
  data: {
    externalMemoriesJson: "",
    sortDirection: "desc", // "desc" = mới nhất ở trên, cuộn xuống về xưa nhất
    enableFavoritesStorage: true,
    favoritesStorageKey: "nhi_and_hieu_favorite_memories_v1",
  },

  // ── Studio Chỉnh Sửa & Xem Trước Kỷ Niệm ─────────────────────────────────
  studio: {
    enabled: true,
    showToolbarButton: true,
    /**
     * Mẹo: Đặt `showToolbarButton: false` nếu muốn ẩn nút cây bút khi chia sẻ,
     * bạn vẫn mở Studio bất cứ lúc nào qua `?studio=1` hoặc nhấn Shift + E.
     */
    allowUrlTrigger: true,
  },

  // ── Thương hiệu & Thanh đầu trang ────────────────────────────────────────
  brand: {
    monogram: "N & H",
    name: "Nhi & Hiếu",
    tagline: "Đài Ký Ức",
  },

  // ── Màn mở đầu (Hero) ────────────────────────────────────────────────────
  hero: {
    eyebrow: "Cuốn Phim Kỷ Niệm · Hiện Tại → Khởi Đầu",
    titleLine1: "Mọi phút giây dịu êm,",
    titleLine2: "lưu giữ trong nắng ấm.",
    subtitle:
      "Cuộn nhẹ ngược dòng thời gian qua từng chương chuyện của tụi mình—từ ánh đèn lồng mùa đông mới nhất trở về buổi chiều thu đầu tiên nơi mọi thứ bắt đầu.",
    primaryCta: "Bắt Đầu Hành Trình",
    secondaryCta: "Chiếu Phim Ký Ức",
    playgroundCta: "Mở Bàn Kỷ Niệm",
    scrollHint: "Cuộn xuống để đi ngược thời gian",
    echoHintPrefix: "Đi nhanh tới kỷ niệm:",
    stats: {
      memoriesLabel: "Kỷ Niệm",
      photosLabel: "Khung Hình",
      yearsLabel: "Chương Năm",
      spanLabel: "Ngày Đã Qua",
    },
  },

  // ── Tiêu đề & Lời dẫn theo từng Năm ──────────────────────────────────────
  chapters: {
    defaultYearSubtitle: "Những mảnh ghép thời gian xếp từ mới nhất về trước",
    directionBadge: "Mới nhất → Xưa nhất",
    memoryCountSingular: "{count} kỷ niệm",
    memoryCountPlural: "{count} kỷ niệm",
    years: {
      "2026": {
        title: "Đuổi Theo Nắng Vàng",
        subtitle: "Đêm đèn lồng phố cũ, sương sớm rừng thông và gió mặn ven biển.",
      },
      "2025": {
        title: "Mưa Chậm & Mùa Hoa",
        subtitle: "Những chiều nghe đĩa than bên cửa kính mưa và đại lộ hoa nở.",
      },
      "2024": {
        title: "Dưới Bầu Trời Đêm",
        subtitle: "Những câu chuyện thâu đêm dưới bầu trời đầy sao mùa hạ.",
      },
      "2023": {
        title: "Nơi Mọi Thứ Bắt Đầu",
        subtitle: "Lá thu vàng, chiếc ghế gỗ lặng lẽ và khung hình đầu tiên.",
      },
    },
  },

  // ── Dòng thời gian (Timeline) ────────────────────────────────────────────
  timeline: {
    sectionTitle: "Cuốn Phim Theo Thời Gian",
    railLabel: "Chuyển nhanh qua từng kỷ niệm theo ngày",
    railNewestLabel: "Hiện Tại",
    railEarliestLabel: "Khởi Đầu",
    milestoneBadge: "Dấu Mốc",
    photoCountSingular: "{count} khung hình",
    photoCountPlural: "{count} khung hình",
    openMemoryAction: "Xem khung hình",
    shuffleDeckAction: "Ảnh tiếp theo",
    shuffleDeckHint: "Nhấn vào ảnh hoặc mũi tên để lật chồng ảnh",
    favoriteAddLabel: "Lưu vào yêu thích",
    favoriteRemoveLabel: "Bỏ khỏi yêu thích",
    favoriteSavedToast: "Đã lưu vào mục yêu thích",
    favoriteRemovedToast: "Đã bỏ khỏi mục yêu thích",
    beginningMarkerTitle: "Điểm Khởi Đầu Của Cuốn Phim",
    beginningMarkerSubtitle:
      "Mọi bức ảnh phía trên đều lớn lên từ khởi đầu dịu dàng này—và phía trước vẫn còn vô vàn khung hình đang chờ tụi mình ghi lại.",
    backToTopAction: "Trở Về Hiện Tại",
  },

  // ── Sân chơi tương tác ("Bàn Kỷ Niệm") ───────────────────────────────────
  playground: {
    title: "Bàn Kỷ Niệm Tương Tác",
    subtitle:
      "Tự do kéo thả từng tấm ảnh Polaroid trên mặt bàn, lần theo sợi chỉ vàng nối từ mới nhất về xưa nhất, hoặc nhấn vào ảnh để mở câu chuyện.",
    tidyAction: "Xếp Vòng Cung",
    scatterAction: "Rải Ảnh Ngẫu Nhiên",
    resetZoomAction: "Đặt Lại Góc Nhìn",
    threadToggleOn: "Ẩn Sợi Chỉ Thời Gian",
    threadToggleOff: "Hiện Sợi Chỉ Thời Gian",
    newestTag: "Mới nhất",
    earliestTag: "Xưa nhất",
    dragHint: "Kéo để sắp xếp · Nhấn để mở",
    keyboardHint: "Dùng phím mũi tên khi chọn thẻ để di chuyển, hoặc Enter để mở xem.",
  },

  // ── Thanh Tìm kiếm, Lọc & Điều khiển ─────────────────────────────────────
  controls: {
    skipToContent: "Đi thẳng tới kỷ niệm",
    navLabel: "Điều hướng đài ký ức",
    viewModeLabel: "Chế độ hiển thị",
    timelineTab: "Dòng Thời Gian",
    playgroundTab: "Bàn Ảnh",
    cinemaButton: "Chiếu Phim",
    searchLabel: "Tìm kiếm kỷ niệm",
    searchPlaceholder: "Tìm câu chuyện, địa điểm, ngày tháng...",
    clearSearchLabel: "Xóa từ khóa tìm kiếm",
    allYearsLabel: "Mọi Năm",
    allTagsLabel: "Mọi Khoảnh Khắc",
    favoritesOnlyLabel: "Yêu Thích",
    themeToLightLabel: "Chuyển sang giao diện giấy sáng",
    themeToDarkLabel: "Chuyển sang giao diện rạp phim tối",
    motionPauseLabel: "Tạm dừng chuyển động",
    motionResumeLabel: "Tiếp tục chuyển động",
    soundOnLabel: "Bật nhạc nền dịu nhẹ",
    soundOffLabel: "Tắt nhạc nền",
    studioOpenLabel: "Mở Studio Kỷ Niệm",
    languageSwitchToEnLabel: "Switch interface language to English",
    languageSwitchToViLabel: "Chuyển giao diện sang Tiếng Việt",
    resultsCountSingular: "Đang hiện {count} kỷ niệm",
    resultsCountPlural: "Đang hiện {count} kỷ niệm",
    emptyTitle: "Chưa thấy kỷ niệm nào khớp ống kính này",
    emptyDescription:
      "Thử xóa từ khóa tìm kiếm, đổi năm hoặc tắt bộ lọc yêu thích để hiện lại toàn bộ cuốn phim nhé.",
    emptyResetAction: "Đặt Lại Tất Cả Bộ Lọc",
  },

  // ── Hộp thoại xem ảnh chi tiết (Lightbox) ────────────────────────────────
  lightbox: {
    dialogLabel: "Trình xem ảnh kỷ niệm",
    closeLabel: "Đóng trình xem",
    prevPhotoLabel: "Ảnh trước",
    nextPhotoLabel: "Ảnh tiếp theo",
    prevMemoryLabel: "Kỷ niệm mới hơn",
    nextMemoryLabel: "Kỷ niệm xưa hơn",
    toggleZoomInLabel: "Phóng to ảnh",
    toggleZoomOutLabel: "Thu về cỡ gốc",
    toggleStoryHideLabel: "Ẩn phần ghi chép",
    toggleStoryShowLabel: "Hiện phần ghi chép",
    frameCounter: "Khung {current} / {total}",
    keyboardHint: "← / → chuyển ảnh · Z phóng to · I ghi chép · Esc đóng",
  },

  // ── Chế độ Chiếu Phim Tự Động (Cinema Reel) ──────────────────────────────
  cinemaReel: {
    dialogLabel: "Trình chiếu phim kỷ niệm tự động",
    eyebrow: "Chiếu Phim Ký Ức",
    pauseLabel: "Tạm dừng",
    playLabel: "Tiếp tục chiếu",
    prevLabel: "Khung trước",
    nextLabel: "Khung tiếp",
    orderNewestFirst: "Thứ tự: Mới → Xưa",
    orderEarliestFirst: "Thứ tự: Xưa → Mới",
    speedLabel: "Nhịp",
    speedSlow: "Chậm rãi (9s)",
    speedMedium: "Điện ảnh (6s)",
    speedBrisk: "Nhẹ nhanh (4s)",
    closeLabel: "Thoát Chiếu Phim",
    slideCounter: "{current} / {total}",
  },

  // ── Studio Biên Tập & Xuất Cấu Hình ──────────────────────────────────────
  studioUi: {
    title: "Studio Biên Tập Kỷ Niệm",
    subtitle:
      "Thêm hoặc thử nghiệm kỷ niệm mới trực tiếp với ảnh trên máy, xem cách trang tự sắp xếp rồi xuất file cấu hình sẵn sàng đẩy lên GitHub Pages.",
    closeLabel: "Đóng Studio",
    tabAddMemory: "Thêm / Xem Trước",
    tabSiteTexts: "Sửa Nhanh Văn Bản",
    tabExport: "Xuất File Cấu Hình",
    dateLabel: "Ngày kỷ niệm (YYYY-MM-DD, YYYY-MM hoặc YYYY)",
    titleLabel: "Tiêu đề kỷ niệm",
    titlePlaceholder: "VD: Đêm Ăn Mì Khuya Ở Đà Lạt",
    locationLabel: "Địa điểm (tùy chọn)",
    locationPlaceholder: "VD: Đà Lạt, Lâm Đồng",
    moodLabel: "Không khí màu sắc",
    layoutLabel: "Bố cục hiển thị",
    layoutOptions: {
      auto: "Tự động (Đa dạng nghệ thuật)",
      "cinema-wide": "Màn ảnh rộng điện ảnh",
      "editorial-left": "Tạp chí (Ảnh bên trái)",
      "editorial-right": "Tạp chí (Ảnh bên phải)",
      "polaroid-spread": "Chồng ảnh Polaroid lật tay",
      diptych: "Cặp ảnh đôi song hành",
    },
    tagsLabel: "Thẻ phân loại (ngăn cách bằng dấu phẩy)",
    tagsPlaceholder: "du-lich, mua-thu, dau-moc",
    milestoneLabel: "Đánh dấu là kỷ niệm Dấu Mốc",
    quoteLabel: "Câu trích dẫn ngắn (tùy chọn)",
    quotePlaceholder: "Một câu nói hay cảm xúc muốn giữ mãi...",
    storyLabel: "Nội dung kỷ niệm",
    storyPlaceholder: "Kể lại chuyện hôm ấy, mùi không khí, điều làm cả hai bật cười...",
    photosLabel: "Hình ảnh (kéo thả ảnh xem trước HOẶC dán đường dẫn như ./memories/...)",
    photoDropHint:
      "Kéo thả ảnh vào đây hoặc nhấn để chọn (xem trước ngay trên trình duyệt; chỉnh thư mục xuất bên dưới)",
    photoPathPrefixLabel: "Thư mục lưu ảnh khi xuất file",
    photoPathPrefixDefault: "./memories/ky-niem-moi/",
    photoPathsTextareaLabel: "Hoặc nhập đường dẫn ảnh (mỗi dòng 1 ảnh)",
    addMemorySubmit: "Thêm Vào Bản Xem Trước",
    siteTitleLabel: "Tên trang / Cặp đôi",
    heroLine1Label: "Tiêu đề mở đầu dòng 1",
    heroLine2Label: "Tiêu đề mở đầu dòng 2 (in nghiêng)",
    heroSubtitleLabel: "Đoạn giới thiệu mở đầu",
    footerNoteLabel: "Lời nhắn cuối trang",
    applySiteCopyAction: "Áp Dụng Ngay",
    exportMemoriesBtn: "Tải memories.config.js",
    copyMemoriesBtn: "Sao chép memories.config.js",
    exportSiteBtn: "Tải site.config.js",
    copySiteBtn: "Sao chép site.config.js",
    resetSessionBtn: "Khôi Phục Bản Gốc",
    copiedFeedback: "Đã sao chép vào bộ nhớ tạm!",
    clipboardErrorFeedback: "Không thể sao chép tự động — hãy dùng nút Tải file nhé.",
    addedFeedback: "Đã thêm kỷ niệm và tự động sắp xếp vào dòng thời gian!",
    siteAppliedFeedback: "Đã cập nhật văn bản trang!",
    resetFeedback: "Đã khôi phục cấu hình ban đầu.",
    exportHelp:
      "Lưu file đã tải vào thư mục `config/` trong kho lưu trữ (và chép các ảnh mới vào thư mục tương ứng), sau đó commit & push lên GitHub Pages.",
  },

  // ── Nhãn Thời Gian Tương Đối ─────────────────────────────────────────────
  dates: {
    today: "Hôm nay",
    yesterday: "Hôm qua",
    daysAgo: "{count} ngày trước",
    monthsAgoSingular: "{count} tháng trước",
    monthsAgoPlural: "{count} tháng trước",
    yearsAgoSingular: "{count} năm trước",
    yearsAgoPlural: "{count} năm trước",
    upcoming: "Sắp tới",
    unknownDate: "Vô thời hạn",
  },

  // ── Lời Kết Cuối Trang ───────────────────────────────────────────────────
  footer: {
    dedication:
      "Dành trọn hơi ấm cho Nhi & Hiếu — nơi lưu giữ từng tấm ảnh, ngày tháng và những câu chuyện nhỏ mà tụi mình không bao giờ muốn quên.",
    shortcutSummary: "Phím tắt: / Tìm kiếm · T Dòng thời gian · P Bàn ảnh · C Chiếu phim · Esc Đóng",
    copyrightPrefix: "Lưu trữ & chăm chút bởi",
  },
};
