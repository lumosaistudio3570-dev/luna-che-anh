// node dong-goi.mjs : gộp mọi thứ thành một tệp dist/index.html, lưu về máy là dùng được không cần mạng.
import { mkdirSync, readFileSync as doc, writeFileSync } from 'node:fs'
const o = f => new URL(f, import.meta.url), chu = f => doc(o(f), 'utf8'), font = f => 'data:font/woff2;base64,' + doc(o('src/chu/' + f)).toString('base64')
const { TEM } = await import('./src/tem.js'), thay = (s, a, b) => { if (!s.includes(a)) throw Error('Thiếu chỗ đặt ' + a); return s.split(a).join(b) }
const js = [chu('src/loi.js').replace(/^export /gm, ''), chu('src/tem.js').replace(/^export /gm, ''), chu('src/giao-dien.js').replace(/^import .*\n/gm, '')].join('\n')
if (js.includes('</script')) throw Error('Mã có thẻ đóng script')
let h = chu('src/trang.html'); const them = process.argv[2] ? chu(process.argv[2]).trim() : ''
h = thay(h, '/*CSS*/', thay(thay(chu('src/kieu.css'), '/*F1*/', font('be-vietnam-pro-latin-800.woff2')), '/*F2*/', font('be-vietnam-pro-vietnamese-800.woff2')).trim())
h = thay(h, '<!--THEM-->', them); for (const k of ['khia', 'luna', 'lumos']) h = thay(h, `/*${k.toUpperCase()}*/`, TEM[k]); h = thay(h, '/*JS*/', `(()=>{'use strict'\n${js}})()`)
mkdirSync(o('dist'), { recursive: true }); writeFileSync(o('dist/index.html'), h); console.log('dist/index.html', Math.round(h.length / 1024), 'KB')
