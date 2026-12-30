"""Tạo ảnh mẫu cho kiểm thử: đơn hàng giả, số giả, toạ độ Hồ Gươm. python tests/tao_mau.py <thư mục>"""
import sys, os
from PIL import Image, ImageDraw, ImageFont, PngImagePlugin
D = sys.argv[1]; os.makedirs(D, exist_ok=True)
def chu(n):
    for f in ('C:/Windows/Fonts/segoeuib.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default(n)
im = Image.new('RGB', (1600, 1200), '#cfe3d8'); d = ImageDraw.Draw(im)
d.rectangle((200, 160, 1400, 1040), fill='#fffdf6', outline='#222', width=6); d.rectangle((200, 160, 1400, 290), fill='#e2703a')
d.text((250, 180), 'ĐƠN HÀNG CỦA BẠN', font=chu(68), fill='white')
for i, s in enumerate(['Người nhận: Nguyễn Văn Mẫu', 'Điện thoại: 0900 000 000', 'Địa chỉ: Số 1, đường Ví Dụ', 'Món: một xe cá hồi']): d.text((250, 350 + i * 120), s, font=chu(56), fill='#222')
import random; random.seed(4)
for y in range(12):
    for x in range(12):
        if random.random() < .5 or (x < 4 and y < 4): d.rectangle((1060 + x * 24, 700 + y * 24, 1083 + x * 24, 723 + y * 24), fill='#111')
e = Image.Exif(); e[0x10f] = 'LUNA'; e[0x110] = 'Phone Mau 1'; e[0x132] = '2026:12:30 08:15:00'
g = e.get_ifd(0x8825); g[1] = 'N'; g[2] = (21.0, 1.0, 43.3); g[3] = 'E'; g[4] = (105.0, 51.0, 8.6)
im.save(f'{D}/don-hang.jpg', quality=92, exif=e); im.save(f'{D}/don-hang.webp', quality=90, exif=e.tobytes())
t = PngImagePlugin.PngInfo(); t.add_text('Comment', 'ghi chu rieng'); im.save(f'{D}/don-hang.png', exif=e, pnginfo=t)
im.resize((800, 600)).save(f'{D}/sach.jpg', quality=90)
r = Image.new('RGB', (600, 300), '#88aacc'); ImageDraw.Draw(r).rectangle((0, 0, 200, 300), fill='red'); x = Image.Exif(); x[0x112] = 6; r.save(f'{D}/xoay.jpg', quality=92, exif=x)
