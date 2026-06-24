const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach(line => {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
  });
}

const express = require('express');
const session = require('express-session');
const store = require('./store');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'portfolio-demo-secret-change-me',
  resave: false,
  saveUninitialized: false
}));

function load(req, res, next) {
  req.db = store.readData();
  res.locals.user = req.session.user || null;
  res.locals.flash = req.session.flash || null;
  res.locals.currentPath = req.path;
  res.locals.formatMoney = value => Number(value || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  res.locals.formatDate = value => value ? new Date(value).toLocaleDateString('en-PH') : '';
  res.locals.accountName = id => {
    const account = req.db.accounts.find(a => a.id === Number(id));
    return account ? `${account.account_code} - ${account.account_name}` : '';
  };
  delete req.session.flash;
  next();
}

app.use(load);

function flash(req, type, message) {
  req.session.flash = { type, message };
}

function requireAuth(req, res, next) {
  if (!req.session.user) return res.redirect('/login');
  next();
}

function requireWrite(req, res, next) {
  if (!store.canWrite(req.session.user)) {
    flash(req, 'error', 'You do not have permission to modify records.');
    return res.redirect('back');
  }
  next();
}

function requireApprove(req, res, next) {
  if (!store.canApprove(req.session.user)) {
    flash(req, 'error', 'Only Admin and Reviewer roles can post or approve transactions.');
    return res.redirect('back');
  }
  next();
}

function saveAndRedirect(req, res, path, successMessage) {
  store.writeData(req.db);
  flash(req, 'success', successMessage);
  res.redirect(path);
}

function accountByCode(data, code) {
  return data.accounts.find(account => account.account_code === code);
}

function ensurePeriodOpen(req, dateValue) {
  if (store.isLocked(req.db, dateValue)) throw new Error(`Accounting period ${store.monthKey(dateValue)} is locked.`);
}

app.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('login');
});

app.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = req.db.users.find(u => u.email.toLowerCase() === String(email || '').toLowerCase());
  if (!user || user.password_hash !== store.hashPassword(password) || user.status !== 'Active') {
    flash(req, 'error', 'Invalid login. Try admin@demo.com / password.');
    return res.redirect('/login');
  }
  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  flash(req, 'success', `Welcome, ${user.name}.`);
  res.redirect('/');
});

app.post('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
});

app.get('/', requireAuth, (req, res) => {
  const stats = store.dashboardStats(req.db);
  const recentEntries = req.db.journalEntries.slice(-8).reverse();
  const arAging = store.agingInvoices(req.db);
  const apAging = store.agingBills(req.db);
  res.render('dashboard', { stats, recentEntries, arAging, apAging });
});

app.get('/accounts', requireAuth, (req, res) => {
  res.render('accounts', { accounts: req.db.accounts });
});

app.post('/accounts', requireAuth, requireWrite, (req, res) => {
  const account = {
    id: store.nextId(req.db, 'accounts'),
    account_code: req.body.account_code,
    account_name: req.body.account_name,
    account_type: req.body.account_type,
    normal_balance: ['Asset', 'Expense'].includes(req.body.account_type) ? 'Debit' : 'Credit',
    is_active: true
  };
  req.db.accounts.push(account);
  store.logAudit(req.db, req.session.user.id, 'Created account', 'Chart of Accounts', account.id, null, account);
  saveAndRedirect(req, res, '/accounts', 'Account added.');
});

app.get('/customers', requireAuth, (req, res) => {
  res.render('customers', { customers: req.db.customers });
});

app.post('/customers', requireAuth, requireWrite, (req, res) => {
  const customer = { id: store.nextId(req.db, 'customers'), customer_name: req.body.customer_name, email: req.body.email, phone: req.body.phone, address: req.body.address, status: 'Active' };
  req.db.customers.push(customer);
  store.logAudit(req.db, req.session.user.id, 'Created customer', 'Customers', customer.id, null, customer);
  saveAndRedirect(req, res, '/customers', 'Customer added.');
});

app.get('/vendors', requireAuth, (req, res) => {
  res.render('vendors', { vendors: req.db.vendors });
});

