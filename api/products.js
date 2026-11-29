// GET    /api/products        → สินค้าทั้งหมด (ทุกคนดูได้)
// POST   /api/products        → เพิ่มสินค้า (แอดมิน)
// PUT    /api/products        → แก้ไขสินค้า (แอดมิน)
// DELETE /api/products?id=1   → ลบสินค้า (แอดมิน)
const { q, readToken, fail, handle, PRODUCT_COLS } = require('./_lib');

const CATS = ['dog', 'cat', 'bird', 'fish', 'smallpet'];

function clean(b = {}) {
  const p = {
    name: String(b.name || '').trim(),
    cat: String(b.cat || ''),
    price: Math.round(Number(b.price)),
    stock: Math.round(Number(b.stock)),
    img: String(b.img || '🐾').slice(0, 16),
    desc: String(b.desc || ''),
    imageUrl: String(b.imageUrl || ''),
    imagePublicId: String(b.imagePublicId || ''),
  };
  if (!p.name) return [null, 'กรุณากรอกชื่อสินค้า'];
  if (!CATS.includes(p.cat)) return [null, 'หมวดหมู่ไม่ถูกต้อง'];
  if (!(p.price >= 0) || !(p.stock >= 0)) return [null, 'ราคาและสต็อกต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป'];
  return [p, null];
}

module.exports = handle(async (req, res) => {
  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store');
    return res.json(await q(`SELECT ${PRODUCT_COLS} FROM products ORDER BY id`));
  }

  const me = readToken(req);
  if (me?.role !== 'admin') return fail(res, 403, 'เฉพาะแอดมินเท่านั้น');

  if (req.method === 'POST') {
    const [p, err] = clean(req.body);
    if (err) return fail(res, 400, err);
    const [row] = await q(
      `INSERT INTO products (name, cat, price, stock, img, description, image_url, image_public_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING ${PRODUCT_COLS}`,
      [p.name, p.cat, p.price, p.stock, p.img, p.desc, p.imageUrl, p.imagePublicId]);
    return res.status(201).json(row);
  }

  if (req.method === 'PUT') {
    const id = Number(req.body?.id);
    const [p, err] = clean(req.body);
    if (err) return fail(res, 400, err);
    const [row] = await q(
      `UPDATE products SET name=$2, cat=$3, price=$4, stock=$5, img=$6, description=$7,
         image_url=$8, image_public_id=$9, updated_at=now()
       WHERE id=$1 RETURNING ${PRODUCT_COLS}`,
      [id, p.name, p.cat, p.price, p.stock, p.img, p.desc, p.imageUrl, p.imagePublicId]);
    if (!row) return fail(res, 404, 'ไม่พบสินค้า');
    return res.json(row);
  }

  if (req.method === 'DELETE') {
    const rows = await q('DELETE FROM products WHERE id = $1 RETURNING id', [Number(req.query.id)]);
    if (!rows.length) return fail(res, 404, 'ไม่พบสินค้า');
    return res.json({ ok: true });
  }

  return fail(res, 405, 'Method not allowed');
});
