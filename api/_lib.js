// ===================================
// ตัวช่วยฝั่งเซิร์ฟเวอร์: เชื่อม Neon + ตรวจสิทธิ์
// ไฟล์ที่ขึ้นต้นด้วย _ จะไม่ถูกเปิดเป็น API endpoint บน Vercel
// ===================================
const { neon } = require('@neondatabase/serverless');
const crypto = require('crypto');

if (!process.env.DATABASE_URL) console.error('❌ ยังไม่ได้ตั้งค่า DATABASE_URL');
const sql = neon(process.env.DATABASE_URL || 'postgresql://user:pass@localhost/db');

// q('SELECT ... WHERE id = $1', [id]) → แถวผลลัพธ์ (ใช้ได้ทั้ง driver เวอร์ชันเก่าและใหม่)
const q = (text, params = []) => (sql.query ? sql.query(text, params) : sql(text, params));

const SECRET = process.env.AUTH_SECRET || '';
const TOKEN_DAYS = 7;

const b64 = (s) => Buffer.from(s).toString('base64url');
const sign = (data) => crypto.createHmac('sha256', SECRET).update(data).digest('base64url');

function createToken(user) {
  if (!SECRET) throw new Error('ยังไม่ได้ตั้งค่า AUTH_SECRET');
  const payload = b64(JSON.stringify({ id: user.id, role: user.role, exp: Date.now() + TOKEN_DAYS * 864e5 }));
  return `${payload}.${sign(payload)}`;
}

function readToken(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  const [payload, sig] = token.split('.');
  if (!payload || !sig || !SECRET) return null;
  const expected = sign(payload);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return data.exp > Date.now() ? data : null;
  } catch { return null; }
}

// ส่ง error กลับในรูปแบบเดียวกันทุก endpoint
function fail(res, status, error) { return res.status(status).json({ error }); }

// ห่อ handler: จับ error ทั้งหมด ไม่ให้ function ล่ม
const handle = (fn) => async (req, res) => {
  try { await fn(req, res); }
  catch (err) { console.error(err); fail(res, 500, 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์'); }
};

// คอลัมน์ที่ส่งกลับให้หน้าเว็บ (แปลงชื่อเป็น camelCase แบบที่ frontend ใช้)
const PRODUCT_COLS = `id, name, cat, price, stock, sold, img, description AS "desc",
  rating::float AS rating, reviews, image_url AS "imageUrl", image_public_id AS "imagePublicId"`;
const USER_COLS = `id, name, email, role, to_char(joined, 'YYYY-MM-DD') AS joined, active`;
const ORDER_COLS = `id, user_id AS "userId", items, total, status,
  to_char(date, 'YYYY-MM-DD') AS date, addr, payment`;

module.exports = { q, createToken, readToken, fail, handle, PRODUCT_COLS, USER_COLS, ORDER_COLS };
