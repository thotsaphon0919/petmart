-- =====================================================
-- PetMart: สร้างตาราง + ข้อมูลตั้งต้น สำหรับ Neon (PostgreSQL)
-- วิธีใช้: Neon Console → SQL Editor → วางทั้งไฟล์ → Run
-- รันซ้ำได้ (จะข้ามข้อมูลที่มีอยู่แล้ว)
-- =====================================================

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin')),
  joined        DATE NOT NULL DEFAULT CURRENT_DATE,
  active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id              SERIAL PRIMARY KEY,
  name            TEXT NOT NULL,
  cat             TEXT NOT NULL,
  price           INTEGER NOT NULL CHECK (price >= 0),
  stock           INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  sold            INTEGER NOT NULL DEFAULT 0,
  img             TEXT NOT NULL DEFAULT '🐾',
  description     TEXT NOT NULL DEFAULT '',
  rating          NUMERIC(2,1) NOT NULL DEFAULT 4.0,
  reviews         INTEGER NOT NULL DEFAULT 0,
  image_url       TEXT NOT NULL DEFAULT '',
  image_public_id TEXT NOT NULL DEFAULT '',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id         TEXT PRIMARY KEY,
  user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
  items      JSONB NOT NULL,
  total      INTEGER NOT NULL,
  status     TEXT NOT NULL DEFAULT 'pending'
             CHECK (status IN ('pending','processing','shipped','delivered','cancelled')),
  date       DATE NOT NULL DEFAULT CURRENT_DATE,
  addr       TEXT NOT NULL,
  payment    TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_user_idx ON orders(user_id);

-- ---------- ข้อมูลตั้งต้น ----------
-- รหัสผ่านเก็บเป็น bcrypt hash  (แอดมินเดโม: admin@petmart.com / admin1234 — ควรเปลี่ยนก่อนใช้จริง ดูคู่มือ)
INSERT INTO users (id, name, email, password_hash, role, joined, active) VALUES
  (1, 'Admin', 'admin@petmart.com', '$2a$10$8zVYRf3asZz4AkSVOkEBcOPRqE2/F/mwPIw/xCpquNm6Gvo8UorVq', 'admin', '2024-01-01', TRUE),
  (2, 'สมชาย ใจดี', 'somchai@gmail.com', '$2a$10$1agmN.xlFFNqgTcMfdJXveemz5P8UN/.nreiFJ2psW4LJ1rCSOL6C', 'customer', '2024-03-15', TRUE),
  (3, 'นิดา สวยงาม', 'nida@gmail.com', '$2a$10$uuyBJXJ85KhQNF3ZbYcWBeQGxX3vf7QrowR/wUNBmXptAfVSiDN02', 'customer', '2024-06-20', TRUE),
  (4, 'วิชัย เก่งมาก', 'wichai@gmail.com', '$2a$10$OpYxjS4FGqLlCKVdAutAV.s7XVv4Hjlc51me1akjMM/TqankhcN6.', 'customer', '2024-08-10', FALSE)
ON CONFLICT DO NOTHING;

