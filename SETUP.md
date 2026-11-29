# 🐾 PetMart: คู่มือติดตั้ง Neon + Vercel + Cloudinary

## โครงสร้าง

| ส่วน | ไฟล์ | หน้าที่ |
|------|------|--------|
| หน้าเว็บ | `src/` | React (Create React App) เรียกข้อมูลผ่าน `src/api.js` |
| API | `api/*.js` | Vercel Serverless Functions เชื่อม Neon (เห็น `DATABASE_URL` เฉพาะฝั่งนี้) |
| ฐานข้อมูล | `db/setup.sql` | สร้างตาราง + ข้อมูลตั้งต้น |
| รูปสินค้า | `src/cloudinary.js` | อัปโหลดรูปไป Cloudinary |

รหัสผ่านเก็บเป็น bcrypt hash และหน้าเว็บไม่เคยได้รับรหัสผ่านหรือ connection string ของฐานข้อมูล

## 1. Neon
1. สมัคร https://neon.tech → **Create project** → Region **AWS Asia Pacific (Singapore)**
2. เมนู **SQL Editor** → วางเนื้อหาทั้งไฟล์ `db/setup.sql` → **Run**
3. กด **Connect** → เปิด **Connection pooling** → คัดลอก connection string (ขึ้นต้น `postgresql://` มีคำว่า `-pooler`)

## 2. Cloudinary
สมัคร https://cloudinary.com → Settings → Upload → Add upload preset → Signing Mode **Unsigned** → จด Cloud name และชื่อ preset

## 3. ไฟล์ `.env`
คัดลอก `.env.example` เป็น `.env` แล้วใส่ค่า (`AUTH_SECRET` สุ่มด้วยคำสั่งที่เขียนไว้ในไฟล์)

## 4. รันบนเครื่อง
```bash
npm install
npm i -g vercel
vercel login
vercel dev        # เปิด http://localhost:3000 (รันทั้งหน้าเว็บและ /api)
```
`npm start` อย่างเดียวจะไม่มี API ต้องใช้ `vercel dev`

## 5. Deploy ขึ้น Vercel
ดูขั้นตอนในแชต หรือสรุป: push ขึ้น GitHub → Vercel Import → ใส่ Environment Variables 4 ตัว
(`DATABASE_URL`, `AUTH_SECRET`, `REACT_APP_CLOUDINARY_CLOUD_NAME`, `REACT_APP_CLOUDINARY_UPLOAD_PRESET`) → Deploy

## 6. ตั้งแอดมินของคุณเอง (ก่อนเปิดใช้จริง)
1. สมัครสมาชิกบนเว็บด้วยอีเมลของคุณ
2. ที่ Neon SQL Editor รัน
```sql
UPDATE users SET role = 'admin' WHERE email = 'อีเมลของคุณ';
DELETE FROM users WHERE email IN ('admin@petmart.com','somchai@gmail.com','nida@gmail.com','wichai@gmail.com');
```
3. ออกจากระบบแล้วเข้าใหม่

## ธีมและรูปสินค้า
- สีหลักอยู่ใน `src/index.css` (`:root`)
- รูปโหลดไม่ได้จะแสดงอีโมจิแทน (`src/components/ProductImage.jsx`)
- เปลี่ยนรูปได้ที่หลังบ้าน → สินค้า → แก้ไข → อัปโหลดรูป