app.post('/vendors', requireAuth, requireWrite, (req, res) => {
  const vendor = { id: store.nextId(req.db, 'vendors'), vendor_name: req.body.vendor_name, email: req.body.email, phone: req.body.phone, address: req.body.address, status: 'Active' };
  req.db.vendors.push(vendor);
  store.logAudit(req.db, req.session.user.id, 'Created vendor', 'Vendors', vendor.id, null, vendor);
  saveAndRedirect(req, res, '/vendors', 'Vendor added.');
});

app.get('/invoices', requireAuth, (req, res) => {
  res.render('invoices/index', { invoices: req.db.invoices, customers: req.db.customers });
});

app.get('/invoices/new', requireAuth, (req, res) => {
  const incomeAccounts = req.db.accounts.filter(a => a.account_type === 'Income' && a.is_active);
  res.render('invoices/new', { customers: req.db.customers, incomeAccounts, today: store.todayISO() });
});

app.post('/invoices', requireAuth, requireWrite, (req, res) => {
  try {
    ensurePeriodOpen(req, req.body.invoice_date);
    const amount = store.money(Number(req.body.quantity || 1) * Number(req.body.unit_price || 0));
    const invoice = {
      id: store.nextId(req.db, 'invoices'),
      invoice_no: store.nextCode(req.db, 'invoices', 'INV', 'invoice_no'),
      customer_id: Number(req.body.customer_id),
      invoice_date: req.body.invoice_date,
      due_date: req.body.due_date,
      total_amount: amount,
      paid_amount: 0,
      status: 'Draft',
      created_by: req.session.user.id,
      approved_by: null,
      journal_entry_id: null,
      posted_at: null
    };
    const item = {
      id: store.nextId(req.db, 'invoiceItems'),
      invoice_id: invoice.id,
      description: req.body.description,
      quantity: Number(req.body.quantity || 1),
      unit_price: store.money(req.body.unit_price),
      amount,
      income_account_id: Number(req.body.income_account_id)
    };
    req.db.invoices.push(invoice);
    req.db.invoiceItems.push(item);
    store.logAudit(req.db, req.session.user.id, 'Created invoice draft', 'Invoices', invoice.id, null, invoice);
    saveAndRedirect(req, res, '/invoices', 'Invoice draft created. Post it after review.');
  } catch (err) {
    flash(req, 'error', err.message);
    res.redirect('/invoices/new');
  }
});

app.post('/invoices/:id/post', requireAuth, requireApprove, (req, res) => {
  try {
    const invoice = req.db.invoices.find(i => i.id === Number(req.params.id));
    if (!invoice) throw new Error('Invoice not found.');
    if (invoice.status !== 'Draft') throw new Error('Only draft invoices can be posted.');
    ensurePeriodOpen(req, invoice.invoice_date);
    const item = req.db.invoiceItems.find(x => x.invoice_id === invoice.id);
    const ar = accountByCode(req.db, '1100');
    const entry = store.createJournalEntry(req.db, {
      entry_date: invoice.invoice_date,
      source_module: 'Invoice',
      reference_id: invoice.id,
      description: `Posted invoice ${invoice.invoice_no}`,
      created_by: req.session.user.id,
      approved_by: req.session.user.id,
      lines: [
        { account_id: ar.id, debit: invoice.total_amount, credit: 0, description: 'Accounts receivable' },
        { account_id: item.income_account_id, debit: 0, credit: invoice.total_amount, description: item.description }
      ]
    });
    const old = { ...invoice };
    invoice.status = 'Posted';
    invoice.approved_by = req.session.user.id;
    invoice.journal_entry_id = entry.id;
    invoice.posted_at = new Date().toISOString();
    store.logAudit(req.db, req.session.user.id, 'Posted invoice', 'Invoices', invoice.id, old, invoice);
    saveAndRedirect(req, res, '/invoices', 'Invoice posted and journal entry created.');
  } catch (err) {
    flash(req, 'error', err.message);
    res.redirect('/invoices');
  }
});

