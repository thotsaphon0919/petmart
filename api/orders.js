// GET   /api/orders   → แอดมินเห็นทุกออเดอร์ ลูกค้าเห็นเฉพาะของตัวเอง
// POST  /api/orders   → สั่งซื้อ (ต้องเข้าสู่ระบบ) ราคาคำนวณใหม่จากฐานข้อมูลเสมอ
// PATCH /api/orders   → เปลี่ยนสถานะ (แอดมิน)
const { q, readToken, fail, handle, ORDER_COLS } = require('./_lib');

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const PAYMENTS = ['credit_card', 'promptpay', 'bank_transfer', 'cod'];
const FREE_SHIP_MIN = 500;
const SHIP_FEE = 50;

module.exports = handle(async (req, res) => {
  const me = readToken(req);
  if (!me) return fail(res, 401, 'กรุณาเข้าสู่ระบบ');

  if (req.method === 'GET') {
    const rows = me.role === 'admin'
      ? await q(`SELECT ${ORDER_COLS} FROM orders ORDER BY created_at DESC`)
      : await q(`SELECT ${ORDER_COLS} FROM orders WHERE user_id = $1 ORDER BY created_at DESC`, [me.id]);
    return res.json(rows);
  }

  if (req.method === 'POST') {
    const { items, addr, payment } = req.body || {};
    if (!Array.isArray(items) || !items.length) return fail(res, 400, 'ตะกร้าว่าง');
    if (!String(addr || '').trim()) return fail(res, 400, 'กรุณากรอกที่อยู่จัดส่ง');

    const ids = items.map(i => Number(i.pid));
    const products = await q('SELECT id, name, price, stock FROM products WHERE id = ANY($1::int[])', [ids]);
    const byId = Object.fromEntries(products.map(p => [p.id, p]));

    const lines = [];
    for (const i of items) {
      const p = byId[Number(i.pid)];
      const qty = Math.max(1, Math.round(Number(i.qty) || 1));
      if (!p) return fail(res, 400, 'มีสินค้าในตะกร้าที่ไม่มีอยู่แล้ว');
      if (p.stock < qty) return fail(res, 409, `"${p.name}" มีสินค้าไม่พอ (เหลือ ${p.stock})`);
      lines.push({ pid: p.id, name: p.name, price: p.price, qty });
    }
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const total = subtotal + (subtotal >= FREE_SHIP_MIN ? 0 : SHIP_FEE);
    const id = 'ORD-' + Date.now().toString(36).toUpperCase();

    const [order] = await q(
      `INSERT INTO orders (id, user_id, items, total, addr, payment)
       VALUES ($1, $2, $3::jsonb, $4, $5, $6) RETURNING ${ORDER_COLS}`,
      [id, me.id, JSON.stringify(lines), total, String(addr).trim(), PAYMENTS.includes(payment) ? payment : 'credit_card']);
    return res.status(201).json(order);
  }

  if (req.method === 'PATCH') {
    if (me.role !== 'admin') return fail(res, 403, 'เฉพาะแอดมินเท่านั้น');
    const { id, status } = req.body || {};
    if (!STATUSES.includes(status)) return fail(res, 400, 'สถานะไม่ถูกต้อง');
    const [row] = await q(`UPDATE orders SET status = $2 WHERE id = $1 RETURNING ${ORDER_COLS}`, [id, status]);
    if (!row) return fail(res, 404, 'ไม่พบคำสั่งซื้อ');
    return res.json(row);
  }

  return fail(res, 405, 'Method not allowed');
});
