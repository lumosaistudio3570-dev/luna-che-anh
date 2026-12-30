import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'
import { docAn, chuToaDo, bangMau, luoiO, gonVung, tenMoi } from '../src/loi.js'
const mau = f => new Uint8Array(readFileSync(new URL('./mau/' + f, import.meta.url)))
for (const f of ['don-hang.jpg', 'don-hang.png', 'don-hang.webp']) test('đọc được toạ độ, máy và giờ trong ' + f, () => {
  const a = docAn(mau(f)); assert.ok(a.khoi.includes('EXIF')); assert.ok(Math.abs(a.toaDo[0] - 21.02869) < 1e-4 && Math.abs(a.toaDo[1] - 105.85239) < 1e-4, String(a.toaDo)); assert.equal(a.may, 'LUNA Phone Mau 1'); assert.equal(a.luc, '08:15 ngày 30/12/2026')
})
test('ảnh sạch thì không báo gì', () => assert.deepEqual(docAn(mau('sach.jpg')), { khoi: [] }))
test('tệp hỏng, cụt hay rác không làm sập', () => { const b = mau('don-hang.jpg'); for (let n = 0; n < 700; n += 7) docAn(b.slice(0, n)); for (let i = 0; i < 300; i++) { const c = b.slice(0, 900); c[(i * 37) % 900] ^= 255; docAn(c) } docAn(new Uint8Array(0)); docAn(new Uint8Array(50).fill(255)) })
test('chữ toạ độ ghi đúng hướng', () => assert.equal(chuToaDo([-33.8688, 151.2093]), '33.86880° Nam, 151.20930° Đông'))
test('ô màu không phụ thuộc vị trí chữ', () => {
  const W = 40, v = f => { const a = new Uint8ClampedArray(W * W * 4); for (let i = 0; i < W * W; i++) a.set(f(i % W, Math.floor(i / W)) ? [0, 0, 0, 255] : [255, 255, 255, 255], i * 4); return a }
  assert.deepEqual(bangMau(v(x => x < 20)), bangMau(v(x => x >= 20))); const m = bangMau(v(x => x < 20)); assert.equal(m.length, 4); assert.equal(luoiO(m, 5, 4).length, 20); assert.ok(luoiO(m, 5, 4, () => .999999).every(Boolean))
})
test('vùng che nới ra ngoài và không tràn khung', () => { const r = gonVung({ x: 10.7, y: -5, w: 20.6, h: 900 }, 100, 50); assert.deepEqual([r.x, r.y, r.w, r.h], [10, 0, 22, 50]) })
test('tên tệp mới', () => { assert.equal(tenMoi('Nhà tôi.HEIC.jpg', 'jpg'), 'Nhà tôi.HEIC-da-che.jpg'); assert.equal(tenMoi('', 'png'), 'anh-da-che.png') })