INSERT INTO products (id, name, cat, price, stock, sold, img, description, rating, reviews, image_url) VALUES
  (1, 'Royal Canin Adult สุนัขโตพันธุ์เล็ก', 'dog', 1890, 45, 320, '🐕', 'อาหารสุนัขโตพันธุ์เล็ก สูตรเฉพาะ บำรุงผิวหนังและขน ขนาด 3 กก.', 4.8, 534, 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&h=600&fit=crop&auto=format&q=80'),
  (2, 'Pedigree เม็ดเล็กรวมรส', 'dog', 450, 120, 890, '🦴', 'อาหารสุนัขโต รสรวม เนื้อและตับ บรรจุ 3 กก. คุ้มค่าทุกวัน', 4.4, 1203, 'https://images.unsplash.com/photo-1568640347023-a616a30bc3bd?w=600&h=600&fit=crop&auto=format&q=80'),
  (3, 'Hill''s Science Diet ลูกสุนัข', 'dog', 2290, 30, 178, '🐶', 'อาหารลูกสุนัขสูตรพิเศษ เสริม DHA พัฒนาสมองและการมองเห็น ขนาด 3 กก.', 4.9, 267, 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=600&h=600&fit=crop&auto=format&q=80'),
  (4, 'ขนมเคี้ยวหนังวัวอบ สุนัข', 'dog', 159, 200, 1450, '🦴', 'ขนมเคี้ยวหนังวัวแท้ ช่วยขัดฟัน ลดกลิ่นปาก แพ็ค 5 ชิ้น', 4.5, 892, 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=600&h=600&fit=crop&auto=format&q=80'),
  (5, 'Orijen Original สุนัขทุกวัย', 'dog', 4590, 15, 89, '🐕‍🦺', 'อาหารสุนัขเกรดพรีเมียม โปรตีนสูง 85% จากเนื้อสัตว์สด ขนาด 2 กก.', 4.9, 145, 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&h=600&fit=crop&auto=format&q=80'),
  (6, 'Me-O เม็ดแมวโต รสทูน่า', 'cat', 380, 150, 980, '🐱', 'อาหารแมวโต รสทูน่า เสริมทอรีน บำรุงหัวใจและดวงตา ขนาด 1.2 กก.', 4.5, 756, 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&h=600&fit=crop&auto=format&q=80'),
  (7, 'Royal Canin Kitten ลูกแมว', 'cat', 1690, 40, 312, '🐈', 'อาหารลูกแมวอายุ 4-12 เดือน เสริมภูมิคุ้มกัน ย่อยง่าย ขนาด 2 กก.', 4.8, 423, 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=600&h=600&fit=crop&auto=format&q=80'),
  (8, 'Whiskas เพาช์ ทูน่าในเยลลี่', 'cat', 25, 500, 3200, '🥫', 'อาหารแมวเปียก ทูน่าในเยลลี่ เนื้อแน่น กลิ่นหอม ขนาด 85 กรัม', 4.3, 2100, 'https://images.unsplash.com/photo-1615789591457-74a63395c990?w=600&h=600&fit=crop&auto=format&q=80'),
  (9, 'ทรายแมวเบนโทไนต์ กลิ่นลาเวนเดอร์', 'cat', 259, 80, 445, '🪵', 'ทรายแมวจับตัวเป็นก้อน ดับกลิ่นได้ดี กลิ่นลาเวนเดอร์หอมนาน ขนาด 10 ลิตร', 4.6, 389, 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=600&h=600&fit=crop&auto=format&q=80'),
  (10, 'Felix แมวโต รสปลาทะเล', 'cat', 340, 90, 567, '🐟', 'อาหารแมวโต รสปลาทะเลรวม โปรตีนสูง ขนาด 1 กก.', 4.4, 298, 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=600&h=600&fit=crop&auto=format&q=80'),
  (11, 'อาหารนกหงส์หยกรวมเมล็ด', 'bird', 120, 100, 412, '🦜', 'เมล็ดพืชรวมสำหรับนกหงส์หยก ข้าวฟ่าง ข้าวเปลือก ถั่วลิสง ขนาด 1 กก.', 4.5, 234, 'https://images.unsplash.com/photo-1452570053594-1b985d6ea890?w=600&h=600&fit=crop&auto=format&q=80'),
  (12, 'อาหารนกแก้วเสริมวิตามิน', 'bird', 280, 60, 198, '🦜', 'อาหารนกแก้วสูตรพิเศษ เสริมวิตามินรวม บำรุงสีขน ขนาด 800 กรัม', 4.6, 156, 'https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=600&h=600&fit=crop&auto=format&q=80'),
  (13, 'ที่เกาะนกไม้ธรรมชาติ', 'bird', 89, 150, 320, '🪶', 'คอนเกาะนกทำจากไม้ธรรมชาติ ปลอดภัย ลับเล็บได้ในตัว ขนาด 20 ซม.', 4.3, 178, 'https://images.unsplash.com/photo-1444464666168-49d633b86797?w=600&h=600&fit=crop&auto=format&q=80'),
  (14, 'อาหารปลาสวยงามเม็ดลอย', 'fish', 65, 200, 670, '🐠', 'อาหารเม็ดลอยสำหรับปลาสวยงาม เสริมสีสันให้สดใส ขนาด 100 กรัม', 4.4, 445, 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?w=600&h=600&fit=crop&auto=format&q=80'),
  (15, 'อาหารปลาคาร์ฟเกรดพรีเมียม', 'fish', 450, 50, 189, '🎏', 'อาหารปลาคาร์ฟโปรตีนสูง ช่วยให้สีสดและโตเร็ว ขนาด 2 กก.', 4.7, 134, 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&h=600&fit=crop&auto=format&q=80'),
  (16, 'น้ำยาปรับสภาพน้ำตู้ปลา', 'fish', 189, 90, 267, '🧪', 'น้ำยาลดคลอรีนและโลหะหนัก ปรับสภาพน้ำให้ปลอดภัยต่อปลา ขนาด 500 มล.', 4.5, 198, 'https://images.unsplash.com/photo-1520302519878-3433fd5c3b61?w=600&h=600&fit=crop&auto=format&q=80'),
  (17, 'อาหารกระต่ายเม็ดอัดเสริมไฟเบอร์', 'smallpet', 220, 70, 289, '🐰', 'อาหารกระต่ายเสริมไฟเบอร์สูง ช่วยระบบย่อยอาหาร ขนาด 1.5 กก.', 4.6, 212, 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=600&h=600&fit=crop&auto=format&q=80'),
  (18, 'หญ้าแห้งทิโมธี สำหรับกระต่าย', 'smallpet', 180, 60, 345, '🌾', 'หญ้าแห้งทิโมธีคุณภาพสูง ช่วยขัดฟันและย่อยอาหาร ขนาด 1 กก.', 4.7, 267, 'https://images.unsplash.com/photo-1535241749838-299277b6305f?w=600&h=600&fit=crop&auto=format&q=80'),
  (19, 'อาหารหนูแฮมสเตอร์รวมเมล็ด', 'smallpet', 95, 100, 178, '🐹', 'อาหารรวมเมล็ดพืชและถั่วสำหรับหนูแฮมสเตอร์ ขนาด 500 กรัม', 4.4, 145, 'https://images.unsplash.com/photo-1425082661705-1834bfd09dca?w=600&h=600&fit=crop&auto=format&q=80'),
  (20, 'ขี้เลื่อยรองนอนสัตว์เลี้ยงพิเศษ', 'smallpet', 150, 80, 201, '🪵', 'ขี้เลื่อยอัดเม็ด ดูดกลิ่นและความชื้นได้ดี ปลอดภัย ขนาด 4 ลิตร', 4.5, 167, 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600&h=600&fit=crop&auto=format&q=80')
ON CONFLICT DO NOTHING;

INSERT INTO orders (id, user_id, items, total, status, date, addr, payment) VALUES
  ('ORD-001', 2, '[{"pid":1,"qty":1,"price":1890,"name":"Royal Canin Adult สุนัขโตพันธุ์เล็ก"},{"pid":4,"qty":2,"price":159,"name":"ขนมเคี้ยวหนังวัวอบ สุนัข"}]', 2208, 'delivered', '2024-12-15', '123 สุขุมวิท กรุงเทพฯ', 'credit_card'),
  ('ORD-002', 2, '[{"pid":6,"qty":2,"price":380,"name":"Me-O เม็ดแมวโต รสทูน่า"}]', 760, 'shipped', '2024-12-18', '123 สุขุมวิท กรุงเทพฯ', 'promptpay'),
  ('ORD-003', 3, '[{"pid":8,"qty":5,"price":25,"name":"Whiskas เพาช์ ทูน่าในเยลลี่"},{"pid":9,"qty":1,"price":259,"name":"ทรายแมวเบนโทไนต์ กลิ่นลาเวนเดอร์"}]', 384, 'processing', '2024-12-20', '456 สีลม กรุงเทพฯ', 'credit_card'),
  ('ORD-004', 4, '[{"pid":17,"qty":1,"price":220,"name":"อาหารกระต่ายเม็ดอัดเสริมไฟเบอร์"},{"pid":18,"qty":1,"price":180,"name":"หญ้าแห้งทิโมธี สำหรับกระต่าย"}]', 400, 'pending', '2024-12-21', '789 รัชดา กรุงเทพฯ', 'bank_transfer')
ON CONFLICT DO NOTHING;

-- ให้ลำดับ id ต่อจากข้อมูลตั้งต้น
SELECT setval(pg_get_serial_sequence('users','id'),    (SELECT COALESCE(MAX(id),1) FROM users));
SELECT setval(pg_get_serial_sequence('products','id'), (SELECT COALESCE(MAX(id),1) FROM products));