app.post('/invoices/:id/pay', requireAuth, requireWrite, (req, res) => {
  try {
    const invoice = req.db.invoices.find(i => i.id === Number(req.params.id));
    if (!invoice) throw new Error('Invoice not found.');
    if (invoice.status === 'Draft') throw new Error('Post the invoice before recording payment.');
    ensurePeriodOpen(req, req.body.payment_date);
    const amount = store.money(req.body.amount);
    const balance = store.money(invoice.total_amount - (invoice.paid_amount || 0));
    if (amount <= 0 || amount > balance) throw new Error(`Payment must be greater than zero and not exceed balance ${balance.toFixed(2)}.`);
    const payment = {
      id: store.nextId(req.db, 'payments'),
      payment_no: store.nextCode(req.db, 'payments', 'PAY', 'payment_no'),
      payment_type: 'Customer Payment',
      customer_id: invoice.customer_id,
      vendor_id: null,
      invoice_id: invoice.id,
      bill_id: null,
      payment_date: req.body.payment_date,
      amount,
      payment_method: req.body.payment_method || 'Bank Transfer',
      bank_account_id: Number(req.body.bank_account_id || accountByCode(req.db, '1010').id),
      status: 'Posted',
      journal_entry_id: null
    };
    const ar = accountByCode(req.db, '1100');
    const entry = store.createJournalEntry(req.db, {
      entry_date: payment.payment_date,
      source_module: 'Payment',
      reference_id: payment.id,
      description: `Customer payment ${payment.payment_no}`,
      created_by: req.session.user.id,
      lines: [
        { account_id: payment.bank_account_id, debit: amount, credit: 0, description: 'Customer collection' },
        { account_id: ar.id, debit: 0, credit: amount, description: 'Reduce accounts receivable' }
      ]
    });
    payment.journal_entry_id = entry.id;
    req.db.payments.push(payment);
    const old = { ...invoice };
    invoice.paid_amount = store.money((invoice.paid_amount || 0) + amount);
    invoice.status = invoice.paid_amount >= invoice.total_amount ? 'Paid' : 'Partially Paid';
    store.logAudit(req.db, req.session.user.id, 'Recorded customer payment', 'Payments', payment.id, null, payment);
    store.logAudit(req.db, req.session.user.id, 'Updated invoice payment status', 'Invoices', invoice.id, old, invoice);
    saveAndRedirect(req, res, '/invoices', 'Customer payment recorded.');
  } catch (err) {
    flash(req, 'error', err.message);
    res.redirect('/invoices');
  }
});

app.get('/bills', requireAuth, (req, res) => {
  res.render('bills/index', { bills: req.db.bills, vendors: req.db.vendors });
});

app.get('/bills/new', requireAuth, (req, res) => {
  const expenseAccounts = req.db.accounts.filter(a => a.account_type === 'Expense' && a.is_active);
  res.render('bills/new', { vendors: req.db.vendors, expenseAccounts, today: store.todayISO() });
});

app.post('/bills', requireAuth, requireWrite, (req, res) => {
  try {
    ensurePeriodOpen(req, req.body.bill_date);
    const amount = store.money(req.body.amount);
    const bill = {
      id: store.nextId(req.db, 'bills'),
      bill_no: store.nextCode(req.db, 'bills', 'BILL', 'bill_no'),
      vendor_id: Number(req.body.vendor_id),
      bill_date: req.body.bill_date,
      due_date: req.body.due_date,
      total_amount: amount,
      paid_amount: 0,
      status: 'Draft',
      created_by: req.session.user.id,
      approved_by: null,
      journal_entry_id: null,
      posted_at: null
    };
    const item = { id: store.nextId(req.db, 'billItems'), bill_id: bill.id, description: req.body.description, amount, expense_account_id: Number(req.body.expense_account_id) };
    req.db.bills.push(bill);
    req.db.billItems.push(item);
    store.logAudit(req.db, req.session.user.id, 'Created bill draft', 'Bills', bill.id, null, bill);
    saveAndRedirect(req, res, '/bills', 'Bill draft created.');
  } catch (err) {
    flash(req, 'error', err.message);
    res.redirect('/bills/new');
  }
});

