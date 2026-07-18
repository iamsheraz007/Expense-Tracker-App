const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Local transient memory store (Replaces MongoDB configuration entirely)
let TRANSACTIONS = [
    { id: '1', description: 'Freelance Design Project', amount: 2500, type: 'income', date: new Date() },
    { id: '2', description: 'Office Space Rent', amount: 800, type: 'expense', date: new Date() },
    { id: '3', description: 'AWS Production Cloud Hosting', amount: 120, type: 'expense', date: new Date() }
];

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

console.log('Using local memory storage (No local MongoDB setup needed).');

// --- REST API ENDPOINTS ---

// Fetch aggregate statistics and historical transaction list logs
app.get('/api/transactions', (req, res) => {
    const income = TRANSACTIONS.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = TRANSACTIONS.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const balance = income - expense;

    res.json({
        transactions: [...TRANSACTIONS].sort((a, b) => new Date(b.date) - new Date(a.date)),
        summary: { balance, income, expense }
    });
});

// Create entry point for new record item transaction payloads
app.post('/api/transactions', (req, res) => {
    const { description, amount, type } = req.body;

    if (!description || !amount || !type) {
        return res.status(400).json({ error: 'Description, absolute amount, and system transaction classification types required.' });
    }

    const newTransaction = {
        id: Date.now().toString(),
        description: description.trim(),
        amount: Math.abs(parseFloat(amount)),
        type: type === 'expense' ? 'expense' : 'income',
        date: new Date()
    };

    TRANSACTIONS.push(newTransaction);
    res.status(201).json(newTransaction);
});

// Delete specific records from global storage tracking
app.delete('/api/transactions/:id', (req, res) => {
    const initialLength = TRANSACTIONS.length;
    TRANSACTIONS = TRANSACTIONS.filter(t => t.id !== req.params.id);

    if (TRANSACTIONS.length === initialLength) {
        return res.status(404).json({ error: 'Transaction element reference tracking targets not found.' });
    }
    res.json({ message: 'Transaction track successfully dropped.' });
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`Expense engine operational on port ${PORT}`));