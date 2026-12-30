// Phần lõi, không đụng tới giao diện: đọc thông tin ẩn trong tệp ảnh và tạo màu che không lật lại được.

const chu = (b, i, n) => String.fromCharCode(...b.subarray(i, i + n))

/** Đọc khối TIFF của EXIF. Tệp hỏng thì trả về những gì đọc được, không ném lỗi. */
function docTiff(b) {
  const ra = {}
  if (b.length < 8) return ra
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), le = chu(b, 0, 2) === 'II'
  if (!le && chu(b, 0, 2) !== 'MM') return ra
  const u16 = i => v.getUint16(i, le), u32 = i => v.getUint32(i, le), CO = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8]
  const ifd = p => {
    const m = new Map()
    if (p < 8 || p + 2 > b.length) return m
    for (let i = 0, n = u16(p); i < n && p + 14 + i * 12 <= b.length; i++) {
      const q = p + 2 + i * 12, kieu = u16(q + 2), dem = u32(q + 4), dai = (CO[kieu] || 0) * dem, cho = dai > 4 ? u32(q + 8) : q + 8
      if (!dai || cho + dai > b.length) continue
      m.set(u16(q), kieu === 2 ? chu(b, cho, Math.min(dai, 200)).replace(/\0[\s\S]*$/, '').trim()
        : kieu === 5 ? Array.from({ length: Math.min(dem, 3) }, (_, k) => u32(cho + k * 8) / (u32(cho + k * 8 + 4) || 1))
          : kieu === 3 ? u16(cho) : kieu === 4 ? u32(cho) : b[cho])
    }
    return m
  }
  const goc = ifd(u32(4)), may = [goc.get(0x10f), goc.get(0x110)].filter(Boolean).join(' ')
  if (may) ra.may = may
  if (goc.get(0x131)) ra.phanMem = goc.get(0x131)
  if (goc.get(0x13b)) ra.tacGia = goc.get(0x13b)
  const phu = goc.has(0x8769) ? ifd(goc.get(0x8769)) : new Map(), luc = phu.get(0x9003) || goc.get(0x132)
  if (luc) ra.luc = luc.replace(/^(\d+):(\d+):(\d+) (\d+:\d+).*$/, '$4 ngày $3/$2/$1')
  const gps = goc.has(0x8825) ? ifd(goc.get(0x8825)) : new Map(), doi = (a, h) => (a[0] + (a[1] || 0) / 60 + (a[2] || 0) / 3600) * (/[SW]/i.test(h || '') ? -1 : 1)
  if (Array.isArray(gps.get(2)) && Array.isArray(gps.get(4))) {
    const viDo = doi(gps.get(2), gps.get(1)), kinhDo = doi(gps.get(4), gps.get(3))
    if (Math.abs(viDo) <= 90 && Math.abs(kinhDo) <= 180 && (viDo || kinhDo)) ra.toaDo = [viDo, kinhDo]
  }
  return ra
}

