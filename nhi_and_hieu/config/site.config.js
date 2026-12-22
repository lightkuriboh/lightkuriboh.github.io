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
    /**
     * Tông màu mặc định của toàn trang — hiện đặt là tông Giáng Sinh "christmas-eve"
     * kèm hiệu ứng tuyết rơi vỡ lấp lánh & dây đèn lễ hội.
     * Các lựa chọn có sẵn:
     *   "christmas-eve"     (Đêm Giáng Sinh Tuyết Rơi — thông xanh, đỏ ấm, ánh vàng & tuyết rơi)
     *   "winter-wonderland" (Tuyết Trắng Đêm Đông — xanh băng tuyết, ánh bạc & tuyết rơi)
     *   "velvet-rose"       (Hoa Hồng Nhung — lãng mạn, trầm ấm)
     *   "blush-dream"       (Hồng Phấn Hoàng Hôn — ngọt ngào, mơ mộng)
     *   "champagne-candle"  (Ánh Nến Champagne — cổ điển, ấm cúng)
     *   "lavender-dusk"     (Hoàng Hôn Oải Hương — thơ mộng, bầu trời sao)
     *   "peach-blossom"     (Đào Phai Nắng Mai — dịu nhẹ, rạng rỡ)
     *   "cinema-velvet"     (Rạp Phim Cổ Điển — đen trầm & vàng đồng)
     */
    defaultTone: "christmas-eve",
    allowToneToggle: true,
    enableSeasonalEffects: true, // Bật tuyết rơi bấm nổ & dây đèn trang trí cho các tông Giáng Sinh
    defaultView: "timeline", // "timeline" | "playground"
    enableAmbientParticles: true,
    enableFilmGrain: true,
    enableTiltEffect: true,
    /**
     * Bảng tông màu chủ đạo (có thể thêm hoặc chỉnh mã màu tùy ý).
     * Mỗi tông hỗ trợ đầy đủ cả chế độ Tối (dark) và Sáng (light).
     */
    tones: {
      "christmas-eve": {
        label: "Đêm Giáng Sinh Tuyết Rơi",
        description: "Thông xanh ấm áp, sắc đỏ rượu vang, dây đèn & tuyết rơi lấp lánh",
        effects: "christmas",
        swatches: ["#0d221c", "#e85d6f", "#f2ca78"],
        snowColors: ["#ffffff", "#fff3dc", "#ffd5dc", "#f4d08a"],
        dark: {
          bgCanvas: "#081310",
          bgElevated: "#0f201b",
          bgSurface: "rgba(17, 36, 30, 0.76)",
          bgSurfaceStrong: "rgba(14, 29, 25, 0.94)",
          bgGlass: "rgba(11, 24, 20, 0.74)",
          inkPrimary: "#faf4ec",
          inkSecondary: "#d2cfc6",
          inkMuted: "#95a198",
          borderSubtle: "rgba(244, 214, 158, 0.16)",
          borderStrong: "rgba(242, 198, 126, 0.34)",
          accent: "#ef6c7c",
          accentInk: "#fff9f8",
          focusRing: "#f4cd7d",
          glow: "rgba(226, 82, 102, 0.27)",
          glowSecondary: "rgba(240, 196, 110, 0.22)",
        },
        light: {
          bgCanvas: "#fbf5ef",
          bgElevated: "#fffdfa",
          bgSurface: "rgba(255, 251, 247, 0.86)",
          bgSurfaceStrong: "rgba(255, 252, 249, 0.97)",
          bgGlass: "rgba(252, 245, 239, 0.84)",
          inkPrimary: "#1b2620",
          inkSecondary: "#455249",
          inkMuted: "#6c766e",
          borderSubtle: "rgba(156, 46, 64, 0.13)",
          borderStrong: "rgba(156, 46, 64, 0.26)",
          accent: "#b82d44",
          accentInk: "#fffaf8",
          focusRing: "#961e32",
          glow: "rgba(208, 66, 88, 0.17)",
          glowSecondary: "rgba(214, 166, 78, 0.17)",
        },
      },
      "winter-wonderland": {
        label: "Tuyết Trắng Đêm Đông",
        description: "Đêm đông xanh sương giá, ánh bạc pha lê & tuyết rơi dịu dàng",
        effects: "christmas",
        swatches: ["#0d192b", "#8fd0f8", "#f3d9a4"],
        snowColors: ["#ffffff", "#e2f3ff", "#c4e4ff", "#f8e7c2"],
        dark: {
          bgCanvas: "#09111d",
          bgElevated: "#101d30",
          bgSurface: "rgba(18, 32, 54, 0.76)",
          bgSurfaceStrong: "rgba(14, 26, 44, 0.94)",
          bgGlass: "rgba(12, 22, 38, 0.74)",
          inkPrimary: "#f2f7fd",
          inkSecondary: "#bfd0e4",
          inkMuted: "#869bb5",
          borderSubtle: "rgba(196, 226, 255, 0.15)",
          borderStrong: "rgba(176, 218, 255, 0.3)",
          accent: "#8fd0f8",
          accentInk: "#0a1624",
          focusRing: "#bde4ff",
          glow: "rgba(116, 192, 245, 0.27)",
          glowSecondary: "rgba(242, 210, 148, 0.18)",
        },
        light: {
          bgCanvas: "#f2f7fc",
          bgElevated: "#fbfdff",
          bgSurface: "rgba(248, 252, 255, 0.86)",
          bgSurfaceStrong: "rgba(251, 253, 255, 0.97)",
          bgGlass: "rgba(241, 247, 253, 0.84)",
          inkPrimary: "#132236",
          inkSecondary: "#3d536e",
          inkMuted: "#647a94",
          borderSubtle: "rgba(32, 76, 128, 0.12)",
          borderStrong: "rgba(32, 76, 128, 0.24)",
          accent: "#286ca8",
          accentInk: "#f7fbff",
          focusRing: "#1c5488",
          glow: "rgba(92, 166, 232, 0.18)",
          glowSecondary: "rgba(214, 178, 108, 0.14)",
        },
      },
      "velvet-rose": {
        label: "Hoa Hồng Nhung",
        description: "Trầm ấm, sâu lắng với sắc hồng nhung & ánh sâm panh",
        swatches: ["#26101b", "#eb94a8", "#f3c7a2"],
        dark: {
          bgCanvas: "#120a10",
          bgElevated: "#1c1018",
          bgSurface: "rgba(33, 18, 28, 0.74)",
          bgSurfaceStrong: "rgba(28, 15, 24, 0.94)",
          bgGlass: "rgba(24, 13, 20, 0.72)",
          inkPrimary: "#fbf1f4",
          inkSecondary: "#d7bfc8",
          inkMuted: "#a48692",
          borderSubtle: "rgba(251, 224, 234, 0.13)",
          borderStrong: "rgba(251, 210, 224, 0.28)",
          accent: "#ee98ac",
          accentInk: "#1d0c13",
          focusRing: "#f7b4c4",
          glow: "rgba(232, 118, 152, 0.28)",
          glowSecondary: "rgba(242, 184, 146, 0.18)",
        },
        light: {
          bgCanvas: "#fdf3f5",
          bgElevated: "#fffafb",
          bgSurface: "rgba(255, 248, 250, 0.84)",
          bgSurfaceStrong: "rgba(255, 250, 251, 0.96)",
          bgGlass: "rgba(253, 242, 245, 0.82)",
          inkPrimary: "#29141d",
          inkSecondary: "#5e3b49",
          inkMuted: "#84606e",
          borderSubtle: "rgba(92, 34, 56, 0.12)",
          borderStrong: "rgba(92, 34, 56, 0.25)",
          accent: "#bc4768",
          accentInk: "#fff9fa",
          focusRing: "#a33555",
          glow: "rgba(218, 108, 142, 0.18)",
          glowSecondary: "rgba(232, 166, 134, 0.14)",
        },
      },
      "blush-dream": {
        label: "Hồng Phấn Hoàng Hôn",
        description: "Ngọt ngào như ánh chiều hồng pha tím oải hương",
        swatches: ["#2d1322", "#f59fc0", "#cfa6f2"],
        dark: {
          bgCanvas: "#160d15",
          bgElevated: "#211420",
          bgSurface: "rgba(38, 22, 37, 0.74)",
          bgSurfaceStrong: "rgba(32, 18, 31, 0.94)",
          bgGlass: "rgba(28, 16, 28, 0.72)",
          inkPrimary: "#fcf2f8",
          inkSecondary: "#dac2d3",
          inkMuted: "#a88ca1",
          borderSubtle: "rgba(252, 224, 244, 0.13)",
          borderStrong: "rgba(252, 210, 238, 0.28)",
          accent: "#f5a2c2",
          accentInk: "#210d19",
          focusRing: "#f9bed5",
          glow: "rgba(244, 136, 182, 0.28)",
          glowSecondary: "rgba(196, 142, 238, 0.2)",
        },
        light: {
          bgCanvas: "#fff3f8",
          bgElevated: "#fffbfd",
          bgSurface: "rgba(255, 249, 252, 0.84)",
          bgSurfaceStrong: "rgba(255, 251, 253, 0.97)",
          bgGlass: "rgba(255, 242, 248, 0.82)",
          inkPrimary: "#2b1523",
          inkSecondary: "#613d55",
          inkMuted: "#87637a",
          borderSubtle: "rgba(104, 38, 78, 0.12)",
          borderStrong: "rgba(104, 38, 78, 0.24)",
          accent: "#c44d7e",
          accentInk: "#fff9fc",
          focusRing: "#a93867",
          glow: "rgba(232, 118, 168, 0.19)",
          glowSecondary: "rgba(176, 128, 224, 0.15)",
        },
      },
      "champagne-candle": {
        label: "Ánh Nến Champagne",
        description: "Ấm áp, sang trọng như bữa tối dưới ánh nến vàng",
        swatches: ["#201711", "#e8be74", "#df9a88"],
        dark: {
          bgCanvas: "#110d0b",
          bgElevated: "#1b1512",
          bgSurface: "rgba(32, 25, 20, 0.74)",
          bgSurfaceStrong: "rgba(26, 20, 16, 0.94)",
          bgGlass: "rgba(22, 17, 14, 0.72)",
          inkPrimary: "#faf2e8",
          inkSecondary: "#d4c3b0",
          inkMuted: "#9f8c7a",
          borderSubtle: "rgba(250, 236, 218, 0.12)",
          borderStrong: "rgba(250, 226, 196, 0.26)",
          accent: "#e8be74",
          accentInk: "#1b130b",
          focusRing: "#f4d394",
          glow: "rgba(232, 176, 94, 0.26)",
          glowSecondary: "rgba(224, 134, 116, 0.17)",
        },
        light: {
          bgCanvas: "#faf3e8",
          bgElevated: "#fffdf9",
          bgSurface: "rgba(255, 251, 245, 0.84)",
          bgSurfaceStrong: "rgba(255, 252, 247, 0.96)",
          bgGlass: "rgba(251, 244, 234, 0.82)",
          inkPrimary: "#241b14",
          inkSecondary: "#574638",
          inkMuted: "#7d6a5a",
          borderSubtle: "rgba(72, 48, 26, 0.12)",
          borderStrong: "rgba(72, 48, 26, 0.24)",
          accent: "#a96f22",
          accentInk: "#fffbf5",
          focusRing: "#8d5814",
          glow: "rgba(214, 152, 66, 0.17)",
          glowSecondary: "rgba(208, 124, 108, 0.13)",
        },
      },
      "lavender-dusk": {
        label: "Hoàng Hôn Oải Hương",
        description: "Mơ màng, lãng mạn như đêm ngắm sao mùa hạ",
        swatches: ["#17132a", "#c6a4f4", "#eb9dc0"],
        dark: {
          bgCanvas: "#0e0c18",
          bgElevated: "#171426",
          bgSurface: "rgba(28, 24, 46, 0.74)",
          bgSurfaceStrong: "rgba(22, 19, 38, 0.94)",
          bgGlass: "rgba(19, 16, 33, 0.72)",
          inkPrimary: "#f4f1fc",
          inkSecondary: "#c7c0de",
          inkMuted: "#9289ad",
          borderSubtle: "rgba(236, 228, 255, 0.12)",
          borderStrong: "rgba(226, 212, 255, 0.26)",
          accent: "#c8a7f5",
          accentInk: "#171026",
          focusRing: "#dac2fb",
          glow: "rgba(176, 134, 242, 0.27)",
          glowSecondary: "rgba(235, 148, 186, 0.18)",
        },
        light: {
          bgCanvas: "#f6f2fc",
          bgElevated: "#fdfcff",
          bgSurface: "rgba(252, 249, 255, 0.84)",
          bgSurfaceStrong: "rgba(253, 251, 255, 0.96)",
          bgGlass: "rgba(246, 241, 252, 0.82)",
          inkPrimary: "#1f1730",
          inkSecondary: "#4e4169",
          inkMuted: "#73668e",
          borderSubtle: "rgba(62, 42, 108, 0.12)",
          borderStrong: "rgba(62, 42, 108, 0.24)",
          accent: "#724db3",
          accentInk: "#fbf9ff",
          focusRing: "#5b3999",
          glow: "rgba(146, 108, 224, 0.17)",
          glowSecondary: "rgba(222, 128, 170, 0.14)",
        },
      },
      "peach-blossom": {
        label: "Đào Phai Nắng Mai",
        description: "Dịu dàng sắc cam đào pha kem nắng sớm mùa xuân",
        swatches: ["#231410", "#f2a68a", "#f5cf9a"],
        dark: {
          bgCanvas: "#140e0c",
          bgElevated: "#201613",
          bgSurface: "rgba(37, 25, 21, 0.74)",
          bgSurfaceStrong: "rgba(30, 20, 17, 0.94)",
          bgGlass: "rgba(26, 17, 14, 0.72)",
          inkPrimary: "#fcf3ee",
          inkSecondary: "#d8c2b7",
          inkMuted: "#a68b7e",
          borderSubtle: "rgba(252, 232, 220, 0.13)",
          borderStrong: "rgba(252, 216, 198, 0.27)",
          accent: "#f2a68a",
          accentInk: "#21110c",
          focusRing: "#f8c3ae",
          glow: "rgba(240, 148, 114, 0.27)",
          glowSecondary: "rgba(242, 196, 134, 0.18)",
        },
        light: {
          bgCanvas: "#fff5ee",
          bgElevated: "#fffcfa",
          bgSurface: "rgba(255, 250, 246, 0.84)",
          bgSurfaceStrong: "rgba(255, 252, 249, 0.96)",
          bgGlass: "rgba(255, 245, 238, 0.82)",
          inkPrimary: "#2a1812",
          inkSecondary: "#614237",
          inkMuted: "#866558",
          borderSubtle: "rgba(104, 48, 30, 0.12)",
          borderStrong: "rgba(104, 48, 30, 0.24)",
          accent: "#be583b",
          accentInk: "#fffaf7",
          focusRing: "#a24328",
          glow: "rgba(232, 136, 102, 0.18)",
          glowSecondary: "rgba(236, 184, 118, 0.14)",
        },
      },
      "cinema-velvet": {
        label: "Rạp Phim Cổ Điển",
        description: "Đen nhung tối giản & ánh vàng phim 35mm nguyên bản",
        swatches: ["#0b0a0f", "#e5c176", "#8d9ce0"],
        dark: {
          bgCanvas: "#0b0a0f",
          bgElevated: "#14121b",
          bgSurface: "rgba(24, 21, 31, 0.72)",
          bgSurfaceStrong: "rgba(20, 18, 27, 0.92)",
          bgGlass: "rgba(18, 16, 25, 0.68)",
          inkPrimary: "#f5efe6",
          inkSecondary: "#c7bdb0",
          inkMuted: "#93887b",
          borderSubtle: "rgba(245, 239, 230, 0.11)",
          borderStrong: "rgba(245, 239, 230, 0.24)",
          accent: "#e5c176",
          accentInk: "#16120e",
          focusRing: "#f2cf88",
          glow: "rgba(229, 188, 98, 0.24)",
          glowSecondary: "rgba(159, 154, 232, 0.15)",
        },
        light: {
          bgCanvas: "#f7f1e7",
          bgElevated: "#fffcf7",
          bgSurface: "rgba(255, 252, 246, 0.8)",
          bgSurfaceStrong: "rgba(255, 252, 246, 0.96)",
          bgGlass: "rgba(251, 246, 237, 0.8)",
          inkPrimary: "#1e1915",
          inkSecondary: "#4c4239",
          inkMuted: "#706358",
          borderSubtle: "rgba(30, 25, 21, 0.11)",
          borderStrong: "rgba(30, 25, 21, 0.24)",
          accent: "#9e6b21",
          accentInk: "#fffdf9",
          focusRing: "#875714",
          glow: "rgba(204, 145, 72, 0.16)",
          glowSecondary: "rgba(110, 138, 178, 0.12)",
        },
      },
    },
    /**
     * Bảng màu cảm xúc riêng cho từng kỷ niệm (dùng làm ánh sáng phụ khi cuộn
     * và nhãn màu trên mỗi thẻ kỷ niệm).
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
    tonePickerOpenLabel: "Chọn tông màu lãng mạn",
    tonePickerTitle: "Sắc Màu Không Gian",
    tonePickerSubtitle: "Chọn bảng màu phù hợp với cảm xúc hôm nay",
    toneChangedToast: "Đã chuyển sang tông {tone}",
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
    defaultToneLabel: "Tông màu mặc định của trang",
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
