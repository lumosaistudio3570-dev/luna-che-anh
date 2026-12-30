import { docAn, chuToaDo, bangMau, luoiO, gonVung, tenMoi } from './loi.js'
import { TEM } from './tem.js'

const $ = i => document.getElementById(i), cv = $('khung'), c = cv.getContext('2d'), KHO = 40e6
const tao = (t, a = {}, ...con) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) k in e ? e[k] = v : e.setAttribute(k, v); e.append(...con); return e }
const tem = {}; const nap = Promise.all(Object.entries(TEM).map(([k, s]) => new Promise(ok => { const i = new Image(); i.onload = () => { tem[k] = i; ok() }; i.onerror = ok; i.src = s })))
let ds = [], dang = null, chon = -1, kieu = 'den', phong = 1, cu = null, chamVao = false   // chamVao: người dùng chạm chọn một ô có sẵn, khi đó đổi kiểu mới áp cho ô ấy

const noi = s => { const n = $('noi'); n.textContent = s; n.classList.add('hien'); clearTimeout(n.h); n.h = setTimeout(() => n.classList.remove('hien'), 3600) }

// ---- Nhận ảnh
async function nhan(tep) {
  let hong = 0; const dau = ds.length
  for (const f of [...tep].slice(0, 30)) {
    try {
      const b = new Uint8Array(await f.arrayBuffer()), an = docAn(b), bm = await createImageBitmap(f), k = Math.min(1, Math.sqrt(KHO / (bm.width * bm.height)))
      const g = document.createElement('canvas'); g.width = Math.round(bm.width * k); g.height = Math.round(bm.height * k); g.getContext('2d').drawImage(bm, 0, 0, g.width, g.height); bm.close()
      ds.push({ ten: f.name || 'anh.png', png: /png|webp|gif/.test(f.type), an, goc: g, vung: [], lich: [], nho: k < 1, id: crypto.randomUUID?.() || String(Math.random()) })
    } catch { hong++ }
  }
  if (hong) noi(`${hong} tệp không mở được. Ảnh HEIC của iPhone cần đổi sang JPG trước.`)
  if (ds.length > dau) mo(dau)
}

function mo(i) {
  if (!ds.length) { dang = null; document.body.classList.remove('co'); return }
  dang = ds[Math.min(Math.max(0, i), ds.length - 1)]; chon = -1; phong = 1; document.body.classList.add('co'); vua(); an(); hang(); ve()
}

