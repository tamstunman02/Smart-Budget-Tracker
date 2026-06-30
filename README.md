# 💰 Smart Budget Tracker

แอปพลิเคชันสำหรับจดบันทึกรายรับ-รายจ่าย และตั้งเป้าหมายทางการเงินรายเดือน พัฒนาด้วย Node.js, Express และ CSS ดีไซน์สไตล์ Glassmorphism

---

## 🛠️ วิธีใช้งานโปรเจค (Getting Started)

### 1. ติดตั้ง Dependencies
เปิด Terminal ในโฟลเดอร์โปรเจคนี้ แล้วรันคำสั่ง:
```bash
npm install
```

### 2. รันแอปพลิเคชันในโหมดพัฒนา (Development Mode)
คำสั่งนี้จะรันเซิร์ฟเวอร์ด้วย Nodemon ซึ่งจะทำการรีสตาร์ทตัวเองอัตโนมัติเมื่อมีการแก้ไขโค้ด:
```bash
npm run dev
```
จากนั้นเปิดเบราว์เซอร์แล้วเข้าใช้งานที่ลิงก์:
👉 **[http://localhost:3000](http://localhost:3000)**

### 3. รันการทดสอบ (Automated Tests)
ใช้ Jest และ Supertest ในการตรวจสอบการทำงานของระบบ API ทั้งหมด:
```bash
npm test
```

---

## 📁 โครงสร้างโปรเจค (Project Structure)

```text
smart-budget-tracker/
├── src/
│   ├── app.js               # จัดการ Middleware, CORS และตั้งค่า API Routes
│   ├── server.js            # จุดเริ่มต้นการเปิดใช้งานพอร์ตเซิร์ฟเวอร์
│   ├── controllers/
│   │   └── transactionController.js  # ควบคุม Business Logic และคำนวณสถิติ
│   ├── models/
│   │   └── transactionModel.js       # จัดการเขียน-อ่านไฟล์ข้อมูล JSON
│   ├── routes/
│   │   └── transactionRoutes.js      # กำหนด Route endpoints สำหรับการทำ CRUD
│   └── public/              # ฝั่งหน้าบ้าน (Frontend UI)
│       ├── index.html       # ส่วนโครงร่างเว็บ
│       ├── styles.css       # สไตล์การตกแต่งเว็บแบบ Glassmorphism (Dark Mode)
│       └── app.js           # ฟังก์ชันการเรียก API ฝั่ง Client-side และวาดกราฟ Chart.js
├── tests/
│   └── transaction.test.js  # ชุดทดสอบสำหรับการจัดการข้อมูลธุรกรรม
├── data/
│   └── transactions.json    # ไฟล์เก็บข้อมูลธุรกรรม (ฐานข้อมูลแบบจำลอง)
└── package.json
```

---

## ✨ ฟีเจอร์เด่น
- **Interactive Charts**: กราฟวงกลมแยกสีตามประเภทค่าใช้จ่ายอัตโนมัติ (Doughnut Chart)
- **Budget Tracking**: หลอดความคืบหน้าแจ้งเตือนการใช้งบตามเป้าหมาย (เปลี่ยนสีตามสัดส่วนการใช้เงินจริง เทียบกับเป้าหมายที่ตั้งไว้ใน LocalStorage)
- **JSON File DB**: ข้อมูลไม่สูญหายหลังปิดโปรเจค
- **Full Backend API Tests**: มั่นใจได้ว่าทุก Endpoint ทำงานอย่างไม่มีข้อผิดพลาดด้วย Jest
