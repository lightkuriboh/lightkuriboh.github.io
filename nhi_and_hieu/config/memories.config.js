/**
 * ============================================================================
 *  DANH SÁCH KỶ NIỆM — Hình ảnh, Ngày tháng & Câu chuyện
 * ============================================================================
 *  Thêm kỷ niệm theo BẤT KỲ thứ tự nào — trang web sẽ tự động sắp xếp theo
 *  ngày từ MỚI NHẤT (đầu trang) cuộn dần về XƯA NHẤT (cuối trang) mà không bị
 *  lệch múi giờ.
 *
 *  Các trường hỗ trợ cho mỗi kỷ niệm:
 *    - id        (tùy chọn) Mã định danh duy nhất; tự tạo nếu bỏ trống
 *    - date      (bắt buộc) "YYYY-MM-DD", "YYYY-MM", hoặc "YYYY"
 *    - time      (tùy chọn) "HH:MM" để sắp thứ tự khi có nhiều kỷ niệm trong ngày
 *    - title     (bắt buộc) Tiêu đề kỷ niệm
 *    - location  (tùy chọn) Địa điểm
 *    - mood      (tùy chọn) Khóa màu không khí từ site.config.js -> theme.moods
 *                           ("ember" | "forest" | "ocean" | "amber" | "sakura" | "midnight" | "golden")
 *    - layout    (tùy chọn) "auto" | "cinema-wide" | "editorial-left" | "editorial-right" | "polaroid-spread" | "diptych"
 *    - milestone (tùy chọn) true để gắn huy hiệu Dấu Mốc ánh vàng
 *    - tags      (tùy chọn) Danh sách thẻ để lọc nhanh
 *    - quote     (tùy chọn) Câu trích dẫn hoặc lời nhắn ấn tượng
 *    - story     (bắt buộc) Chuỗi văn bản hoặc mảng các đoạn văn kể lại kỷ niệm
 *    - photos    (bắt buộc) Mảng đường dẫn ảnh HOẶC đối tượng:
 *                           { src: "./path.jpg", caption: "...", alt: "...", focalPoint: "50% 40%" }
 *
 *  Mẹo: Bạn cũng có thể thả thư mục ảnh vào `memories/` rồi chạy:
 *       node scripts/sync-memories.mjs --merge
 *       để tự động cập nhật file này!
 */