/** Thông tin ẩn trong tệp ảnh (JPEG, PNG, WebP). `khoi` là tên các khối dữ liệu kèm theo tìm thấy. */
export function docAn(b) {
  const ra = { khoi: [] }, them = (ten, d) => { if (!ra.khoi.includes(ten)) ra.khoi.push(ten); if (d) Object.assign(ra, docTiff(d)) }
  const xmp = d => { them('XMP'); const m = new TextDecoder().decode(d).match(/GPSLatitude/); if (m && !ra.toaDo) ra.coToaDoXmp = true }
  try {
    if (b[0] === 0xff && b[1] === 0xd8) {
      for (let i = 2; i + 4 <= b.length && b[i] === 0xff;) {
        const m = b[i + 1]
        if (m === 0xff) { i++; continue }
        if (m === 0xda || m === 0xd9) break
        const n = b[i + 2] << 8 | b[i + 3], d = b.subarray(i + 4, i + 2 + n)
        if (m === 0xe1 && chu(d, 0, 4) === 'Exif') them('EXIF', d.subarray(6))
        else if (m === 0xe1) xmp(d)
        else if (m === 0xed) them('IPTC')
        else if (m === 0xfe) them('Ghi chú')
        i += 2 + n
      }
    } else if (chu(b, 1, 3) === 'PNG') {
      const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
      for (let i = 8; i + 12 <= b.length;) {
        const n = v.getUint32(i), t = chu(b, i + 4, 4), d = b.subarray(i + 8, i + 8 + n)
        if (t === 'eXIf') them('EXIF', d)
        else if (/^(tEXt|iTXt|zTXt)$/.test(t)) { if (chu(d, 0, 7) === 'XML:com') xmp(d); else them('Ghi chú') }
        if (t === 'IEND') break
        i += 12 + n
      }
    } else if (chu(b, 0, 4) === 'RIFF' && chu(b, 8, 4) === 'WEBP') {
      const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
      for (let i = 12; i + 8 <= b.length;) {
        const n = v.getUint32(i + 4, true), t = chu(b, i, 4), d = b.subarray(i + 8, i + 8 + n)
        if (t === 'EXIF') them('EXIF', chu(d, 0, 4) === 'Exif' ? d.subarray(6) : d)
        if (t === 'XMP ') xmp(d)
        i += 8 + n + (n & 1)
      }
    }
  } catch { ra.hong = true }
  return ra
}

/** Chữ vĩ độ, kinh độ dễ đọc. Năm số lẻ là sai khoảng một mét. */
export const chuToaDo = ([a, b]) => `${Math.abs(a).toFixed(5)}° ${a < 0 ? 'Nam' : 'Bắc'}, ${Math.abs(b).toFixed(5)}° ${b < 0 ? 'Tây' : 'Đông'}`

/**
 * Bảng màu cho kiểu "ô vuông": tối đa `n` màu lấy theo độ sáng của cả vùng, không kèm vị trí.
 * Làm mờ hay chia ô thông thường vẫn giữ sáng tối theo từng chỗ nên có thể dò ngược ra chữ; ở đây vị trí được xáo ngẫu nhiên.
 */
export function bangMau(px, n = 4) {
  const buoc = Math.max(1, Math.floor(px.length / 4 / 4000)) * 4, a = []
  for (let i = 0; i + 3 < px.length; i += buoc) a.push([px[i], px[i + 1], px[i + 2]])
  if (!a.length) return ['rgb(17,17,20)']
  a.sort((p, q) => p[0] + p[1] + p[2] - q[0] - q[1] - q[2])
  return Array.from({ length: n }, (_, k) => {
    const m = a.slice(Math.floor(k * a.length / n), Math.max(Math.floor(k * a.length / n) + 1, Math.floor((k + 1) * a.length / n)))
    return `rgb(${[0, 1, 2].map(c => Math.round(m.reduce((s, p) => s + p[c], 0) / m.length / 16) * 16).map(x => Math.min(255, x)).join(',')})`
  })
}

/** Lưới ô màu ngẫu nhiên. `rnd` để kiểm thử; dùng thật thì lấy số ngẫu nhiên của trình duyệt. */
export const luoiO = (mau, cot, dong, rnd = Math.random) => Array.from({ length: cot * dong }, () => mau[Math.min(mau.length - 1, Math.floor(rnd() * mau.length))])

/** Đưa vùng về trong khung ảnh, toạ độ nguyên và nới ra ngoài để không hở mép. */
export function gonVung(v, W, H) {
  const x0 = Math.max(0, Math.floor(Math.min(v.x, v.x + v.w))), y0 = Math.max(0, Math.floor(Math.min(v.y, v.y + v.h)))
  const x1 = Math.min(W, Math.ceil(Math.max(v.x, v.x + v.w))), y1 = Math.min(H, Math.ceil(Math.max(v.y, v.y + v.h)))
  return { ...v, x: x0, y: y0, w: Math.max(0, x1 - x0), h: Math.max(0, y1 - y0) }
}

export const tenMoi = (ten, duoi) => `${(ten || 'anh').replace(/\.[^.]*$/, '').slice(0, 80)}-da-che.${duoi}`