app.post('/bills/:id/post', requireAuth, requireApprove, (req, res) => {
  try {
    const bill = req.db.bills.find(b => b.id === Number(req.params.id));
    if (!bill) throw new Error('Bill not found.');
    if (bill.status !== 'Draft') throw new Error('Only draft bills can be posted.');
    ensurePeriodOpen(req, bill.bill_date);
    const item = req.db.billItems.find(x => x.bill_id === bill.id);
    const ap = accountByCode(req.db, '2000');
    const entry = store.createJournalEntry(req.db, {
      entry_date: bill.bill_date,
      source_module: 'Bill',
      reference_id: bill.id,
      description: `Posted bill ${bill.bill_no}`,
      created_by: req.session.user.id,
      approved_by: req.session.user.id,
      lines: [
        { account_id: item.expense_account_id, debit: bill.total_amount, credit: 0, description: item.description },
        { account_id: ap.id, debit: 0, credit: bill.total_amount, description: 'Accounts payable' }
      ]
    });
    const old = { ...bill };
    bill.status = 'Posted';
    bill.approved_by = req.session.user.id;
    bill.journal_entry_id = entry.id;
    bill.posted_at = new Date().toISOString();
    store.logAudit(req.db, req.session.user.id, 'Posted bill', 'Bills', bill.id, old, bill);
    saveAndRedirect(req, res, '/bills', 'Bill posted and journal entry created.');
  } catch (err) {
    flash(req, 'error', err.message);
    res.redirect('/bills');
  }
});

app.post('/bills/:id/pay', requireAuth, requireWrite, (req, res) => {
  try {
    const bill = req.db.bills.find(b => b.id === Number(req.params.id));
    if (!bill) throw new Error('Bill not found.');
    if (bill.status === 'Draft') throw new Error('Post the bill before recording payment.');
    ensurePeriodOpen(req, req.body.payment_date);
    const amount = store.money(req.body.amount);
    const balance = store.money(bill.total_amount - (bill.paid_amount || 0));
    if (amount <= 0 || amount > balance) throw new Error(`Payment must be greater than zero and not exceed balance ${balance.toFixed(2)}.`);
    const bankAccountId = Number(req.body.bank_account_id || accountByCode(req.db, '1010').id);
    const payment = {
      id: store.nextId(req.db, 'payments'),
      payment_no: store.nextCode(req.db, 'payments', 'PAY', 'payment_no'),
      payment_type: 'Vendor Payment',
      customer_id: null,
      vendor_id: bill.vendor_id,
      invoice_id: null,
      bill_id: bill.id,
      payment_date: req.body.payment_date,
      amount,
      payment_method: req.body.payment_method || 'Bank Transfer',
      bank_account_id: bankAccountId,
      status: 'Posted',
      journal_entry_id: null
    };
    const ap = accountByCode(req.db, '2000');
    const entry = store.createJournalEntry(req.db, {
      entry_date: payment.payment_date,
      source_module: 'Payment',
      reference_id: payment.id,
      description: `Vendor payment ${payment.payment_no}`,
      created_by: req.session.user.id,
      lines: [
        { account_id: ap.id, debit: amount, credit: 0, description: 'Reduce accounts payable' },
        { account_id: bankAccountId, debit: 0, credit: amount, description: 'Cash disbursement' }
      ]
    });
    payment.journal_entry_id = entry.id;
    req.db.payments.push(payment);
    const old = { ...bill };
    bill.paid_amount = store.money((bill.paid_amount || 0) + amount);
    bill.status = bill.paid_amount >= bill.total_amount ? 'Paid' : 'Partially Paid';
    store.logAudit(req.db, req.session.user.id, 'Recorded vendor payment', 'Payments', payment.id, null, payment);
    store.logAudit(req.db, req.session.user.id, 'Updated bill payment status', 'Bills', bill.id, old, bill);
    saveAndRedirect(req, res, '/bills', 'Vendor payment recorded.');
  } catch (err) {
    flash(req, 'error', err.message);
    res.redirect('/bills');
  }
});

app.get('/expenses', requireAuth, (req, res) => {
  res.render('expenses/index', { expenses: req.db.expenses });
});

app.get('/expenses/new', requireAuth, (req, res) => {
  const expenseAccounts = req.db.accounts.filter(a => a.account_type === 'Expense' && a.is_active);
  const paymentAccounts = req.db.accounts.filter(a => a.account_type === 'Asset' && a.is_active);
  res.render('expenses/new', { expenseAccounts, paymentAccounts, today: store.todayISO() });
});