// ---- Vẽ
function veVung(q, v) {
  const r = gonVung(v, dang.goc.width, dang.goc.height)
  if (!r.w || !r.h) return
  q.save(); q.beginPath(); q.rect(r.x, r.y, r.w, r.h); q.clip(); q.fillStyle = '#111114'; q.fillRect(r.x, r.y, r.w, r.h)
  if (v.kieu === 'o') { const cw = r.w / v.cot, ch = r.h / v.dong; v.luoi.forEach((m, i) => { q.fillStyle = m; q.fillRect(r.x + i % v.cot * cw - .5, r.y + Math.floor(i / v.cot) * ch - .5, cw + 1, ch + 1) }) }
  else if (v.kieu !== 'den') { q.fillStyle = '#ffd60a'; q.fillRect(r.x, r.y, r.w, r.h); const t = tem[v.kieu]; if (t) { const s = Math.min(r.w / t.width, r.h / t.height) * .94, n = r.w > r.h * 1.8 ? Math.max(1, Math.floor(r.w / (t.width * s * 1.15))) : 1; for (let k = 0; k < n; k++) q.drawImage(t, r.x + r.w * (k + .5) / n - t.width * s / 2, r.y + (r.h - t.height * s) / 2, t.width * s, t.height * s) } }
  q.restore()
}
const datLuoi = v => {
  const r = gonVung(v, dang.goc.width, dang.goc.height); if (v.kieu !== 'o' || !r.w || !r.h) return v
  const canh = Math.max(6, Math.min(r.w, r.h) / 3); v.cot = Math.max(2, Math.min(60, Math.round(r.w / canh))); v.dong = Math.max(2, Math.min(60, Math.round(r.h / canh)))
  v.luoi = luoiO(bangMau(dang.goc.getContext('2d').getImageData(r.x, r.y, r.w, r.h).data), v.cot, v.dong, () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32); return v
}
function ghep() { const g = document.createElement('canvas'); g.width = dang.goc.width; g.height = dang.goc.height; const q = g.getContext('2d'); if (!dang.png) { q.fillStyle = '#fff'; q.fillRect(0, 0, g.width, g.height) } q.drawImage(dang.goc, 0, 0); for (const v of dang.vung) veVung(q, v); return g }
function vua() {
  const h = $('ban'), W = dang.goc.width, H = dang.goc.height, k = Math.min((h.clientWidth - 2) / W, (h.clientHeight - 2) / H, 1.5) * phong
  cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; const d = Math.min(1, Math.max(.2, k * Math.min(2, devicePixelRatio || 1))); cv.width = Math.round(W * d); cv.height = Math.round(H * d); $('phan').textContent = Math.round(phong * 100) + '%'
}
const tl = () => cv.width / dang.goc.width, px = () => dang.goc.width / cv.getBoundingClientRect().width
function ve() {
  if (!dang) return
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(tl(), 0, 0, tl(), 0, 0); c.drawImage(dang.goc, 0, 0)
  dang.vung.forEach(v => veVung(c, v)); const v = dang.vung[chon], p = px()
  if (v) { c.strokeStyle = '#fff'; c.lineWidth = 5 * p; c.strokeRect(v.x, v.y, v.w, v.h); c.strokeStyle = '#1877f2'; c.lineWidth = 2.5 * p; c.strokeRect(v.x, v.y, v.w, v.h); c.beginPath(); c.arc(v.x + v.w, v.y + v.h, 9 * p, 0, 7); c.fillStyle = '#1877f2'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2.5 * p; c.stroke() }
  $('hoan').disabled = !dang.lich.length; $('xoa').disabled = chon < 0; $('dem').textContent = dang.vung.length ? `Đã che ${dang.vung.length} chỗ` : 'Kéo trên ảnh để che'
}
const ghiLich = () => { dang.lich.push(JSON.stringify(dang.vung)); if (dang.lich.length > 60) dang.lich.shift() }

// ---- Chạm và kéo
const cho = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * px(), (e.clientY - r.top) * px()] }
let keo = null; const ngon = new Set()
cv.addEventListener('pointerdown', e => {
  ngon.add(e.pointerId); if (ngon.size > 1) { if (keo?.moi) dang.vung.pop(); keo = null; ve(); return }
  if (e.button || kieu === 'tay') return
  e.preventDefault(); cv.setPointerCapture(e.pointerId); const [x, y] = cho(e), p = px(), v = dang.vung[chon]
  if (v && Math.hypot(x - v.x - v.w, y - v.y - v.h) < (e.pointerType === 'mouse' ? 10 : 20) * p) { ghiLich(); keo = { v, co: 1 }; return }
  const i = dang.vung.findLastIndex(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)
  if (i >= 0) { chon = i; chamVao = true; ghiLich(); keo = { v: dang.vung[i], dx: x - dang.vung[i].x, dy: y - dang.vung[i].y, dung: 1 }; ve(); return }
  ghiLich(); dang.vung.push({ x, y, w: 0, h: 0, kieu }); chon = dang.vung.length - 1; chamVao = false; keo = { v: dang.vung[chon], moi: 1, x, y }
})
cv.addEventListener('pointermove', e => {
  if (!keo || ngon.size > 1) return
  const [x, y] = cho(e), v = keo.v, W = dang.goc.width, H = dang.goc.height, X = Math.min(W, Math.max(0, x)), Y = Math.min(H, Math.max(0, y))
  if (keo.moi) Object.assign(v, { x: Math.min(keo.x, X), y: Math.min(keo.y, Y), w: Math.abs(X - keo.x), h: Math.abs(Y - keo.y) })
  else if (keo.co) Object.assign(v, { w: Math.max(4, X - v.x), h: Math.max(4, Y - v.y) })
  else { keo.dung = 0; Object.assign(v, { x: Math.min(W - v.w, Math.max(0, x - keo.dx)), y: Math.min(H - v.h, Math.max(0, y - keo.dy)) }) }
  if (v.kieu === 'o') { delete v.luoi; v.luoi = ['#5b6470']; v.cot = v.dong = 1 } ve()
})
const tha = e => {
  ngon.delete(e.pointerId); if (!keo) return
  const v = keo.v, nho = 6 * px(); if (keo.moi && (v.w < nho || v.h < nho)) { dang.vung.pop(); dang.lich.pop(); chon = -1 } else { if (keo.dung) dang.lich.pop(); datLuoi(v) } keo = null; ve()
}
cv.addEventListener('pointerup', tha); cv.addEventListener('pointercancel', tha)

