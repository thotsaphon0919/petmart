// GET   /api/users   → รายชื่อลูกค้า (แอดมิน) ไม่ส่งรหัสผ่านออกไป
// PATCH /api/users   → เปิด/ระงับบัญชี หรือแก้ชื่อ (แอดมิน)
const { q, readToken, fail, handle, USER_COLS } = require('./_lib');

module.exports = handle(async (req, res) => {
  const me = readToken(req);
  if (me?.role !== 'admin') return fail(res, 403, 'เฉพาะแอดมินเท่านั้น');

  if (req.method === 'GET') return res.json(await q(`SELECT ${USER_COLS} FROM users ORDER BY id`));

  if (req.method === 'PATCH') {
    const { id, name, active } = req.body || {};
    if (Number(id) === me.id && active === false) return fail(res, 400, 'ระงับบัญชีตัวเองไม่ได้');
    const [row] = await q(
      `UPDATE users SET name = COALESCE($2, name), active = COALESCE($3, active) WHERE id = $1 RETURNING ${USER_COLS}`,
      [Number(id), name ?? null, typeof active === 'boolean' ? active : null]);
    if (!row) return fail(res, 404, 'ไม่พบผู้ใช้');
    return res.json(row);
  }

  return fail(res, 405, 'Method not allowed');
});
