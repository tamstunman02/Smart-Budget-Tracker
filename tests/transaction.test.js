const request = require('supertest');
const fs = require('fs');
const path = require('path');
const app = require('../src/app');

const FILE_PATH = path.join(__dirname, '../data/transactions.json');
let backupData = '';

beforeAll(() => {
  // Backup transactions.json data before tests run
  if (fs.existsSync(FILE_PATH)) {
    backupData = fs.readFileSync(FILE_PATH, 'utf-8');
  } else {
    backupData = JSON.stringify([], null, 2);
  }
});

afterAll(() => {
  // Restore original data after tests finish
  const dirPath = path.dirname(FILE_PATH);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  fs.writeFileSync(FILE_PATH, backupData, 'utf-8');
});

describe('Smart Budget Tracker API Endpoints', () => {
  
  // Set up a clean state for each test
  beforeEach(() => {
    const initialTransactions = [
      {
        id: 'test-1',
        type: 'income',
        category: 'Salary',
        amount: 5000,
        date: '2026-06-01',
        description: 'Test Salary'
      },
      {
        id: 'test-2',
        type: 'expense',
        category: 'Food',
        amount: 500,
        date: '2026-06-02',
        description: 'Test Food'
      }
    ];
    fs.writeFileSync(FILE_PATH, JSON.stringify(initialTransactions, null, 2), 'utf-8');
  });

  describe('GET /api/transactions', () => {
    it('ควรดึงข้อมูลธุรกรรมทั้งหมดและรายงานข้อมูลสรุปทางการเงินได้ถูกต้อง', async () => {
      const response = await request(app)
        .get('/api/transactions')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.transactions).toBeInstanceOf(Array);
      expect(response.body.transactions.length).toBe(2);

      // Check statistics calculation
      const { stats } = response.body;
      expect(stats.totalIncome).toBe(5000);
      expect(stats.totalExpense).toBe(500);
      expect(stats.balance).toBe(4500);
      expect(stats.categoryBreakdown.Food).toBe(500);
    });
  });

  describe('POST /api/transactions', () => {
    it('ควรบันทึกธุรกรรมใหม่ได้ถูกต้องเมื่อข้อมูลครบถ้วน', async () => {
      const newTx = {
        type: 'expense',
        category: 'Transport',
        amount: 150,
        date: '2026-06-03',
        description: 'Test Transport'
      };

      const response = await request(app)
        .post('/api/transactions')
        .send(newTx)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.type).toBe(newTx.type);
      expect(response.body.data.category).toBe(newTx.category);
      expect(response.body.data.amount).toBe(newTx.amount);
      expect(response.body.data.id).toBeDefined();

      // Verify it was written to file
      const fileContent = JSON.parse(fs.readFileSync(FILE_PATH, 'utf-8'));
      expect(fileContent.length).toBe(3);
    });

    it('ควรส่งกลับ status 400 เมื่อข้อมูลไม่ครบถ้วน', async () => {
      const response = await request(app)
        .post('/api/transactions')
        .send({
          type: 'expense'
          // missing amount and category
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('กรุณากรอกข้อมูล');
    });

    it('ควรส่งกลับ status 400 เมื่อระบุ type ที่ไม่ถูกต้อง', async () => {
      const response = await request(app)
        .post('/api/transactions')
        .send({
          type: 'invalid-type',
          category: 'Food',
          amount: 100
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('ประเภทธุรกรรมต้องเป็น income หรือ expense');
    });

    it('ควรส่งกลับ status 400 เมื่อส่งจำนวนเงินเป็นลบหรือค่าที่ไม่ใช่ตัวเลข', async () => {
      const response1 = await request(app)
        .post('/api/transactions')
        .send({
          type: 'expense',
          category: 'Food',
          amount: -50
        })
        .expect(400);

      const response2 = await request(app)
        .post('/api/transactions')
        .send({
          type: 'expense',
          category: 'Food',
          amount: 'free'
        })
        .expect(400);

      expect(response1.body.success).toBe(false);
      expect(response2.body.success).toBe(false);
    });
  });

  describe('DELETE /api/transactions/:id', () => {
    it('ควรลบรายการธุรกรรมตาม ID ได้ถูกต้อง', async () => {
      const response = await request(app)
        .delete('/api/transactions/test-1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('ลบรายการธุรกรรมเรียบร้อยแล้ว');

      // Verify deletion from file
      const fileContent = JSON.parse(fs.readFileSync(FILE_PATH, 'utf-8'));
      expect(fileContent.length).toBe(1);
      expect(fileContent[0].id).toBe('test-2');
    });

    it('ควรส่งกลับ status 404 เมื่อลบรายการที่ไม่มีอยู่จริง', async () => {
      const response = await request(app)
        .delete('/api/transactions/non-existent-id')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('ไม่พบรายการธุรกรรม');
    });
  });
});
