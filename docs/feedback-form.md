# ฟอร์มความเห็นลูกค้า (feedback.html → Google Sheet)

หน้า `https://www.baanpermsook.com/feedback.html` ให้แขกให้คะแนน 1–5 ดาว
(ภาพรวม + ความสะอาด อาหารเช้า พนักงาน) เขียนความเห็น และใส่เบอร์ห้องได้
(7 ธ.ค. 2569 ตัด ห้องพัก/ที่จอดรถ/ความคุ้มค่า/วันที่เข้าพัก ออกให้ฟอร์มสั้นลง — สคริปต์เดิมยังใช้ได้ คอลัมน์พวกนั้นในชีตจะว่าง)
คำตอบลง Google Sheet ผ่าน Apps Script ถ้าคะแนนภาพรวม 1–3 ดาว จะมีอีเมลแจ้งเจ้าของชีต

หน้านี้เป็น `noindex` และไม่อยู่ใน `sitemap.xml` คนเข้าได้ทาง QR เท่านั้น

## ติดตั้งครั้งแรก (~5 นาที ต้องทำด้วยบัญชี Google ของเจ้าของ)

1. สร้าง Google Sheet ใหม่ ตั้งชื่อ **"ความเห็นลูกค้า"**
2. เมนู **ส่วนขยาย (Extensions) → Apps Script**
3. ลบโค้ดที่มีอยู่ แล้ววางโค้ดทั้งหมดจาก `docs/feedback-apps-script.gs` → กด 💾 บันทึก
4. เลือกฟังก์ชัน **`setup`** ในช่องด้านบน → กด **▶ Run** → อนุญาตสิทธิ์ (ขั้นนี้สำคัญ —
   ถ้าข้าม ฟอร์มจะส่งไม่ได้ และขึ้น error เรื่องสิทธิ์ `SpreadsheetApp`)
5. กด **ทำให้ใช้งานได้ (Deploy) → การทำให้ใช้งานได้รายการใหม่ (New deployment)**
   - ประเภท (⚙️): **เว็บแอป (Web app)**
   - ดำเนินการในฐานะ (Execute as): **ฉัน (Me)**
   - ผู้ที่มีสิทธิ์เข้าถึง (Who has access): **ทุกคน (Anyone)**
6. กด Deploy → Google จะขอสิทธิ์ ("Authorize access") → เลือกบัญชี →
   ถ้าขึ้น "Google hasn't verified this app" ให้กด **Advanced → Go to … (unsafe)** →
   Allow (เป็นสคริปต์ของเราเอง สิทธิ์ที่ขอคือเขียนชีตนี้และส่งอีเมลจากบัญชีนี้)
7. คัดลอก **Web app URL** (ลงท้าย `/exec`) แล้วส่งให้ Claude หรือใส่เองใน
   `src/feedback.html` ที่ `<form class="bps-feedback-form" data-endpoint="">`
8. ทดสอบ: เปิด URL `/exec` ในเบราว์เซอร์ ต้องเห็น `{"ok":true,"service":"baanpermsook feedback"}`

แถวหัวตารางในแท็บ **"ความเห็น"** จะถูกสร้างเองตอนมีคำตอบแรก

> **แก้โค้ดสคริปต์ภายหลัง** ต้อง Deploy → Manage deployments → ✏️ → Version: New version
> ถ้าสร้าง deployment ใหม่ URL จะเปลี่ยน และฟอร์มบนเว็บจะส่งไม่ถึง

## QR Code

ใช้ URL ที่มี `?s=` บอกว่ามาจากจุดไหน (ลงคอลัมน์ "ที่มา" ในชีต):

| วางที่ | URL |
|---|---|
| ในห้องพัก | `https://www.baanpermsook.com/feedback.html?s=room` |
| เคาน์เตอร์ | `https://www.baanpermsook.com/feedback.html?s=counter` |
| ข้อความ LINE หลังเช็คเอาต์ | `https://www.baanpermsook.com/feedback.html?s=line` |

## กติกาที่ห้ามเปลี่ยน

- **ปุ่ม "รีวิวบน Google" หลังส่งต้องโชว์ให้ทุกคน** ไม่ว่าจะให้กี่ดาว การโชว์เฉพาะคนที่ให้คะแนนสูง
  (review gating) ผิดนโยบายรีวิวของ Google — อาจโดนลบรีวิวหรือลงโทษโปรไฟล์
- ห้ามให้ส่วนลด/ของแถมแลกกับรีวิว Google

## ที่ยังค้าง

- ปุ่มรีวิวตอนนี้ลิงก์ไปหน้า Google Maps ของโรงแรม ให้เปลี่ยนเป็นลิงก์ `g.page/r/…/review`
  (Google Business Profile → "ขอรีวิว") ที่เปิดช่องเขียนรีวิวทันที — แก้ที่ `data-review-link` ใน `src/feedback.html`

## Analytics

`feedback_start` (แตะดาวแรก) และ `feedback_submit` (พร้อม `rating`, `feedback_source`) ส่งผ่าน `track()` ใน `scripts.js`
