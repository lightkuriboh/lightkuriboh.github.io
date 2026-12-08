export const I18N = {
  en: {
    pageTitle: 'MorphoGen 3D — Human External Genital Embryology & Hemodynamics Atlas',
    skipToViewport: 'Skip to 3D anatomical viewport',
    appTitle: 'MorphoGen 3D Atlas',
    appSubtitle: 'Human External Genital Embryology, Homology & Hemodynamics',
    renderModeGroup: 'Rendering mode',
    modeTissue: 'Realistic Tissue',
    modeClay: 'Embryology Clay',
    langGroup: 'Language selection',
    labelsShort: 'Pins',
    toggleLabels: 'Toggle 3D anatomical callout pins (L)',
    panelShort: 'Panel',
    togglePanel: 'Hide or show inspector control panel (P)',
    hideUiShort: 'Hide UI',
    hideUiTitle: 'Hide all control UI for full 3D view (H)',
    showUiShort: 'Show Controls',
    showUiTitle: 'Restore atlas controls and panels (H or Esc)',
    uiHiddenAnnounce: 'Control UI hidden for full 3D view. Press H or Escape to restore.',
    uiShownAnnounce: 'Control UI restored.',
    toggleTheme: 'Toggle light or dark studio theme',
    openGuide: 'Open academic guide and keyboard shortcuts',
    pwaReady: 'Offline PWA',
    pwaOffline: 'Offline Mode',
    canvasAria: 'Interactive 3D anatomical WebGL2 viewport. Drag to orbit, right-drag or Shift-drag to pan, scroll to zoom, click any anatomical structure to inspect, or use arrow keys to rotate.',
    webglErrorTitle: 'WebGL2 Unavailable',
    webglErrorBody: 'This real-time procedural biomedical atlas requires WebGL2 hardware acceleration.',
    clinicalActiveBadge: 'Clinical Correlate Active',
    exitClinical: 'Return to Normal',
    hudContinuum: 'Differentiation',
    hudStage: 'Stage',
    hudNO: 'NO–cGMP',
    hudAsym: 'Testis L–R Δ',
    clayLegendTitle: 'Week 7 Primordial Homology',
    originTubercle: 'Genital Tubercle',
    originFolds: 'Urogenital Folds',
    originSwellings: 'Labioscrotal Swellings',
    originSinus: 'Urogenital Sinus',
    originGonads: 'Gonads & Gubernaculum',
    originPelvis: 'Pelvic Frame & Neurovascular',
    presetWk7: 'Wk 7 Indifferent',
    presetXX: '46,XX Adult',
    presetMid: '50% Homology',
    presetXY: '46,XY Adult',
    quickPresetsGroup: 'Quick developmental presets',
    cameraViewsGroup: 'Camera viewpoints',
    camAnterior: 'Anterior',
    camOblique: '3/4',
    camInferior: 'Lithotomy',
    camLateral: 'Lateral',
    camGonads: 'Gonads',
    camReset: 'Reset',
    inspectorDockAria: 'Biomedical atlas panels',
    atlasModulesAria: 'Atlas modules',
    tabControls: 'Morph Lab',
    tabInspector: 'Anatomy',
    tabHomology: 'Homology',
    tabEndocrine: 'Endocrine',
    tabClinical: 'Clinical',

    // Controls panel
    ctrlMorphTitle: 'Embryological Morph Engine',
    ctrlSexLabel: 'XX ↔ XY Differentiation Continuum',
    ctrlSexHint: 'Continuously morphs shared Week 7 primordia: tubercle, urethral zippering, and labioscrotal fusion.',
    ctrlSexLeft: '46,XX Phenotype',
    ctrlSexMid: 'Bipotential / Mid',
    ctrlSexRight: '46,XY Phenotype',
    ctrlAnimateMorph: 'Animate XX ↔ XY',
    ctrlStopAnim: 'Stop Animation',
    ctrlStageTitle: 'Developmental Milestones (Week 7 → Adult)',
    ctrlStageLabel: 'Developmental Stage',
    ctrlPlayTimeline: 'Play Maturation',
    ctrlIndifferentNotice: 'Week 7 Indifferent Stage: 46,XX and 46,XY external primordia are morphologically identical prior to Week 8 DHT signaling.',
    ctrlHemoTitle: 'Nitric Oxide (NO) Hemodynamic Physiology',
    ctrlArousalLabel: 'NO → cGMP Vasocongestion',
    ctrlArousalLeft: 'Basal / Flaccid',
    ctrlArousalRight: 'Peak Engorgement',
    ctrlPulseWave: 'Pulse Cycle',
    hemoFlow: 'Arterial Inflow',
    hemoICP: 'Intracavernosal P',
    hemoNO: 'nNOS / cGMP Index',
    hemoTone: 'Dermal / Mucosal State',
    toneBasal: 'Basal Tone',
    toneTumescent: 'Tumescent Blush',
    tonePeak: 'Peak Vasocongestion',
    ctrlDissectTitle: 'Dissection & Tissue Rendering',
    ctrlOpacityLabel: 'Scrotal / Superficial Opacity',
    ctrlCutawayLabel: 'Anatomical Cutaway Window',
    cutModeLabel: 'Cutaway Plane',
    cutModeAnterior: 'Anterior Scrotal',
    cutModeHemi: 'Left Hemisection',
    cutModeDeep: 'Deep Erectile',
    ctrlPhototype: 'Dermal Melanin Phototype',
    ctrlAsymNote: 'Gravity-draped proportions with physiological left-lower testicular asymmetry (~9 mm lower on left due to longer left spermatic cord & perpendicular left testicular vein drainage).',

    // Inspector panel
    searchPlaceholder: 'Search 27 structures (EN / VI / Latin)...',
    filterAll: 'All (27)',
    inspectorPrompt: 'Click any structure on the 3D specimen or select from the 27-structure directory below.',
    fieldOrigin: 'Embryonic Origin',
    fieldHomologue: 'XX ↔ XY Homologue',
    fieldHistology: 'Histology & Surface Biomechanics',
    fieldNeurovasc: 'Vascular Supply & Innervation',
    fieldClinical: 'Clinical Significance',
    btnFocus3D: 'Focus & Inspect in 3D',
    btnRevealInternal: 'Open Cutaway Window',
    tagInternal: 'Deep',
    tagSurface: 'Surface',

    // Homology panel
    homologyIntro: 'External genitalia in both sexes derive from five shared Week 7 bipotential embryonic primordia. Select any row to isolate its derivatives in 3D.',
    homologyCaption: 'Five-Row Human Genital Homology Matrix',
    colPrimordium: 'Week 7 Primordium',
    colXX: '46,XX Derivative',
    colXY: '46,XY Derivative',
    colSignal: 'Primary Morphogen',
    btnClayPreview: 'View in Embryology Clay',
    btnSweepHomology: 'Sweep XX ↔ XY Morph',
    btnClearHighlight: 'Show All Tissues',

    // Endocrine panel
    endocrineIntro: 'Interactive molecular cascades governing sex differentiation, two-phase testicular descent, and adult NO-mediated vasocongestion. Click any node to inspect its mechanism.',
    cascade1Title: '1. Sex Determination & DHT Virilization (Wk 7–14)',
    cascade2Title: '2. Two-Phase Testicular Descent (Wk 8–35)',
    cascade3Title: '3. Nitric Oxide Hemodynamic Vasocongestion',
    endocrineNodeHint: 'Select a pathway node above to view receptor pharmacology, embryologic timing, and clinical disruption.',
    btnHighlightTarget: 'Highlight Target Tissue in 3D',

    // Clinical panel
    clinicalIntro: 'Seven higher-education clinical correlates powered directly by the procedural morph engine. Activate any case to inspect altered developmental anatomy and hemodynamics in 3D.',
    btnSimulate3D: 'Simulate in 3D',
    btnActiveSim: 'Active in Viewport',
    btnVariantBirth: 'Neonate / Birth',
    btnVariantPuberty: 'Puberty Surge',
    btnVariantED: 'Impaired NO (ED)',
    btnVariantPriapism: 'Ischemic Priapism',
    labelKaryotype: 'Karyotype / Axis',
    labelTiming: 'Critical Window',

    // Dialog
    guideTitle: 'MorphoGen 3D — Academic Guide & Controls',
    closeDialog: 'Close dialog',
    closeBtn: 'Close',
    guideHtml: `
      <p><strong>MorphoGen 3D</strong> is a zero-dependency WebGL2 procedural biomedical atlas designed for university-level embryology, human gross anatomy, urology, and obstetrics &amp; gynecology education.</p>
      <h3>Procedural Synthesis &amp; Tissue Optics</h3>
      <ul>
        <li><strong>Real-time Parametric Meshes:</strong> All external and internal gonadal/erectile surfaces are generated live from unified embryonic topology rather than pre-baked static files.</li>
        <li><strong>Physically-Inspired Tissue Pipeline:</strong> Combines hemoglobin-tinted subsurface scattering (SSS), backlit thin-fold translucency (labia minora &amp; prepuce), procedural dermal micro-grain, anisotropic Dartos scrotal rugae, dual-lobe wet mucosal sheen, vascular arousal blush, and gravity-draped natural left-lower testicular asymmetry.</li>
      </ul>
      <h3>Navigation &amp; Keyboard Shortcuts</h3>
      <ul>
        <li><strong>Orbit:</strong> Left-drag (1-finger touch) or <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> when canvas is focused.</li>
        <li><strong>Pan:</strong> Right-drag or <kbd>Shift</kbd> + drag (2-finger drag).</li>
        <li><strong>Zoom:</strong> Scroll wheel, pinch, or <kbd>+</kbd> / <kbd>-</kbd>.</li>
        <li><strong>Pick Structure:</strong> Click any anatomical region on the 3D specimen to inspect its metadata.</li>
        <li><strong>Shortcuts:</strong> <kbd>C</kbd> Toggle Embryology Clay · <kbd>L</kbd> Toggle 3D Pins · <kbd>P</kbd> Toggle Control Panel · <kbd>H</kbd> Hide/Show All UI · <kbd>R</kbd> Reset Camera.</li>
      </ul>
      <h3>Offline PWA Architecture</h3>
      <p>Cached locally via a Service Worker so laboratories, lecture halls, and clinical rotations can run the full 3D engine offline without network access.</p>
    `
  },

  vi: {
    pageTitle: 'MorphoGen 3D — Bản Đồ Phôi Thai Học & Huyết Động Sinh Dục Ngoài 3D',
    skipToViewport: 'Chuyển nhanh tới khung nhìn giải phẫu 3D',
    appTitle: 'Bản Đồ MorphoGen 3D',
    appSubtitle: 'Phôi Thai Học, Tương Đồng Giải Phẫu & Huyết Động Sinh Dục Ngoài',
    renderModeGroup: 'Chế độ hiển thị',
    modeTissue: 'Mô Thực Tế',
    modeClay: 'Đất Sét Phôi Thai',
    langGroup: 'Chọn ngôn ngữ',
    labelsShort: 'Nhãn 3D',
    toggleLabels: 'Bật/tắt nhãn ghim giải phẫu 3D (L)',
    panelShort: 'Bảng ĐK',
    togglePanel: 'Ẩn hoặc hiện bảng điều khiển bên phải/dưới (P)',
    hideUiShort: 'Ẩn UI',
    hideUiTitle: 'Ẩn toàn bộ giao diện điều khiển để xem 3D toàn màn hình (H)',
    showUiShort: 'Hiện Điều Khiển',
    showUiTitle: 'Khôi phục thanh điều khiển và bảng tra cứu (H hoặc Esc)',
    uiHiddenAnnounce: 'Đã ẩn giao diện điều khiển để mở rộng khung nhìn 3D. Nhấn H hoặc Esc để hiện lại.',
    uiShownAnnounce: 'Đã hiện lại giao diện điều khiển.',
    toggleTheme: 'Chuyển giao diện sáng hoặc tối',
    openGuide: 'Mở hướng dẫn học thuật và phím tắt',
    pwaReady: 'PWA Ngoại Tuyến',
    pwaOffline: 'Chế Độ Ngoại Tuyến',
    canvasAria: 'Khung nhìn giải phẫu 3D WebGL2 tương tác. Kéo chuột để xoay, giữ Shift + kéo để dịch chuyển, cuộn để thu phóng, nhấp vào bất kỳ cấu trúc nào để tra cứu hoặc dùng phím mũi tên để xoay.',
    webglErrorTitle: 'Không khả dụng WebGL2',
    webglErrorBody: 'Bản đồ y sinh 3D thời gian thực này yêu cầu trình duyệt hỗ trợ tăng tốc phần cứng WebGL2.',
    clinicalActiveBadge: 'Đang Mô Phỏng Lâm Sàng',
    exitClinical: 'Về Giải Phẫu Bình Thường',
    hudContinuum: 'Biệt hóa',
    hudStage: 'Giai đoạn',
    hudNO: 'NO–cGMP',
    hudAsym: 'Chênh L–P',
    clayLegendTitle: 'Tương Đồng Mầm Phôi Tuần 7',
    originTubercle: 'Củ sinh dục',
    originFolds: 'Nếp niệu-sinh dục',
    originSwellings: 'Gờ môi-bìu',
    originSinus: 'Xoang niệu-sinh dục',
    originGonads: 'Tuyến sinh dục & Dây chằng',
    originPelvis: 'Khung chậu & Mạch-Thần kinh',
    presetWk7: 'Tuần 7 Bất định',
    presetXX: '46,XX Trưởng thành',
    presetMid: '50% Tương đồng',
    presetXY: '46,XY Trưởng thành',
    quickPresetsGroup: 'Mốc hình thái nhanh',
    cameraViewsGroup: 'Góc nhìn giải phẫu',
    camAnterior: 'Mặt trước',
    camOblique: 'Nghiêng 3/4',
    camInferior: 'Sản khoa',
    camLateral: 'Mặt bên',
    camGonads: 'Tuyến sinh dục',
    camReset: 'Đặt lại',
    inspectorDockAria: 'Bảng điều khiển và tra cứu y sinh',
    atlasModulesAria: 'Phân hệ bản đồ học',
    tabControls: 'Mô Phỏng',
    tabInspector: 'Giải Phẫu',
    tabHomology: 'Tương Đồng',
    tabEndocrine: 'Nội Tiết',
    tabClinical: 'Lâm Sàng',

    // Controls panel
    ctrlMorphTitle: 'Bộ Biến Hình Phôi Thai Thời Gian Thực',
    ctrlSexLabel: 'Phổ Biệt Hóa Liên Tục XX ↔ XY',
    ctrlSexHint: 'Biến đổi liên tục các mầm phôi chung tuần 7: củ sinh dục, khép khóa niệu đạo và hợp nhất gờ môi-bìu.',
    ctrlSexLeft: 'Kiểu hình 46,XX',
    ctrlSexMid: 'Trung gian / Lưỡng tiềm',
    ctrlSexRight: 'Kiểu hình 46,XY',
    ctrlAnimateMorph: 'Chạy Biến Hình XX ↔ XY',
    ctrlStopAnim: 'Dừng Chạy',
    ctrlStageTitle: 'Mốc Phát Triển (Tuần 7 → Trưởng Thành)',
    ctrlStageLabel: 'Giai Đoạn Phát Triển',
    ctrlPlayTimeline: 'Chạy Quá Trình Trưởng Thành',
    ctrlIndifferentNotice: 'Giai đoạn bất định Tuần 7: Cơ quan sinh dục ngoài của 46,XX và 46,XY hoàn toàn giống nhau về hình thái trước khi tín hiệu DHT khởi phát ở Tuần 8.',
    ctrlHemoTitle: 'Sinh Lý Huyết Động Nitric Oxide (NO)',
    ctrlArousalLabel: 'Sung Huyết Mạch NO → cGMP',
    ctrlArousalLeft: 'Cơ bản / Mềm',
    ctrlArousalRight: 'Sung huyết tối đa',
    ctrlPulseWave: 'Chu Kỳ Sung Huyết',
    hemoFlow: 'Lưu lượng động mạch',
    hemoICP: 'Áp lực thể hang',
    hemoNO: 'Chỉ số nNOS / cGMP',
    hemoTone: 'Trạng thái mô / niêm mạc',
    toneBasal: 'Trương lực nền',
    toneTumescent: 'Sung huyết đỏ hồng',
    tonePeak: 'Cương cứng tối đa',
    ctrlDissectTitle: 'Phẫu Tích & Hiển Thị Mô',
    ctrlOpacityLabel: 'Độ Mờ Da Bìu / Lớp Nông',
    ctrlCutawayLabel: 'Cửa Sổ Cắt Lớp Giải Phẫu',
    cutModeLabel: 'Mặt Phẳng Cắt',
    cutModeAnterior: 'Cửa sổ bìu trước',
    cutModeHemi: 'Cắt dọc nửa trái',
    cutModeDeep: 'Thể cương sâu',
    ctrlPhototype: 'Sắc Tố Melanin Da',
    ctrlAsymNote: 'Tỷ lệ rủ trọng lực tự nhiên kèm bất đối xứng sinh lý tinh hoàn trái thấp hơn (~9 mm do thừng tinh trái dài hơn và tĩnh mạch tinh hoàn trái đổ vuông góc vào tĩnh mạch thận trái).',

    // Inspector panel
    searchPlaceholder: 'Tìm trong 27 cấu trúc (Việt / Anh / Latin)...',
    filterAll: 'Tất cả (27)',
    inspectorPrompt: 'Nhấp trực tiếp vào bất kỳ cấu trúc nào trên mô hình 3D hoặc chọn trong danh mục 27 cấu trúc bên dưới.',
    fieldOrigin: 'Nguồn gốc phôi thai',
    fieldHomologue: 'Tương đồng XX ↔ XY',
    fieldHistology: 'Mô học & Cơ sinh học bề mặt',
    fieldNeurovasc: 'Cấp máu & Chi phối thần kinh',
    fieldClinical: 'Liên hệ lâm sàng',
    btnFocus3D: 'Thu phóng & Quan sát 3D',
    btnRevealInternal: 'Mở cửa sổ cắt lớp',
    tagInternal: 'Lớp sâu',
    tagSurface: 'Bề mặt',

    // Homology panel
    homologyIntro: 'Cơ quan sinh dục ngoài ở cả hai giới đều phát sinh từ 5 mầm phôi lưỡng tiềm chung ở Tuần 7. Chọn từng hàng để tô nổi các dẫn xuất tương đồng trên mô hình 3D.',
    homologyCaption: 'Ma Trận Tương Đồng Giải Phẫu 5 Hàng',
    colPrimordium: 'Mầm Phôi Tuần 7',
    colXX: 'Dẫn Xuất 46,XX',
    colXY: 'Dẫn Xuất 46,XY',
    colSignal: 'Tín Hiệu Chính',
    btnClayPreview: 'Xem Đất Sét Phôi Thai',
    btnSweepHomology: 'Quét Biến Hình XX ↔ XY',
    btnClearHighlight: 'Hiện Đầy Đủ Các Mô',

    // Endocrine panel
    endocrineIntro: 'Các chuỗi tín hiệu nội tiết - phân tử điều phối biệt hóa giới tính, tinh hoàn đi xuống hai pha và sung huyết mạch qua Nitric Oxide. Nhấp từng nút để xem cơ chế.',
    cascade1Title: '1. Xác Định Giới Tính & Nam Hóa Qua DHT (Tuần 7–14)',
    cascade2Title: '2. Hai Pha Tinh Hoàn Đi Xuống Bìu (Tuần 8–35)',
    cascade3Title: '3. Chuỗi Huyết Động Sung Huyết Nitric Oxide (NO)',
    endocrineNodeHint: 'Chọn một nút trên sơ đồ để xem cơ chế thụ thể, thời điểm phôi thai và rối loạn bệnh học tương ứng.',
    btnHighlightTarget: 'Tô Nổi Mô Đích Trong 3D',

    // Clinical panel
    clinicalIntro: 'Bảy tình huống lâm sàng bậc đại học y khoa được mô phỏng trực tiếp bởi bộ tổng hợp lưới 3D thời gian thực. Kích hoạt từng ca để khảo sát bất thường hình thái và huyết động.',
    btnSimulate3D: 'Mô Phỏng Trong 3D',
    btnActiveSim: 'Đang Hiển Thị 3D',
    btnVariantBirth: 'Sơ sinh / Lúc đẻ',
    btnVariantPuberty: 'Đột biến dậy thì',
    btnVariantED: 'Suy giảm NO (RLC)',
    btnVariantPriapism: 'Cương đau thiếu máu',
    labelKaryotype: 'Nhiễm sắc thể / Trục',
    labelTiming: 'Cửa sổ phát sinh',

    // Dialog
    guideTitle: 'MorphoGen 3D — Hướng Dẫn Học Thuật & Điều Khiển',
    closeDialog: 'Đóng hộp thoại',
    closeBtn: 'Đóng',
    guideHtml: `
      <p><strong>MorphoGen 3D</strong> là bản đồ giải phẫu y sinh WebGL2 không phụ thuộc thư viện ngoài, thiết kế phục vụ giảng dạy bậc đại học về phôi thai học, giải phẫu người, tiết niệu và sản phụ khoa.</p>
      <h3>Tổng Hợp Lưới Thời Gian Thực &amp; Quang Học Mô</h3>
      <ul>
        <li><strong>Biến hình tham số trực tiếp:</strong> Toàn bộ bề mặt ngoài và cơ quan tuyến sinh dục/thể cương sâu được tổng hợp trực tiếp từ cấu trúc topo phôi chung thay vì tệp tĩnh dựng sẵn.</li>
        <li><strong>Hệ đổ bóng mô thực tế:</strong> Kết hợp tán xạ dưới bề mặt (SSS) ánh hemoglobin, độ bán trong nếp gấp mỏng (môi bé &amp; bao quy đầu), hạt vi cấu trúc biểu bì, nếp nhăn cơ bìu (Dartos rugae), ánh ẩm niêm mạc, ửng đỏ sung huyết mạch và tỷ lệ rủ trọng lực với tinh hoàn trái thấp sinh lý.</li>
      </ul>
      <h3>Thao Tác &amp; Phím Tắt</h3>
      <ul>
        <li><strong>Xoay mô hình:</strong> Kéo chuột trái (hoặc 1 ngón tay) hay nhấn <kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd>.</li>
        <li><strong>Dịch chuyển:</strong> Kéo chuột phải hoặc giữ <kbd>Shift</kbd> + kéo chuột.</li>
        <li><strong>Thu phóng:</strong> Lăn con lăn chuột hoặc phím <kbd>+</kbd> / <kbd>-</kbd>.</li>
        <li><strong>Tra cứu cấu trúc:</strong> Nhấp trực tiếp lên bất kỳ vùng giải phẫu nào trên mô hình 3D.</li>
        <li><strong>Phím tắt:</strong> <kbd>C</kbd> Bật/tắt Đất Sét Phôi Thai · <kbd>L</kbd> Bật/tắt Nhãn 3D · <kbd>P</kbd> Ẩn/hiện Bảng ĐK · <kbd>H</kbd> Ẩn/hiện Toàn Bộ UI · <kbd>R</kbd> Đặt lại góc nhìn.</li>
      </ul>
      <h3>Ứng Dụng Web Ngoại Tuyến (PWA)</h3>
      <p>Tài nguyên được lưu bộ nhớ đệm bằng Service Worker giúp giảng đường, phòng thực tập giải phẫu và lâm sàng chạy trơn tru hoàn toàn ngoại tuyến.</p>
    `
  }
};

export function t(lang, key) {
  return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
}