const hoan = () => { if (!dang?.lich.length) return; dang.vung = JSON.parse(dang.lich.pop()); chon = -1; ve() }, xoa = () => { if (chon < 0) return; ghiLich(); dang.vung.splice(chon, 1); chon = -1; ve() }
$('hoan').onclick = hoan; $('xoa').onclick = xoa
for (const b of document.querySelectorAll('[data-kieu]')) b.onclick = () => {
  kieu = b.dataset.kieu; for (const o of document.querySelectorAll('[data-kieu]')) o.setAttribute('aria-pressed', o === b); $('ban').classList.toggle('tay', kieu === 'tay')
  const v = dang?.vung[chon]; if (v && chamVao && kieu !== 'tay' && v.kieu !== kieu) { ghiLich(); v.kieu = kieu; datLuoi(v); ve() }
}
let lan = null; const ban = $('ban')
ban.addEventListener('pointerdown', e => { if (kieu === 'tay' && e.pointerType === 'mouse') { lan = [e.clientX + ban.scrollLeft, e.clientY + ban.scrollTop]; ban.setPointerCapture(e.pointerId) } })
ban.addEventListener('pointermove', e => { if (lan) { ban.scrollLeft = lan[0] - e.clientX; ban.scrollTop = lan[1] - e.clientY } })
ban.addEventListener('pointerup', () => { lan = null }); ban.addEventListener('pointercancel', () => { lan = null })
const zoom = k => { if (!dang) return; const h = $('ban'), x = (h.scrollLeft + h.clientWidth / 2) / h.scrollWidth, y = (h.scrollTop + h.clientHeight / 2) / h.scrollHeight; phong = Math.min(6, Math.max(1, phong * k)); vua(); ve(); h.scrollLeft = x * h.scrollWidth - h.clientWidth / 2; h.scrollTop = y * h.scrollHeight - h.clientHeight / 2; if (phong > 1) noi('Bấm "Kéo ảnh" để di chuyển khi đang phóng to.') }
$('to').onclick = () => zoom(1.6); $('be').onclick = () => zoom(1 / 1.6)
addEventListener('keydown', e => {
  if (!dang) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); hoan() } else if (e.key === 'Delete' || e.key === 'Backspace') { if (chon >= 0) { e.preventDefault(); xoa() } } else if (e.key === 'Escape') { chon = -1; ve() }
  const v = dang.vung[chon], d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
  if (v && d && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); ghiLich(); const s = (e.shiftKey ? 10 : 2) * px(); v.x = Math.min(dang.goc.width - v.w, Math.max(0, v.x + d[0] * s)); v.y = Math.min(dang.goc.height - v.h, Math.max(0, v.y + d[1] * s)); datLuoi(v); ve() }
})

