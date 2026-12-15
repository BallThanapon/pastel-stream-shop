# PastelStream - ระบบร้านค้าแอปสตรีมมิ่งพรีเมียมออนไลน์

เว็บแอปพลิเคชันขายแอปสตรีมมิ่งพรีเมียมออนไลน์ (Netflix, YouTube Premium, HBO Max, Disney+ Hotstar, Spotify ฯลฯ) ดีไซน์โทนสี **Pastel** สบายตา ทันสมัย ใช้ฟอนต์ **Noto Sans Thai** รองรับ **Responsive** ทุกหน้าจอ และสลับ **Dark / Light Mode** ได้อย่างลื่นไหล พร้อม **phpMyAdmin** จัดการฐานข้อมูลผ่านเว็บได้ทันที

---

## Tech Stack & Architecture
- **Frontend:** Next.js 14 (Pages Router, JavaScript ES6+ ล้วน `.js` / `.jsx`), Material UI (MUI v5), Axios (พร้อม Request/Response Interceptors), Noto Sans Thai Font
- **Backend:** Node.js + Express.js (Layered Architecture: Controllers, Services, Config/DB, Middlewares, Routes), JavaScript (CommonJS)
- **Database & Admin UI:** MySQL 8.0 + **phpMyAdmin** (`mysql2/promise` Connection Pool + Parameterized Queries ป้องกัน SQL Injection + Database Transactions `FOR UPDATE` สำหรับระบบซื้อและเติมเงิน)
- **Authentication & Security:** JWT (JSON Web Token), `bcryptjs` Password Hashing, Auth Middleware, Helmet & CORS
- **DevOps:** Docker & Docker Compose รันครบทั้งระบบ (Frontend + Backend + MySQL + phpMyAdmin) ในคำสั่งเดียว

---

## วิธีรันโปรเจกต์ (คำสั่งเดียวจบ)

เข้าไปที่โฟลเดอร์ `pastel-stream-shop` แล้วรันคำสั่ง:

```bash
docker compose up --build -d
```
*(หากเครื่องใช้ Docker Compose เวอร์ชันเก่า ให้รัน `docker-compose up --build -d`)*

---

## ช่องทางการเข้าใช้งานทั้งหมด

| บริการ | URL เข้าใช้งาน | ข้อมูลเข้าสู่ระบบ |
|:---|:---|:---|
| **เว็บไซต์หน้าร้าน (Frontend)** | [http://localhost:3000](http://localhost:3000) | Demo User: `demo@pastelstream.com` / `password123` (มีเงิน 500฿) |
| **จัดการฐานข้อมูล (phpMyAdmin)** | [http://localhost:8080](http://localhost:8080) | User: `root` / Password: `rootpassword123` *(หรือ `appuser` / `apppassword123`)* |
| **Backend API Health Check** | [http://localhost:5000/api/health](http://localhost:5000/api/health) | Public Endpoint |
| **MySQL Port (External Client)** | `localhost:3306` | DB: `stream_shop_db` |

### คำสั่งหยุดการทำงาน
```bash
docker compose down
```
*(หากต้องการล้างข้อมูล Database ใหม่ทั้งหมด ให้ใช้ `docker compose down -v`)*
