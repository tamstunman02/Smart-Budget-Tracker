const Transaction = require('../models/transactionModel');

// @desc    Get all transactions & summary statistics
// @route   GET /api/transactions
// @access  Public
const getTransactions = (req, res) => {
  try {
    const transactions = Transaction.getAll();
    
    // Sort transactions by date descending (newest first)
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Calculate statistics
    let totalIncome = 0;
    let totalExpense = 0;
    const categoryBreakdown = {};

    transactions.forEach(t => {
      const amount = parseFloat(t.amount);
      if (t.type === 'income') {
        totalIncome += amount;
      } else if (t.type === 'expense') {
        totalExpense += amount;
        // Group expenses by category
        if (categoryBreakdown[t.category]) {
          categoryBreakdown[t.category] += amount;
        } else {
          categoryBreakdown[t.category] = amount;
        }
      }
    });

    const balance = totalIncome - totalExpense;

    res.status(200).json({
      success: true,
      stats: {
        totalIncome,
        totalExpense,
        balance,
        categoryBreakdown
      },
      transactions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error: ไม่สามารถดึงข้อมูลธุรกรรมได้',
      error: error.message
    });
  }
};

// @desc    Create new transaction
// @route   POST /api/transactions
// @access  Public
const createTransaction = (req, res) => {
  try {
    const { type, category, amount, date, description } = req.body;

    // Validation
    if (!type || !category || !amount) {
      return res.status(400).json({
        success: false,
        message: 'กรุณากรอกข้อมูลประเภท (Type), หมวดหมู่ (Category) และจำนวนเงิน (Amount)'
      });
    }

    if (type !== 'income' && type !== 'expense') {
      return res.status(400).json({
        success: false,
        message: 'ประเภทธุรกรรมต้องเป็น income หรือ expense เท่านั้น'
      });
    }

    if (isNaN(amount) || parseFloat(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'จำนวนเงินต้องเป็นตัวเลขที่มากกว่า 0'
      });
    }

    const newTransaction = Transaction.create({
      type,
      category,
      amount: parseFloat(amount),
      date,
      description
    });

    res.status(201).json({
      success: true,
      message: 'บันทึกธุรกรรมเรียบร้อยแล้ว',
      data: newTransaction
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error: ไม่สามารถบันทึกธุรกรรมได้',
      error: error.message
    });
  }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Public
const deleteTransaction = (req, res) => {
  try {
    const { id } = req.params;
    const deleted = Transaction.delete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบรายการธุรกรรมที่ต้องการลบ'
      });
    }

    res.status(200).json({
      success: true,
      message: 'ลบรายการธุรกรรมเรียบร้อยแล้ว'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error: ไม่สามารถลบรายการธุรกรรมได้',
      error: error.message
    });
  }
};

module.exports = {
  getTransactions,
  createTransaction,
  deleteTransaction
};