app.post('/expenses', requireAuth, requireWrite, (req, res) => {
  try {
    ensurePeriodOpen(req, req.body.expense_date);
    const amount = store.money(req.body.amount);
    const expense = {
      id: store.nextId(req.db, 'expenses'),
      expense_no: store.nextCode(req.db, 'expenses', 'EXP', 'expense_no'),
      expense_date: req.body.expense_date,
      vendor_name: req.body.vendor_name,
      description: req.body.description,
      category_account_id: Number(req.body.category_account_id),
      payment_account_id: Number(req.body.payment_account_id),
      amount,
      payment_method: req.body.payment_method,
      status: 'Posted',
      created_by: req.session.user.id,
      approved_by: req.session.user.id,
      journal_entry_id: null,
      posted_at: new Date().toISOString()
    };
    const entry = store.createJournalEntry(req.db, {
      entry_date: expense.expense_date,
      source_module: 'Expense',
      reference_id: expense.id,
      description: `Posted expense ${expense.expense_no}`,
      created_by: req.session.user.id,
      lines: [
        { account_id: expense.category_account_id, debit: amount, credit: 0, description: expense.description },
        { account_id: expense.payment_account_id, debit: 0, credit: amount, description: expense.payment_method }
      ]
    });
    expense.journal_entry_id = entry.id;
    req.db.expenses.push(expense);
    store.logAudit(req.db, req.session.user.id, 'Recorded direct expense', 'Expenses', expense.id, null, expense);
    saveAndRedirect(req, res, '/expenses', 'Expense posted and journal entry created.');
  } catch (err) {
    flash(req, 'error', err.message);
    res.redirect('/expenses/new');
  }
});

app.get('/journals', requireAuth, (req, res) => {
  res.render('journals/index', { entries: req.db.journalEntries, lines: req.db.journalLines, accounts: req.db.accounts });
});

app.get('/journals/new', requireAuth, (req, res) => {
  res.render('journals/new', { accounts: req.db.accounts.filter(a => a.is_active), today: store.todayISO() });
});

app.post('/journals', requireAuth, requireApprove, (req, res) => {
  try {
    ensurePeriodOpen(req, req.body.entry_date);
    const accountIds = Array.isArray(req.body.account_id) ? req.body.account_id : [req.body.account_id];
    const debits = Array.isArray(req.body.debit) ? req.body.debit : [req.body.debit];
    const credits = Array.isArray(req.body.credit) ? req.body.credit : [req.body.credit];
    const descriptions = Array.isArray(req.body.line_description) ? req.body.line_description : [req.body.line_description];
    const lines = accountIds.map((accountId, index) => ({
      account_id: Number(accountId),
      debit: store.money(debits[index]),
      credit: store.money(credits[index]),
      description: descriptions[index] || ''
    }));
    const entry = store.createJournalEntry(req.db, {
      entry_date: req.body.entry_date,
      source_module: 'Manual Journal',
      reference_id: null,
      description: req.body.description,
      created_by: req.session.user.id,
      approved_by: req.session.user.id,
      lines
    });
    store.logAudit(req.db, req.session.user.id, 'Posted manual journal entry', 'Journal Entries', entry.id, null, entry);
    saveAndRedirect(req, res, '/journals', 'Manual journal entry posted.');
  } catch (err) {
    flash(req, 'error', err.message);
    res.redirect('/journals/new');
  }
});

app.get('/bank', requireAuth, (req, res) => {
  const payments = req.db.payments;
  res.render('bank', { bankTransactions: req.db.bankTransactions, accounts: req.db.accounts, payments });
});

app.post('/bank', requireAuth, requireWrite, (req, res) => {
  const tx = {
    id: store.nextId(req.db, 'bankTransactions'),
    bank_account_id: Number(req.body.bank_account_id),
    transaction_date: req.body.transaction_date,
    description: req.body.description,
    amount: store.money(req.body.amount),
    transaction_type: Number(req.body.amount) >= 0 ? 'Deposit' : 'Withdrawal',
    matched_payment_id: null,
    matched_journal_entry_id: null,
    reconciliation_status: 'Unmatched'
  };
  req.db.bankTransactions.push(tx);
  store.logAudit(req.db, req.session.user.id, 'Added bank transaction', 'Bank Reconciliation', tx.id, null, tx);
  saveAndRedirect(req, res, '/bank', 'Bank transaction added.');
});

