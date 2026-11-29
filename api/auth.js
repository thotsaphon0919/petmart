// GET  /api/auth                      → ข้อมูลผู้ใช้จาก token (ใช้ตอนรีเฟรชหน้า)
// POST /api/auth {action:'login'}     → เข้าสู่ระบบ
// POST /api/auth {action:'register'}  → สมัครสมาชิก
const bcrypt = require('bcryptjs');
const { q, createToken, readToken, fail, handle, USER_COLS } = require('./_lib');

module.exports = handle(async (req, res) => {
  if (req.method === 'GET') {
    const me = readToken(req);
    if (!me) return fail(res, 401, 'กรุณาเข้าสู่ระบบ');
    const [user] = await q(`SELECT ${USER_COLS} FROM users WHERE id = $1 AND active`, [me.id]);
    if (!user) return fail(res, 401, 'บัญชีนี้ถูกระงับหรือไม่มีอยู่');
    return res.json({ user });
  }

  if (req.method !== 'POST') return fail(res, 405, 'Method not allowed');
  const { action, name, password } = req.body || {};
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email || !password) return fail(res, 400, 'กรุณากรอกอีเมลและรหัสผ่าน');

  if (action === 'login') {
    const [row] = await q(`SELECT ${USER_COLS}, password_hash FROM users WHERE email = $1`, [email]);
    if (!row || !(await bcrypt.compare(String(password), row.password_hash)))
      return fail(res, 401, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    if (!row.active) return fail(res, 403, 'บัญชีนี้ถูกระงับ');
    const { password_hash, ...user } = row;
    return res.json({ user, token: createToken(user) });
  }

  if (action === 'register') {
    if (!name || !String(name).trim()) return fail(res, 400, 'กรุณากรอกชื่อ');
    if (String(password).length < 6) return fail(res, 400, 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
    const [exists] = await q('SELECT 1 FROM users WHERE email = $1', [email]);
    if (exists) return fail(res, 409, 'อีเมลนี้ถูกใช้แล้ว');
    const hash = await bcrypt.hash(String(password), 10);
    const [user] = await q(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, 'customer') RETURNING ${USER_COLS}`,
      [String(name).trim(), email, hash]);
    return res.status(201).json({ user, token: createToken(user) });
  }

  return fail(res, 400, 'action ไม่ถูกต้อง');
});