window.MEMORIES_DATA = [
  // Thứ tự bên dưới được cố ý xáo nhẹ để minh họa tính năng tự động sắp xếp
  // chuẩn từ Mới nhất (2026-12-18) xuống Xưa nhất (2023-10-12).

  {
    id: "dalat-pine-morning",
    date: "2026-10-24",
    title: "Cà Phê Sớm Giữa Sương Rừng Thông",
    location: "Cao nguyên Đà Lạt",
    mood: "forest",
    layout: "polaroid-spread",
    milestone: false,
    tags: ["du-lich", "mua-thu", "ca-phe"],
    quote: "Cả thung lũng lặng im cho đến khi tách cà phê thứ hai nguội dần.",
    story: [
      "Tụi mình thức dậy trước sáu giờ chỉ để ngắm màn sương bạc trôi chầm chậm qua từng tán thông. Khoác áo len rộng trên ban công gỗ còn đẫm sương, cả hai để buổi sáng trôi thật chậm—không báo thức, không lịch trình, chỉ có hai tách gốm nóng và mùi gỗ thông ẩm.",
      "Gần trưa, cả hai dạo dọc con đường nhỏ rợp cẩm tú cầu và hoa dã quỳ, rồi ghé một quán gỗ tràn nắng để viết vào cuốn sổ nhỏ vài lời hẹn cho năm sắp tới.",
    ],
    photos: [
      {
        src: "./assets/samples/2026-10-dalat-pine-mist.jpg",
        caption: "Ánh nắng sớm xuyên qua thung lũng thông — hai tách cà phê bên lan can gỗ.",
        alt: "Ban công gỗ trên cao nguyên nhìn ra thung lũng rừng thông phủ sương sớm với hai tách cà phê gốm.",
        focalPoint: "50% 45%",
      },
      {
        src: "./assets/samples/2026-10-dalat-coffee-table.jpg",
        caption: "Cuốn sổ bìa vải, hoa khô và bóng nắng nghiêng trên chiếc bàn góc quán.",
        alt: "Bàn gỗ tràn nắng sáng với hai tách latte, cuốn sổ mở, cây bút đồng và bình hoa khô nhỏ.",
        focalPoint: "50% 50%",
      },
      {
        src: "./assets/samples/2026-10-dalat-flower-path.jpg",
        caption: "Lối nhỏ ven đồi đầy hoa mà suýt chút nữa tụi mình đã bỏ lỡ trước lúc về.",
        alt: "Con đường nhỏ uốn lượn ven đồi với hoa cẩm tú cầu và hoa vàng nở rộ dưới bầu trời thu.",
        focalPoint: "50% 55%",
      },
    ],
  },

  {
    id: "winter-lantern-walk",
    date: "2026-12-18",
    title: "Đêm Đèn Lồng Sau Cơn Mưa Tháng Chạp",
    location: "Phố Cổ Bên Sông",
    mood: "ember",
    layout: "cinema-wide",
    milestone: true,
    tags: ["mua-dong", "dao-dem", "dau-moc"],
    quote: "Mỗi viên đá ướt dưới chân đều giữ lại một mảnh trời rực ánh vàng.",
    story: [
      "Cơn mưa phùn tháng Chạp vừa tạnh ngay lúc hoàng hôn buông xuống, biến con phố nhỏ thành tấm gương phản chiếu sắc lụa vàng cam ấm áp. Dòng người thưa dần sau mưa, để lại cả bầu trời đèn lồng gần như chỉ dành riêng cho hai đứa.",
      "Tụi mình cứ thế đi thật chậm chẳng cần vội vã, bật cười vì hơi thở se lạnh và dừng lại dưới hàng đèn sáng nhất—thấy lòng thật biết ơn vì lại cùng nhau khép lại thêm một năm thật bình yên.",
    ],
    photos: [
      {
        src: "./assets/samples/2026-12-winter-lanterns.jpg",
        caption: "Ánh đèn lồng vàng ấm soi bóng xuống mặt đường đá ướt lúc chạng vạng.",
        alt: "Con phố cổ lát đá sau cơn mưa nhẹ, rực rỡ ánh đèn lồng vàng cam phản chiếu lúc hoàng hôn.",
        focalPoint: "50% 50%",
      },
    ],
  },

  {
    id: "coastal-golden-tide",
    date: "2026-06-14",
    title: "Gió Biển & Triều Hoàng Hôn Tím Nhạt",
    location: "Bờ Biển Miền Nam",
    mood: "ocean",
    layout: "diptych",
    milestone: false,
    tags: ["du-lich", "mua-he", "bien"],
    quote: "Một tay xách dép, tay kia giữ lấy hai mươi phút nắng vàng cuối ngày.",
    story: [
      "Cái nắng chiều dịu hẳn thành sắc cam đào và tím oải hương ngay khi con nước rút thành mặt gương phẳng lặng. Hai đứa để dép lại gần triền cát rồi đi chân trần dọc mép sóng cho đến khi dãy đèn dây ngoài cầu gỗ bật sáng từng bóng một.",
      "Đứng ở cuối cầu gỗ nghe tiếng sóng vỗ đều đặn trong gió chiều, cảm giác như cả thế giới ngoài kia bỗng nhấn nút tạm dừng.",
    ],
    photos: [
      {
        src: "./assets/samples/2026-06-coastal-golden-hour.jpg",
        caption: "Ánh nắng hoàng hôn trải dài trên mặt nước lặng dọc bờ biển vắng.",
        alt: "Bờ biển rộng lúc hoàng hôn với mặt sóng phản chiếu bầu trời cam tím và hai bóng người đi dạo phía xa.",
        focalPoint: "50% 55%",
      },
      {
        src: "./assets/samples/2026-06-seaside-dusk.jpg",
        caption: "Dãy đèn dây ấm áp bật sáng trên cây cầu gỗ giữa giờ xanh chạng vạng.",
        alt: "Cây cầu gỗ vắng ven biển lúc chạng vạng với dãy đèn dây vàng ấm phản chiếu trên mặt nước.",
        focalPoint: "50% 45%",
      },
    ],
  },

  {
    id: "rainy-vinyl-dusk",
    date: "2025-11-08",
    title: "Hạt Mưa Kính Cửa & Đĩa Than Ấm",
    location: "Tiệm Nhạc Góc Phố",
    mood: "amber",
    layout: "editorial-right",
    milestone: false,
    tags: ["ngay-binh-yen", "mua-thu", "am-nhac"],
    quote: "Ngoài kia phố nhòe đi trong ánh đèn; trong này mặt B quay lại lần thứ hai.",
    story: [
      "Cơn mưa rào bất chợt tháng Mười Một đưa tụi mình chạy vội lên cầu thang gỗ nhỏ dẫn vào quán đĩa than vỏn vẹn sáu bàn nằm trên tầng gác. Mưa lăn dài ngoài khung kính cao trong lúc chiếc kim đĩa khẽ vang lên bản jazz cũ.",
      "Suốt ba tiếng liền hai đứa gần như quên bẵng điện thoại—chỉ chia nhau tai nghe, nhâm nhi ca cao nóng và ngắm đèn xe ngoài phố tan chảy qua làn mưa.",
    ],
    photos: [
      {
        src: "./assets/samples/2025-11-rainy-cafe-window.jpg",
        caption: "Ánh đèn phố lúc nhập nhoạng nhòe qua ô cửa kính đọng mưa từ góc bàn nhỏ.",
        alt: "Góc quán cà phê đĩa than ánh đèn vàng nhìn qua ô cửa sổ đọng hạt mưa ra phố đêm.",
        focalPoint: "50% 45%",
      },
    ],
  },

  {
    id: "april-blossom-canopy",
    date: "2025-04-02",
    title: "Buổi Chiều Dưới Vòm Hoa Bay",
    location: "Đại Lộ Công Viên",
    mood: "sakura",
    layout: "cinema-wide",
    milestone: false,
    tags: ["mua-xuan", "ngay-binh-yen", "dao-bo"],
    quote: "Mỗi khi có cơn gió ngang qua, cả con đường như rơi một trận tuyết hồng.",
    story: [
      "Tụi mình gặp mùa hoa đúng buổi chiều những cánh mỏng bắt đầu rời cành. Mỗi làn gió nhẹ lại cuốn theo mưa cánh hoa xoay tròn trong vệt nắng xiên, rơi lên vai áo và cả mép ống kính máy ảnh.",
      "Một ngày Chủ nhật giản dị đến lạ—chỉ là cuộc đi dạo chẳng định trước kéo dài hết nửa công viên cho đến khi bóng nắng đổ dài.",
    ],
    photos: [
      {
        src: "./assets/samples/2025-04-spring-blossoms.jpg",
        caption: "Vòm hoa xuân ngập nắng chiều với những cánh hồng khẽ bay trong gió.",
        alt: "Con đường công viên ngập nắng dưới vòm hoa màu hồng nhạt và trắng với cánh hoa rơi trong ánh chiều.",
        focalPoint: "50% 40%",
      },
    ],
  },

  {
    id: "rooftop-starlight-august",
    date: "2024-08-19",
    title: "Nửa Đêm Dưới Trời Sao Tháng Tám",
    location: "Sân Thượng Trên Đồi",
    mood: "midnight",
    layout: "editorial-left",
    milestone: true,
    tags: ["mua-he", "dao-dem", "dau-moc"],
    quote: "Đếm đến ngôi sao băng thứ bảy thì hai đứa quên mất, bèn tự vẽ lấy chòm sao riêng.",
    story: [
      "Một đêm tháng Tám trời quang mây tạnh xa hẳn ánh đèn phố, tụi mình giăng một dây đèn vàng nhỏ dọc sân gỗ, kéo hai chiếc ghế tựa hướng lên trời cao và thức quá nửa đêm đón mưa sao băng.",
      "Đó là đêm tụi mình nhận ra sự im lặng hóa ra lại dễ chịu và tròn đầy đến thế khi được ngồi cạnh đúng người.",
    ],
    photos: [
      {
        src: "./assets/samples/2024-08-rooftop-stargazing.jpg",
        caption: "Dây đèn nhỏ, chiếc đèn lồng thủy tinh và bầu trời đêm tháng Tám đầy sao.",
        alt: "Sân thượng gỗ lúc nửa đêm dưới bầu trời đầy sao xanh thẫm với dây đèn vàng, hai ghế tựa và đèn lồng.",
        focalPoint: "50% 40%",
      },
    ],
  },

  {
    id: "first-autumn-bench",
    date: "2023-10-12",
    title: "Chiếc Ghế Mùa Thu Nơi Câu Chuyện Bắt Đầu",
    location: "Con Đường Hàng Cây Cũ",
    mood: "golden",
    layout: "editorial-right",
    milestone: true,
    tags: ["mua-thu", "dau-moc", "khoi-dau"],
    quote: "Một lời hẹn chào hỏi mười phút mà không ngờ kéo dài tận hoàng hôn.",
    story: [
      "Cuộc gặp ban đầu chỉ định hỏi thăm đôi câu bỗng hóa thành hai tiếng ngồi bên nhau trên chiếc ghế gỗ sờn màu dưới hàng cây đổ đầy lá vàng khắp lối đi.",
      "Lúc ấy chẳng ai trong hai đứa biết rằng con đường tháng Mười yên ả này sẽ trở thành Chương Một của cả một hành trình dài sau này—nhưng nhìn lại, thứ ánh nắng chiều hôm ấy đã dịu dàng như một lời hẹn ước.",
    ],
    photos: [
      {
        src: "./assets/samples/2023-10-first-autumn-bench.jpg",
        caption: "Nắng chiều xuyên qua thảm lá vàng — khung hình số 0 của cuốn lưu trữ.",
        alt: "Con đường công viên mùa thu phủ đầy lá vàng với chiếc ghế gỗ mộc trong vệt nắng chiều ấm áp.",
        focalPoint: "50% 55%",
      },
    ],
  },
];
