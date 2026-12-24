/**
 * ============================================================
 *  CẤU HÌNH NỘI DUNG THIỆP GIÁNG SINH — DÀNH RIÊNG CHO LAN PHƯƠNG
 * ============================================================
 *  Bạn chỉ cần sửa nội dung trong file này. Không cần đụng vào
 *  index.html, style.css, app.js hay gallery.html.
 *
 *  Mẹo bảo mật khi đưa lên GitHub Pages (public repo):
 *  - Nếu không muốn để mật khẩu dạng chữ thường trong file này,
 *    bạn có thể điền `passwordHash` (mã SHA-256 của mật khẩu) và
 *    xóa/để trống `password`.
 *  - Tạo SHA-256 nhanh bằng DevTools Console trên trình duyệt:
 *      crypto.subtle.digest('SHA-256', new TextEncoder().encode('mat_khau'))
 *        .then(b => console.log([...new Uint8Array(b)].map(x => x.toString(16).padStart(2,'0')).join('')))
 */

window.CARD_CONFIG = {
  // ── 0. Tài khoản đăng nhập riêng ──────────────────────────
  auth: {
    enabled: true,
    username: "meocon",          // Không phân biệt hoa/thường
    password: "18122026",        // Mật khẩu mặc định = ngày bắt đầu nói chuyện 18/12/2026
    passwordHash: "",            // (Tùy chọn) Điền mã SHA-256 hex để ẩn mật khẩu thuần
    storageKey: "mc_lp_unlocked_v1",
    rememberSession: true,       // true: giữ đăng nhập khi tải lại / sang trang 3D (sessionStorage)
    title: "Merry christmas",
    subtitle: "Đôi lời anh muốn gửi cho em. Cô mèo nhỏ đáng yêu.",
    hint: "Ngày chúng mình bắt đầu 18/12/2026.",
    buttonText: "Mở khóa thiệp",
    errorText: "Tài khoản hoặc mật khẩu chưa đúng rồi, bé thử lại nhé."
  },

  // ── 1. Thông tin chung & Mốc cá nhân hóa ──────────────────
  meta: {
    pageTitle: "Giáng sinh vui vẻ — Gửi Lan Phương",
    senderNickname: "chú Ong",
    senderName: "Thế Oanh",
    recipientNickname: "Mèo con",
    recipientName: "Lan Phương",
    fromCity: "TP. Hải Phòng",
    toCity: "TP. Hồ Chí Minh",
    startDate: "2026-12-18",     // Định dạng YYYY-MM-DD (ngày bắt đầu nói chuyện)
    year: "2026",
    favoriteDrink: "trà sữa ít đường", // Thay bằng món đồ uống Lan Phương thích
    songTitle: "một playlist đêm đông thật êm" // Thay bằng tên bài hát/album gắn với hai bạn
  },

  // ── 2. Phong bì mở đầu (sau khi đăng nhập) ────────────────
  envelope: {
    eyebrow: "Noel 2026 · Chỉ có 1 bản",
    heading: "Gửi Lan Phương",
    subtext: "Từ TP. Hải Phòng đến TP. Hồ Chí Minh",
    cta: "Chạm để mở thiệp"
  },

  // ── 3. Lớp cá nhân hóa ngay đầu thiệp ─────────────────────
  header: {
    eyebrow: "Bản đặc biệt · Giáng sinh 2026",
    title: "Chúc Phương giáng sinh vui vẻ",
    dedication:
      "Bản này anh làm tặng riêng cho cho cô mèo nhỏ của anh, Lan Phương. mùa Giáng sinh ở TP. Hồ Chí Minh.",
    distanceNote: "Khác địa lý, cùng một mùa đông",
    milestoneLabel: "Chuyện trò từ",
    milestoneDisplay: "18/12/2026",
    clockLabel: "Giờ hiện tại · VN"
  },

  // ── 4. Ghi chú bí mật (chỉ mở khi bấm) ────────────────────
  secretNote: {
    buttonLabel: "Ghi chú bí mật chỉ hai đứa biết",
    badge: "Mật thư nhỏ",
    title: "Dành riêng cho Mèo con",
    // Bạn hãy sửa câu kỷ niệm thật của hai người ở đây
    content:
      "Anh vẫn nhớ những ngày đầu mình kể cho nhau nghe đủ chuyện. Hôm ấy, cả hai đều có những nỗi buồn riêng, vậy mà vẫn tìm thấy ở nhau một sự đồng cảm rất lạ — như thể đã quen nhau từ lâu. Cảm ơn em vì đã bắt đầu câu chuyện ấy cùng anh.",
    footnote: "Chạm ra ngoài hoặc bấm Đóng để cất lại."
  },

  // ── 5. Lời chúc chính (mỗi phần tử là một đoạn văn) ───────
  mainLetter: {
    salutation: "Gửi tới Phương,",
    paragraphs: [
      "Giáng sinh này, anh chỉ muốn chúc em có một buổi tối thật bình yên, được làm những điều em thích và thấy lòng mình ấm áp.",
      "Anh vẫn nhớ ngày đầu mình bắt chuyện. Hôm ấy, cả hai đều mang trong lòng những nỗi buồn riêng, nhưng lại có thể lắng nghe và chia sẻ với nhau thật tự nhiên. Cuộc trò chuyện hôm đó khiến anh thấy như vừa gặp được một người bạn tri kỉ.",
      "Từ TP. Hải Phòng đến TP. Hồ Chí Minh xa thật đấy, nhưng mỗi lần được nghe em kể chuyện, khoảng cách ấy dường như nhỏ lại. Có khi chỉ vài dòng tin nhắn thôi mà đủ làm một ngày của anh vui hơn.",
      "Mình mới bắt đầu câu chuyện của hai đứa, nên anh chẳng muốn hứa điều gì quá lớn lao. Anh chỉ mong mình cứ chân thành, thoải mái với nhau, và sẽ còn có thêm nhiều chuyện để kể.",
      "Chúc em năm mới thật nhiều sức khỏe, gặp những điều tử tế và luôn có thời gian dành cho những điều khiến em vui. Còn khi nào em cần người lắng nghe, anh vẫn ở đây nhé."
    ]
  },

  // ── 6. Dòng thời gian nhỏ (từ 18/12/2026) ──────────────────
  timelineSection: {
    title: "Chặng nhỏ mùa đông",
    subtitle: "Vài dấu mốc ngắn nhưng đáng nhớ"
  },
  timeline: [
    {
      date: "18/12/2026",
      title: "Ngày đầu bắt chuyện",
      detail: "Ngày đầu mình nói chuyện với nhau — một ngày rất đặc biệt với anh. Cả hai đều có những nỗi buồn riêng, nhưng vẫn tìm thấy ở nhau sự đồng cảm và sẻ chia, như những người bạn tri kỉ."
    },
    {
      date: "Những buổi tối sau đó",
      title: "Hỏi thăm cuối ngày",
      detail: "Những lời hỏi han giản dị cuối ngày dần thành điều anh mong chờ — được biết hôm nay của em thế nào."
    },
    {
      date: "24/12/2026",
      title: "Giáng sinh đầu tiên",
      detail: "Giáng sinh đầu tiên kể từ ngày mình quen nhau. Anh làm tấm thiệp này để gửi em chút ấm áp, dù hai đứa đang ở xa."
    },
    {
      date: "Chặng sắp tới",
      title: "Một buổi hẹn không vội",
      detail: "Anh mong sẽ có ngày được ngồi cạnh em, cùng uống món em thích và kể nhau nghe chuyện chẳng cần vội."
    }
  ],

  // ── 7. Những điều nhỏ chú Ong nhớ về Mèo con ──────────────
  littleThingsSection: {
    title: "Những điều nhỏ chú Ong nhớ",
    subtitle: "Những điều giản dị về em mà anh vẫn nhớ"
  },
  littleThings: [
    {
      icon: "☾",
      title: "Cách Mèo con lắng nghe",
      detail: "Anh quý cách em lắng nghe và hồi đáp thật chân thành, kể cả khi câu chuyện của anh hơi dài dòng."
    },
    {
      icon: "☕",
      title: "Khoảnh khắc thư giãn",
      detail: "Sau một ngày dài, nhớ tự thưởng cho mình một ly trà sữa em thích nhé. Em cũng xứng đáng được chiều chuộng mà."
    },
    {
      icon: "✿",
      title: "Nét riêng dịu dàng",
      detail: "Em cứ là Lan Phương thôi — tự nhiên, đáng yêu theo cách rất riêng của em."
    },
    {
      icon: "✉",
      title: "Những tin nhắn đúng lúc",
      detail: "Đôi khi chỉ vài dòng tin nhắn mỗi ngày của em khiến một ngày dài của anh bỗng nhẹ nhàng hơn."
    }
  ],

  // ── 8. Gợi ý một buổi tối Noel dịu dàng ───────────────────
  eveningRitualSection: {
    title: "Gợi ý một buổi tối dịu dàng",
    subtitle: "Nếu chưa biết làm gì tối nay, anh gợi ý em vài điều nho nhỏ nhé"
  },
  eveningRituals: [
    "Gọi một ly trà sữa ít đường, tìm góc ngồi thật thoải mái rồi thong thả tận hưởng nhé.",
    "Mở một playlist em thích, đeo tai nghe và cho mình nghỉ ngơi khỏi những lo toan một lúc.",
    "Gửi anh ánh đèn hay bầu trời tối nay nhé — coi như hai đứa cùng giữ một kỷ niệm Noel.",
    "Nếu thấy mệt thì ngủ sớm nhé. Ngày mai mình lại có thêm một ngày mới."
  ],

  // ── 9. Chùm lời chúc theo sắc thái (thẻ bấm mở) ──────────
  moodWishesSection: {
    title: "6 điều nhỏ muốn gửi thêm",
    subtitle: "Anh còn vài lời muốn chúc em — chạm vào từng thẻ nhé"
  },
  moodWishes: [
    {
      id: "peace",
      label: "Bình yên",
      icon: "✦",
      message:
      "Mong những ngày nhiều mệt mỏi của em sẽ khép lại thật êm, bằng một giấc ngủ ngon và lòng nhẹ nhõm."
    },
    {
      id: "courage",
      label: "Can đảm",
      icon: "✧",
      message:
      "Mong em luôn tin vào chính mình và giữ được nét riêng đáng quý ấy, dù mọi thứ xung quanh có đổi thay."
    },
    {
      id: "reunion",
      label: "Gặp lại",
      icon: "❄",
      message:
      "Mong ngày hai đứa gặp nhau sẽ đến sớm — để anh được ngồi cạnh em, chuyện trò mà chẳng phải nhìn đồng hồ."
    },
    {
      id: "health",
      label: "Sức khỏe",
      icon: "♡",
      message:
      "Mong em luôn khỏe mạnh, ăn ngon, ngủ ngon và nhớ chăm sóc bản thân thật tốt nhé."
    },
    {
      id: "gentleness",
      label: "Dịu dàng",
      icon: "☾",
      message:
      "Nếu có lúc mọi chuyện không như ý, mong em sẽ dịu dàng với chính mình — em không cần phải hoàn hảo đâu."
    },
    {
      id: "newyear",
      label: "Năm mới",
      icon: "✶",
      message:
      "Mong năm 2027 mang đến cho em nhiều chuyến đi vui, những người thương quý và thật nhiều dịp để mỉm cười."
    }
  ],

  // ── 10. Lối vào Phòng ảnh 3D kỷ niệm (chỉ tải khi click) ──
  galleryEntry: {
    eyebrow: "Không gian riêng · 3D",
    title: "Phòng ảnh kỷ niệm 3D",
    description:
      "Một góc nhỏ để cất những tấm hình và khoảnh khắc đáng nhớ của hai đứa. Khi có ảnh đẹp, mình cùng thêm vào đây nhé.",
    buttonLabel: "Mở phòng ảnh 3D →",
    navLabel: "Ảnh 3D",
    href: "./gallery.html"
  },

  // ── 11. Dữ liệu cho trang Phòng ảnh 3D (gallery.html) ─────
  gallery3d: {
    pageTitle: "Phòng ảnh kỷ niệm 3D — Mèo con & chú Ong",
    backLabel: "← Quay lại thiệp",
    eyebrow: "Kỷ niệm mùa đông · 3D Gallery",
    title: "Góc ảnh xoay 3D",
    subtitle: "Kéo ngang để xem từng tấm · Chạm vào ảnh để xem lớn",
    // Bạn có thể điền link ảnh thật vào trường `url` (ví dụ "https://..." hoặc "./images/anh1.jpg").
    // Nếu `url` để trống "", web sẽ hiện tấm postcard nghệ thuật Giáng sinh thay thế.
    memories: [
      {
        id: "mem-1",
        url: "./images/anh1.jpg",
        title: "Ngày đầu bắt chuyện",
        date: "18/12/2026",
        place: "TP. Hải Phòng ↔ TP. Hồ Chí Minh",
        caption: "Ngày đầu mình bắt chuyện. Không ngờ một cuộc trò chuyện giản dị lại khiến anh nhớ mãi."
      },
      {
        id: "mem-2",
        url: "./images/anh2.jpg",
        title: "Ánh đèn Noel ở xa",
        date: "24/12/2026",
        place: "",
        caption: "Ngoài này gió lạnh rồi. Anh gửi chút ấm áp từ Hải Phòng vào cho bé đây."
      },
      {
        id: "mem-3",
        url: "./images/anh3.jpg",
        title: "Bầu trời phía em",
        date: "24/12/2026",
        place: "TP. Hồ Chí Minh",
        caption: "Anh muốn được thấy đêm Giáng sinh ở chỗ em — biết đâu em gửi anh một tấm ảnh nhé?"
      },
      {
        id: "mem-4",
        url: "./images/anh4.jpg",
        title: "Một chút tinh nghịch của em",
        date: "Tháng 12/2026",
        place: "",
        caption: "Anh thích những lúc em bất chợt trêu anh giữa câu chuyện, tự nhiên mọi thứ cũng vui hơn hẳn."
      },
      {
        id: "mem-5",
        url: "./images/anh5.jpg",
        title: "Mong em luôn rạng rỡ",
        date: "Mùa đông 2026",
        place: "Gửi em từ Hải Phòng",
        caption: "Anh mong những ngày phía trước của em sẽ luôn có thật nhiều niềm vui. Dù đôi lúc mệt mỏi, em vẫn sẽ tìm thấy lý do để mỉm cười và luôn rạng rỡ theo cách rất riêng của mình — vì nụ cười ấy khiến mọi thứ quanh anh cũng ấm áp hơn."
      }
    ]
  },

  // ── 12. Phiếu hẹn mùa đông (chọn 1, lưu localStorage) ─────
  voucherSection: {
    title: "Phiếu hẹn mùa đông",
    subtitle: "Chọn 1 điều bạn thích nhất — trình duyệt sẽ giữ lại cho bạn.",
    storageKey: "mc_lp_winter_voucher_v1",
    savedPrefix: "Đã giữ chỗ hẹn:",
    copyButton: "Sao chép phiếu đã chọn",
    copiedText: "Đã sao chép — gửi cho chú Ong của bé nhé!"
  },
  vouchers: [
    {
      id: "drink",
      title: "Một ly trà sữa ít đường", // Sửa theo món đồ uống Lan Phương thích
      detail: "Do mình mời khi hai đứa gặp nhau."
    },
    {
      id: "playlist",
      title: "Nghe chung một playlist",
      detail: "Cùng nghe một playlist đêm đông thật êm và nhắn vài dòng cảm nhận."
    },
    {
      id: "sky",
      title: "Hai tấm ảnh bầu trời",
      detail: "Mỗi người chụp bầu trời/đèn Giáng sinh ở chỗ mình để gửi đối chiếu."
    }
  ],

  // ── 13. Chữ ký cuối thiệp ─────────────────────────────────
  signature: {
    closing: "Gửi em từ Hải Phòng, với thật nhiều thương nhớ,",
    name: "Thế Oanh",
    tag: "Chú Ong · Mùa đông 2026"
  },

  // ── 14. Âm thanh hộp nhạc nhẹ nhàng (tắt mặc định) ────────
  music: {
    enabled: true,
    // Nếu bạn có file mp3 nhẹ, điền đường dẫn (vd: "./audio/noel.mp3").
    // Nếu để trống "", web sẽ dùng hộp nhạc Web Audio API nhẹ (0 KB tải thêm).
    audioUrl: "./audio/noel.mp3",
    labelOff: "Bật nhạc",
    labelOn: "Đang phát"
  }
};
