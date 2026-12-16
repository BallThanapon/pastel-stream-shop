SET NAMES utf8mb4;
SET CHARACTER SET utf8mb4;

CREATE DATABASE IF NOT EXISTS stream_shop_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE stream_shop_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  balance DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255),
  icon_name VARCHAR(50) DEFAULT 'LiveTv',
  badge_color VARCHAR(30) DEFAULT '#FFB3C6',
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  short_desc VARCHAR(255) NOT NULL,
  description TEXT,
  accent_color VARCHAR(30) DEFAULT '#FF8FAB',
  pastel_bg VARCHAR(30) DEFAULT '#FFE5EC',
  logo_text VARCHAR(20) NOT NULL,
  features_json JSON,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  plan_name VARCHAR(100) NOT NULL,
  duration_days INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  original_price DECIMAL(10, 2) DEFAULT NULL,
  stock INT NOT NULL DEFAULT 100,
  is_popular TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS topups (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  method ENUM('promptpay', 'truemoney', 'credit_card', 'voucher') NOT NULL DEFAULT 'promptpay',
  reference_code VARCHAR(100) NOT NULL,
  status ENUM('completed', 'pending', 'failed') NOT NULL DEFAULT 'completed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  description VARCHAR(255) NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  expense_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_no VARCHAR(50) NOT NULL UNIQUE,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  plan_id INT NOT NULL,
  product_name VARCHAR(120) NOT NULL,
  plan_name VARCHAR(100) NOT NULL,
  duration_days INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  delivered_account VARCHAR(255) NOT NULL,
  delivered_info VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  status ENUM('completed', 'cancelled') NOT NULL DEFAULT 'completed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id),
  FOREIGN KEY (plan_id) REFERENCES product_plans(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO categories (id, name, slug, description, icon_name, badge_color, sort_order) VALUES
(1, 'ดูหนัง & ซีรีส์พรีเมียม', 'movies-series', 'รวมแอปดูหนังและซีรีส์ระดับโลก ภาพคมชัด 4K Ultra HD ไม่มีโฆษณาคั่น', 'LiveTv', '#FFB5C2', 1),
(2, 'วิดีโอ & ฟังเพลงไร้โฆษณา', 'video-music', 'ดูคลิป ฟังเพลงต่อเนื่องแม้ปิดหน้าจอ พร้อมดาวน์โหลดเก็บไว้ดูออฟไลน์', 'Headphones', '#B5DEFF', 2),
(3, 'อนิเมะ & ความบันเทิงเอเชีย', 'anime-asian', 'คลังอนิเมะญี่ปุ่น ซีรีส์เกาหลี จีน พากย์ไทยและซับไทยถูกลิขสิทธิ์', 'AutoAwesome', '#D7B5FF', 3);

INSERT INTO products (id, category_id, name, slug, short_desc, description, accent_color, pastel_bg, logo_text, features_json) VALUES
(1, 1, 'Netflix Premium 4K', 'netflix-premium', 'ความคมชัดสูงสุด 4K Ultra HD + HDR จอส่วนตัว มีพินล็อก', 'รับชมภาพยนตร์ ซีรีส์ และรายการทีวีไม่จำกัดบนสมาร์ททีวี มือถือ แท็บเล็ต และคอมพิวเตอร์ ความละเอียดสูงสุด 4K Ultra HD พร้อมระบบเสียง Spatial Audio', '#E56B81', '#FFE5EC', 'N', '["ความชัดสูงสุด 4K Ultra HD", "จอส่วนตัว ตั้งรหัส PIN ได้", "รองรับมือถือ ทีวี คอมพิวเตอร์", "รับประกันตลอดอายุการใช้งาน"]'),
(2, 2, 'YouTube Premium + Music', 'youtube-premium', 'ดูยูทูบไม่มีโฆษณา เล่นเบื้องหลังขณะล็อกหน้าจอ ฟรี YouTube Music', 'อัปเกรดอีเมลส่วนตัวหรือรับบัญชีพร้อมใช้งาน ดูวิดีโอแบบไม่มีโฆษณาคั่น เล่นวิดีโอขณะปิดหน้าจอ และฟังเพลงผ่าน YouTube Music Premium ฟรี', '#F28482', '#FDE2E4', 'YT', '["ไร้โฆษณาคั่น 100%", "เล่นวิดีโอขณะล็อกหน้าจอ", "แถมฟรี YouTube Music", "ดาวน์โหลดดูออฟไลน์ได้"]'),
(3, 1, 'HBO Max Ultimate', 'hbo-max', 'รวมจักรวาล Warner Bros., Harry Potter, House of the Dragon คมชัด 4K', 'สตรีมภาพยนตร์ฟอร์มยักษ์จากฮอลลีวูด ซีรีส์ต้นฉบับจาก HBO, DC Universe และการ์ตูนดังมากมายพร้อมซับไทยและพากย์ไทยครบครัน', '#9B7EDE', '#EDE7F6', 'HBO', '["หนังดังจาก Warner Bros & DC", "ความคมชัดระดับ Full HD / 4K", "ซับไทยและพากย์ไทยครบ", "ส่งมอบบัญชีอัตโนมัติทันที"]'),
(4, 1, 'Disney+ Hotstar Premium', 'disney-plus', 'เต็มอิ่มกับ Disney, Marvel, Pixar, Star Wars และซีรีส์เกาหลีสุดฮิต', 'เพลิดเพลินกับคอนเทนต์ระดับตำนานจากทั้งจักรวาล Marvel, Star Wars, แอนิเมชัน Pixar และสารคดี National Geographic ดูได้ทุกอุปกรณ์', '#6495ED', '#E3F2FD', 'D+', '["ครบทั้ง Marvel, Pixar, Disney", "ความคมชัดสูงสุด 4K Dolby Vision", "รองรับการดูผ่านสมาร์ททีวี", "มีทีมงานดูแลตลอด 24 ชม."]'),
(5, 2, 'Spotify Premium Individual', 'spotify-premium', 'ฟังเพลงคุณภาพเสียงสูง ข้ามเพลงไม่จำกัด ไม่มีโฆษณาคั่นอารมณ์', 'ฟังเพลงโปรดได้ทุกที่ทุกเวลา ไม่มีโฆษณาคั่น เลือกเพลงเล่นได้ตามใจ ดาวน์โหลดเพลงไว้ฟังออฟไลน์ พร้อมระบบเสียงคุณภาพสูง Very High 320kbps', '#52B788', '#D8F3DC', 'SP', '["ฟังเพลงไร้โฆษณาคั่น", "กดข้ามเพลงได้ไม่จำกัด", "คุณภาพเสียงสูงสุด 320kbps", "โหลดเพลงฟังออฟไลน์ได้"]'),
(6, 3, 'Viu & iQIYI VIP Combo', 'viu-iqiyi-vip', 'สายซีรีส์เกาหลี จีน อนิเมะ ดูไวกว่าใคร ภาพชัดระดับ Full HD 100%', 'เอาใจคอซีรีส์เอเชียและอนิเมะญี่ปุ่น ดูตอนใหม่ล่าสุดพร้อมซับไทย-พากย์ไทยแบบไม่ต้องรอ ข้ามโฆษณาทั้งหมด ภาพลื่นไหลคมชัด', '#F4A261', '#FFF1E6', 'VIP', '["ดูตอนใหม่ไวกว่าสมาชิกทั่วไป", "ภาพคมชัด Full HD + เสียง Dolby", "ไม่มีโฆษณาคั่นระหว่างดู", "รองรับซับไทยและพากย์ไทย"]');

INSERT INTO product_plans (product_id, plan_name, duration_days, price, original_price, stock, is_popular) VALUES
(1, 'แพ็กเกจทดลองสุดคุ้ม', 7, 39.00, 59.00, 85, 0),
(1, 'แพ็กเกจรายเดือนขายดี', 30, 99.00, 149.00, 150, 1),
(1, 'แพ็กเกจสุดคุ้ม 4 เดือน', 120, 199.00, 396.00, 90, 1),
(1, 'แพ็กเกจเหมาทั้งปี VIP', 365, 549.00, 1188.00, 40, 0),
(2, 'แพ็กเกจ 30 วัน', 30, 59.00, 89.00, 200, 1),
(2, 'แพ็กเกจ 90 วัน', 90, 149.00, 267.00, 120, 0),
(2, 'แพ็กเกจ 180 วัน', 180, 269.00, 534.00, 80, 1),
(2, 'แพ็กเกจ 365 วัน', 365, 499.00, 1068.00, 50, 0),
(3, 'แพ็กเกจ 30 วัน', 30, 79.00, 129.00, 100, 1),
(3, 'แพ็กเกจ 90 วัน', 90, 189.00, 387.00, 75, 0),
(3, 'แพ็กเกจ 180 วัน', 180, 349.00, 774.00, 45, 1),
(4, 'แพ็กเกจ 30 วัน', 30, 89.00, 139.00, 110, 1),
(4, 'แพ็กเกจ 120 วัน', 120, 249.00, 556.00, 65, 1),
(4, 'แพ็กเกจ 365 วัน', 365, 659.00, 1500.00, 30, 0),
(5, 'แพ็กเกจ 30 วัน', 30, 49.00, 79.00, 140, 1),
(5, 'แพ็กเกจ 90 วัน', 90, 129.00, 237.00, 95, 0),
(5, 'แพ็กเกจ 180 วัน', 180, 229.00, 474.00, 60, 1),
(6, 'แพ็กเกจ 30 วัน', 30, 65.00, 119.00, 120, 1),
(6, 'แพ็กเกจ 120 วัน', 120, 179.00, 476.00, 70, 1);
