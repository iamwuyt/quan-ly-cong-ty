// Khối dữ liệu mẫu có đủ các kiểu phần dữ liệu như dữ liệu thật (giả, không phải dữ liệu công ty).
module.exports = function mau() {
  return {
    main: {
      TASKS: [
        { id: 28, who: "Sơn", title: "Bàn giao xe điện", status: "doing", due: "2026-12-21", cmts: [{ who: "Tuấn Anh", text: "alo" }] },
        { id: 27, who: "Hòa", title: "Đi live xe điện", status: "done", due: "2026-12-18" },
        { id: 25, who: "Nga", title: "Gửi báo giá", status: "new", due: "2026-12-22" },
      ],
      nid: 29,
      NOTIF: {
        hoa: [{ l: { t: 27 }, t: "Tuấn Anh đã duyệt", u: false, w: "Vừa xong", at: 1797393052675 }, { t: "Nhắc việc", u: true, at: 1797393000000 }],
        son: [],
        tuananh: [{ t: "Có việc mới", u: true, at: 1797393052600 }, { t: "Có việc mới", u: true, at: 1797393052600 }],
      },
      NOTES: { iamwuyt: [], tuananh: [{ id: 38, text: "Gửi bản vẽ" }, { id: 36, text: "xi măng" }] },
      nnid: 40,
      POSTS: [], pid: 10,
      LUNCH: { "2026-12-09": { "Sơn": 1 }, "2026-12-10": {} },
      PEOPLE: { "Nga": { key: "nga", dept: "Kinh doanh", phone: "0900000001", active: true }, "Hòa": { key: "hoa", dept: "Kế toán", active: true }, "Sơn": { key: "son", dept: "Kỹ thuật" } },
      ACC: { hoa: { name: "Hòa", role: "ketoan", dept: "Kế toán", kh: { "2026-12-16": [0, 1, 1, 0] } }, iamwuyt: { name: "Quản lý", role: "quanly" }, son: { name: "Sơn", role: "kythuat" } },
      PERM: { admin: { duyet: 1, baogia: 1 }, nhanvien: { duyet: 0, baogia: 0 } },
      EVENTS: [], PLAN: { tuananh: [{ id: 13, d: "2026-12-22", t: "gặp khách" }], hoa: [] }, plid: 14,
      QT: [], qid: 1, NOTICES: [], ntid: 1, DELEG: [], dgid: 1,
      LOG: [
        { t: "09:03 21/12/2026", ok: true, ts: "2026-12-21T02:03:36.121Z", act: "Bình luận", key: "tuananh", who: "Tuấn Anh" },
        { t: "09:00 21/12/2026", ok: true, ts: "2026-12-21T02:00:00.000Z", act: "Đăng nhập", key: "son", who: "Sơn" },
      ],
      PWLOG: [{ k: "quyet", by: "Quản lý", ts: "2026-12-15T09:43:57.939Z", act: "Tạo tài khoản" }],
      DOCP: {}, TOOLP: { hoa: ["baogia", "hopdong"] }, REQS: [], rqid: 1,
      AIRULES: { on: true, cap: 300, mode: { don: "ask" } }, AILOGS: [], AISUM: {}, WREP: [], wrid: 1, NUDGE: {}, AIUSE: {},
      PRIO: { cao: 2, khan: 0, thuong: 7 }, DEPTS: ["Kinh doanh", "Kế toán", "Kỹ thuật", "Truyền thông"],
      SET: { days: [1, 1, 1, 1, 1, 1, 0], hours: "08:00 đến 17:00", company: "Công ty mẫu" },
      DRAFTS: [], tmpN: 1, BASE: { week: { dept: { "Kinh doanh": [0, 0, 0, 0, 0] } }, month: {} }, ONT0: {},
    },
    big: { HAND: [{ id: 2, kh: "Khách B", anh: [] }, { id: 1, kh: "Khách A" }], hdid: 3, FIELD: [], fid: 1 },
  };
};