// ---- Thông tin ẩn
function an() {
  const a = dang.an, o = $('an'), dong = []; o.replaceChildren()
  if (a.toaDo) dong.push(['Nơi chụp', chuToaDo(a.toaDo)]); else if (a.coToaDoXmp) dong.push(['Nơi chụp', 'có ghi toạ độ trong tệp'])
  if (a.luc) dong.push(['Lúc chụp', a.luc]); if (a.may) dong.push(['Máy', a.may]); if (a.phanMem) dong.push(['Phần mềm', a.phanMem]); if (a.tacGia) dong.push(['Tên người', a.tacGia])
  const nang = !!(a.toaDo || a.coToaDoXmp); o.className = nang ? 'nang' : a.khoi.length ? 'nhe' : 'sach'
  o.append(tao('h2', { textContent: nang ? 'Ảnh này chỉ đúng chỗ bạn chụp!' : a.khoi.length ? 'Ảnh có thông tin ẩn' : 'Không thấy thông tin ẩn' }))
  if (dong.length) o.append(tao('dl', {}, ...dong.flatMap(([k, v]) => [tao('dt', { textContent: k }), tao('dd', { textContent: v })])))
  o.append(tao('p', { textContent: a.khoi.length ? 'Tệp bạn lưu ra sẽ không còn những thứ này.' : 'Vẫn nên nhìn kỹ những gì hiện trên ảnh.' })); if (dang.nho) o.append(tao('p', { textContent: 'Ảnh quá lớn nên được thu nhỏ bớt để máy chạy được.' }))
}
function hang() {
  const h = $('hang'); h.replaceChildren(); h.hidden = ds.length < 2
  ds.forEach((d, i) => { const n = document.createElement('canvas'), k = 96 / Math.max(d.goc.width, d.goc.height); n.width = d.goc.width * k; n.height = d.goc.height * k; n.getContext('2d').drawImage(d.goc, 0, 0, n.width, n.height); h.append(tao('button', { type: 'button', 'aria-label': 'Mở ảnh ' + (i + 1), 'aria-pressed': d === dang, onclick: () => mo(i) }, n)) })
}

// ---- Lưu
async function xuat() {
  const g = ghep(), png = dang.png, b = await new Promise(ok => g.toBlob(ok, png ? 'image/png' : 'image/jpeg', .93)); if (!b) throw Error('Trình duyệt không tạo được tệp ảnh.')
  const con = docAn(new Uint8Array(await b.arrayBuffer())); if (con.khoi.some(k => k !== 'Ghi chú')) throw Error('Tệp ra vẫn còn thông tin ẩn, nên chưa lưu.')
  return new File([b], tenMoi(dang.ten, png ? 'png' : 'jpg'), { type: b.type })
}
const lam = f => async () => { if (!dang) return; try { await f() } catch (e) { if (e.name !== 'AbortError') noi(e.message || 'Chưa làm được, thử lại nhé.') } }
$('luu').onclick = lam(async () => { const f = await xuat(), u = URL.createObjectURL(f), a = tao('a', { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); dang.xong = JSON.stringify(dang.vung); noi(dang.vung.length ? `Đã lưu ${f.name}. Thông tin ẩn đã gỡ.` : `Đã lưu ${f.name}. Bạn chưa che chỗ nào, chỉ gỡ thông tin ẩn.`) })
$('chep').onclick = lam(async () => { const f = await xuat(), g = f.type === 'image/png' ? f : await new Promise(ok => ghep().toBlob(ok, 'image/png')); await navigator.clipboard.write([new ClipboardItem({ 'image/png': g })]); noi('Đã chép. Dán thẳng vào bài đăng hay tin nhắn.') })
if (!navigator.clipboard?.write || !window.ClipboardItem) $('chep').hidden = true
const thu = new File([''], 'a.png', { type: 'image/png' }); if (navigator.canShare?.({ files: [thu] }) && matchMedia('(pointer:coarse)').matches) { $('gui').hidden = false; $('gui').onclick = lam(async () => navigator.share({ files: [await xuat()] })) }
$('bo').onclick = () => { if (!dang) return; if (dang.vung.length && !confirm('Bỏ ảnh này? Phần đã che chưa lưu sẽ mất.')) return; const i = ds.indexOf(dang); ds.splice(i, 1); mo(i) }

// ---- Vào ảnh
for (const i of ['chon', 'chon2']) $(i).onclick = () => $('tep').click()
$('tep').onchange = e => { nhan(e.target.files); e.target.value = '' }
addEventListener('dragover', e => { e.preventDefault(); document.body.classList.add('tha') }); addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('tha') })
addEventListener('drop', e => { e.preventDefault(); document.body.classList.remove('tha'); nhan([...e.dataTransfer.files].filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|heic)$/i.test(f.name))) })
addEventListener('paste', e => { const f = [...(e.clipboardData?.files || [])]; if (f.length) { e.preventDefault(); nhan(f) } })
addEventListener('resize', () => { if (!dang) return; clearTimeout(cu); cu = setTimeout(() => { vua(); ve() }, 120) })
addEventListener('beforeunload', e => { if (ds.some(d => d.vung.length && d.xong !== JSON.stringify(d.vung))) e.preventDefault() })
nap.then(ve)
