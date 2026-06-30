const fs = require('fs');
const path = require('path');

const FILE_PATH = path.join(__dirname, '../../data/transactions.json');

// Helper to ensure directory and file exist
function ensureFileExists() {
  const dirPath = path.dirname(FILE_PATH);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  if (!fs.existsSync(FILE_PATH)) {
    fs.writeFileSync(FILE_PATH, JSON.stringify([], null, 2), 'utf-8');
  }
}

class TransactionModel {
  static getAll() {
    ensureFileExists();
    try {
      const data = fs.readFileSync(FILE_PATH, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      console.error('Error reading transactions file:', error);
      return [];
    }
  }

  static saveAll(transactions) {
    ensureFileExists();
    try {
      fs.writeFileSync(FILE_PATH, JSON.stringify(transactions, null, 2), 'utf-8');
      return true;
    } catch (error) {
      console.error('Error writing transactions file:', error);
      return false;
    }
  }

  static create(transactionData) {
    const transactions = this.getAll();
    const newTransaction = {
      id: Date.now().toString(), // Simple unique ID
      type: transactionData.type, // 'income' or 'expense'
      category: transactionData.category || 'Others',
      amount: parseFloat(transactionData.amount) || 0,
      date: transactionData.date || new Date().toISOString().split('T')[0],
      description: transactionData.description || ''
    };
    transactions.push(newTransaction);
    this.saveAll(transactions);
    return newTransaction;
  }

  static delete(id) {
    const transactions = this.getAll();
    const index = transactions.findIndex(t => t.id === id);
    if (index !== -1) {
      transactions.splice(index, 1);
      this.saveAll(transactions);
      return true;
    }
    return false;
  }
}

module.exports = TransactionModel;