app.post('/bank/:id/match', requireAuth, requireWrite, (req, res) => {
  const tx = req.db.bankTransactions.find(t => t.id === Number(req.params.id));
  const payment = req.db.payments.find(p => p.id === Number(req.body.payment_id));
  if (!tx || !payment) {
    flash(req, 'error', 'Bank transaction or payment not found.');
    return res.redirect('/bank');
  }
  const old = { ...tx };
  tx.matched_payment_id = payment.id;
  tx.matched_journal_entry_id = payment.journal_entry_id;
  tx.reconciliation_status = 'Matched';
  store.logAudit(req.db, req.session.user.id, 'Matched bank transaction', 'Bank Reconciliation', tx.id, old, tx);
  saveAndRedirect(req, res, '/bank', 'Bank transaction matched.');
});

app.get('/reports', requireAuth, (req, res) => res.redirect('/reports/trial-balance'));

app.get('/reports/trial-balance', requireAuth, (req, res) => {
  const rows = store.trialBalance(req.db, req.query.to_date);
  const totals = rows.reduce((acc, row) => ({ debit: acc.debit + row.debit, credit: acc.credit + row.credit }), { debit: 0, credit: 0 });
  res.render('reports/trial-balance', { rows, totals, toDate: req.query.to_date || '' });
});

app.get('/reports/general-ledger', requireAuth, (req, res) => {
  const accountId = req.query.account_id;
  const rows = store.generalLedger(req.db, accountId);
  res.render('reports/general-ledger', { rows, accounts: req.db.accounts, accountId });
});

app.get('/reports/income-statement', requireAuth, (req, res) => {
  const fromDate = req.query.from_date || `${store.todayISO().slice(0, 7)}-01`;
  const toDate = req.query.to_date || store.todayISO();
  const statement = store.incomeStatement(req.db, fromDate, toDate);
  res.render('reports/income-statement', { statement, fromDate, toDate });
});

app.get('/reports/balance-sheet', requireAuth, (req, res) => {
  const toDate = req.query.to_date || store.todayISO();
  const statement = store.balanceSheet(req.db, toDate);
  res.render('reports/balance-sheet', { statement, toDate });
});

app.get('/reports/ar-aging', requireAuth, (req, res) => {
  res.render('reports/ar-aging', { rows: store.agingInvoices(req.db) });
});

app.get('/reports/ap-aging', requireAuth, (req, res) => {
  res.render('reports/ap-aging', { rows: store.agingBills(req.db) });
});

app.get('/audit', requireAuth, (req, res) => {
  res.render('audit', { auditLogs: req.db.auditLogs, users: req.db.users });
});

app.get('/settings', requireAuth, (req, res) => {
  res.render('settings', { lockedPeriods: req.db.lockedPeriods });
});

app.post('/settings/lock-period', requireAuth, requireApprove, (req, res) => {
  const period = String(req.body.period || '').slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(period)) {
    flash(req, 'error', 'Use YYYY-MM format.');
    return res.redirect('/settings');
  }
  if (!req.db.lockedPeriods.includes(period)) req.db.lockedPeriods.push(period);
  store.logAudit(req.db, req.session.user.id, 'Locked accounting period', 'Settings', null, null, { period });
  saveAndRedirect(req, res, '/settings', `Period ${period} locked.`);
});

app.post('/settings/unlock-period', requireAuth, requireApprove, (req, res) => {
  const period = String(req.body.period || '').slice(0, 7);
  req.db.lockedPeriods = req.db.lockedPeriods.filter(p => p !== period);
  store.logAudit(req.db, req.session.user.id, 'Unlocked accounting period', 'Settings', null, null, { period });
  saveAndRedirect(req, res, '/settings', `Period ${period} unlocked.`);
});

app.use((req, res) => {
  res.status(404).render('404');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`AccountOps Lite is running on port ${PORT}`);
});
