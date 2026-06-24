const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'accountops-data.json');

function hashPassword(password) {
  return crypto.createHash('sha256').update(String(password)).digest('hex');
}

function money(value) {
  const n = Number(value || 0);
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function monthKey(dateValue) {
  return String(dateValue || '').slice(0, 7);
}

function seedData() {
  const adminHash = hashPassword('password');
  return {
    users: [
      { id: 1, name: 'Admin User', email: 'admin@demo.com', password_hash: adminHash, role: 'Admin', status: 'Active', created_at: new Date().toISOString() },
      { id: 2, name: 'Accounting Staff', email: 'staff@demo.com', password_hash: adminHash, role: 'Accounting Staff', status: 'Active', created_at: new Date().toISOString() },
      { id: 3, name: 'Reviewer User', email: 'reviewer@demo.com', password_hash: adminHash, role: 'Reviewer', status: 'Active', created_at: new Date().toISOString() },
      { id: 4, name: 'Auditor Viewer', email: 'viewer@demo.com', password_hash: adminHash, role: 'Viewer', status: 'Active', created_at: new Date().toISOString() }
    ],
    accounts: [
      { id: 1, account_code: '1000', account_name: 'Cash on Hand', account_type: 'Asset', normal_balance: 'Debit', is_active: true },
      { id: 2, account_code: '1010', account_name: 'Bank Account', account_type: 'Asset', normal_balance: 'Debit', is_active: true },
      { id: 3, account_code: '1100', account_name: 'Accounts Receivable', account_type: 'Asset', normal_balance: 'Debit', is_active: true },
      { id: 4, account_code: '2000', account_name: 'Accounts Payable', account_type: 'Liability', normal_balance: 'Credit', is_active: true },
      { id: 5, account_code: '3000', account_name: 'Owner Capital', account_type: 'Equity', normal_balance: 'Credit', is_active: true },
      { id: 6, account_code: '4000', account_name: 'Service Revenue', account_type: 'Income', normal_balance: 'Credit', is_active: true },
      { id: 7, account_code: '4010', account_name: 'Sales Revenue', account_type: 'Income', normal_balance: 'Credit', is_active: true },
      { id: 8, account_code: '5000', account_name: 'Rent Expense', account_type: 'Expense', normal_balance: 'Debit', is_active: true },
      { id: 9, account_code: '5010', account_name: 'Utilities Expense', account_type: 'Expense', normal_balance: 'Debit', is_active: true },
      { id: 10, account_code: '5020', account_name: 'Office Supplies Expense', account_type: 'Expense', normal_balance: 'Debit', is_active: true },
      { id: 11, account_code: '5030', account_name: 'Salaries Expense', account_type: 'Expense', normal_balance: 'Debit', is_active: true }
    ],
    customers: [
      { id: 1, customer_name: 'Bright Corner Cafe', email: 'billing@brightcorner.example', phone: '0917-000-0001', address: 'Makati City', status: 'Active' },
      { id: 2, customer_name: 'NorthStar Trading', email: 'acctg@northstar.example', phone: '0917-000-0002', address: 'Quezon City', status: 'Active' }
    ],
    vendors: [
      { id: 1, vendor_name: 'OfficeMart Supplies', email: 'sales@officemart.example', phone: '0917-000-0003', address: 'Pasig City', status: 'Active' },
      { id: 2, vendor_name: 'Meralco Demo Vendor', email: 'support@utility.example', phone: '0917-000-0004', address: 'Manila', status: 'Active' }
    ],
    invoices: [
      { id: 1, invoice_no: 'INV-2026-0001', customer_id: 1, invoice_date: '2026-06-01', due_date: '2026-06-30', total_amount: 15000, paid_amount: 5000, status: 'Partially Paid', created_by: 1, approved_by: 1, journal_entry_id: 2, posted_at: '2026-06-01T09:00:00.000Z' }
    ],
    invoiceItems: [
      { id: 1, invoice_id: 1, description: 'Monthly accounting support', quantity: 1, unit_price: 15000, amount: 15000, income_account_id: 6 }
    ],
    bills: [
      { id: 1, bill_no: 'BILL-2026-0001', vendor_id: 1, bill_date: '2026-06-03', due_date: '2026-06-25', total_amount: 4200, paid_amount: 0, status: 'Posted', created_by: 1, approved_by: 1, journal_entry_id: 3, posted_at: '2026-06-03T09:00:00.000Z' }
    ],
    billItems: [
      { id: 1, bill_id: 1, description: 'Printer ink and paper', amount: 4200, expense_account_id: 10 }
    ],
    expenses: [
      { id: 1, expense_no: 'EXP-2026-0001', expense_date: '2026-06-05', vendor_name: 'Meralco Demo Vendor', description: 'Office electricity', category_account_id: 9, payment_account_id: 2, amount: 3500, payment_method: 'Bank Transfer', status: 'Posted', created_by: 1, approved_by: 1, journal_entry_id: 4, posted_at: '2026-06-05T09:00:00.000Z' }
    ],
    payments: [
      { id: 1, payment_no: 'PAY-2026-0001', payment_type: 'Customer Payment', customer_id: 1, vendor_id: null, invoice_id: 1, bill_id: null, payment_date: '2026-06-10', amount: 5000, payment_method: 'Bank Transfer', bank_account_id: 2, status: 'Posted', journal_entry_id: 5 }
    ],
    journalEntries: [
      { id: 1, entry_no: 'JE-2026-0001', entry_date: '2026-06-01', source_module: 'Opening Balance', reference_id: null, description: 'Owner initial investment', status: 'Posted', created_by: 1, approved_by: 1, posted_at: '2026-06-01T08:00:00.000Z' },
      { id: 2, entry_no: 'JE-2026-0002', entry_date: '2026-06-01', source_module: 'Invoice', reference_id: 1, description: 'Posted invoice INV-2026-0001', status: 'Posted', created_by: 1, approved_by: 1, posted_at: '2026-06-01T09:00:00.000Z' },
      { id: 3, entry_no: 'JE-2026-0003', entry_date: '2026-06-03', source_module: 'Bill', reference_id: 1, description: 'Posted bill BILL-2026-0001', status: 'Posted', created_by: 1, approved_by: 1, posted_at: '2026-06-03T09:00:00.000Z' },
      { id: 4, entry_no: 'JE-2026-0004', entry_date: '2026-06-05', source_module: 'Expense', reference_id: 1, description: 'Posted expense EXP-2026-0001', status: 'Posted', created_by: 1, approved_by: 1, posted_at: '2026-06-05T09:00:00.000Z' },
      { id: 5, entry_no: 'JE-2026-0005', entry_date: '2026-06-10', source_module: 'Payment', reference_id: 1, description: 'Customer payment PAY-2026-0001', status: 'Posted', created_by: 1, approved_by: 1, posted_at: '2026-06-10T09:00:00.000Z' }
    ],
    journalLines: [
      { id: 1, journal_entry_id: 1, account_id: 2, debit: 100000, credit: 0, description: 'Initial cash in bank' },
      { id: 2, journal_entry_id: 1, account_id: 5, debit: 0, credit: 100000, description: 'Owner capital' },
      { id: 3, journal_entry_id: 2, account_id: 3, debit: 15000, credit: 0, description: 'Accounts receivable' },
      { id: 4, journal_entry_id: 2, account_id: 6, debit: 0, credit: 15000, description: 'Service revenue' },
      { id: 5, journal_entry_id: 3, account_id: 10, debit: 4200, credit: 0, description: 'Office supplies expense' },
      { id: 6, journal_entry_id: 3, account_id: 4, debit: 0, credit: 4200, description: 'Accounts payable' },
      { id: 7, journal_entry_id: 4, account_id: 9, debit: 3500, credit: 0, description: 'Utilities expense' },
      { id: 8, journal_entry_id: 4, account_id: 2, debit: 0, credit: 3500, description: 'Bank payment' },
      { id: 9, journal_entry_id: 5, account_id: 2, debit: 5000, credit: 0, description: 'Customer collection' },
      { id: 10, journal_entry_id: 5, account_id: 3, debit: 0, credit: 5000, description: 'Reduce accounts receivable' }
    ],
    bankTransactions: [
      { id: 1, bank_account_id: 2, transaction_date: '2026-06-10', description: 'Deposit from Bright Corner Cafe', amount: 5000, transaction_type: 'Deposit', matched_payment_id: 1, matched_journal_entry_id: 5, reconciliation_status: 'Matched' },
      { id: 2, bank_account_id: 2, transaction_date: '2026-06-12', description: 'Bank service charge', amount: -150, transaction_type: 'Withdrawal', matched_payment_id: null, matched_journal_entry_id: null, reconciliation_status: 'Unmatched' }
    ],
    auditLogs: [
      { id: 1, user_id: 1, action: 'Seeded demo data', module: 'System', record_id: null, old_value: '', new_value: 'Initial portfolio demo records', created_at: new Date().toISOString() }
    ],
    lockedPeriods: []
  };
}

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(seedData(), null, 2));
  }
}

function readData() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function nextId(data, collection) {
  const items = data[collection] || [];
  return items.length ? Math.max(...items.map(item => Number(item.id))) + 1 : 1;
}

function nextCode(data, collection, prefix, field) {
  const year = new Date().getFullYear();
  const count = (data[collection] || []).length + 1;
  return `${prefix}-${year}-${String(count).padStart(4, '0')}`;
}

function getUser(data, id) {
  return data.users.find(user => user.id === Number(id));
}

function canWrite(user) {
  return user && ['Admin', 'Accounting Staff', 'Reviewer'].includes(user.role);
}

function canApprove(user) {
  return user && ['Admin', 'Reviewer'].includes(user.role);
}

function isLocked(data, dateValue) {
  return data.lockedPeriods.includes(monthKey(dateValue));
}

function logAudit(data, userId, action, module, recordId, oldValue, newValue) {
  data.auditLogs.unshift({
    id: nextId(data, 'auditLogs'),
    user_id: userId || null,
    action,
    module,
    record_id: recordId || null,
    old_value: oldValue ? JSON.stringify(oldValue).slice(0, 1000) : '',
    new_value: newValue ? JSON.stringify(newValue).slice(0, 1000) : '',
    created_at: new Date().toISOString()
  });
}

function validateBalanced(lines) {
  const totalDebit = money(lines.reduce((sum, line) => sum + Number(line.debit || 0), 0));
  const totalCredit = money(lines.reduce((sum, line) => sum + Number(line.credit || 0), 0));
  if (totalDebit <= 0 || totalCredit <= 0) throw new Error('Journal entry must contain debit and credit amounts.');
  if (totalDebit !== totalCredit) throw new Error(`Journal entry is not balanced. Debit ${totalDebit.toFixed(2)} vs Credit ${totalCredit.toFixed(2)}.`);
  return { totalDebit, totalCredit };
}

function createJournalEntry(data, payload) {
  if (isLocked(data, payload.entry_date)) throw new Error(`Accounting period ${monthKey(payload.entry_date)} is locked.`);
  const cleanLines = payload.lines
    .filter(line => Number(line.account_id) && (Number(line.debit || 0) > 0 || Number(line.credit || 0) > 0))
    .map(line => ({
      account_id: Number(line.account_id),
      debit: money(line.debit),
      credit: money(line.credit),
      description: line.description || ''
    }));
  validateBalanced(cleanLines);
  const entry = {
    id: nextId(data, 'journalEntries'),
    entry_no: nextCode(data, 'journalEntries', 'JE', 'entry_no'),
    entry_date: payload.entry_date || todayISO(),
    source_module: payload.source_module || 'Manual Journal',
    reference_id: payload.reference_id || null,
    description: payload.description || '',
    status: 'Posted',
    created_by: payload.created_by || null,
    approved_by: payload.approved_by || payload.created_by || null,
    posted_at: new Date().toISOString()
  };
  data.journalEntries.push(entry);
  cleanLines.forEach(line => {
    data.journalLines.push({
      id: nextId(data, 'journalLines'),
      journal_entry_id: entry.id,
      account_id: line.account_id,
      debit: line.debit,
      credit: line.credit,
      description: line.description
    });
  });
  return entry;
}

function postedJournalEntries(data) {
  return data.journalEntries.filter(entry => entry.status === 'Posted');
}

function accountRawBalances(data, options = {}) {
  const postedIds = new Set(postedJournalEntries(data)
    .filter(entry => !options.toDate || entry.entry_date <= options.toDate)
    .filter(entry => !options.fromDate || entry.entry_date >= options.fromDate)
    .map(entry => entry.id));
  const balances = {};
  data.accounts.forEach(account => { balances[account.id] = 0; });
  data.journalLines.forEach(line => {
    if (postedIds.has(line.journal_entry_id)) {
      balances[line.account_id] = money((balances[line.account_id] || 0) + Number(line.debit || 0) - Number(line.credit || 0));
    }
  });
  return balances;
}

function trialBalance(data, toDate) {
  const balances = accountRawBalances(data, { toDate });
  return data.accounts.map(account => {
    const raw = money(balances[account.id] || 0);
    return {
      account,
      raw,
      debit: raw > 0 ? raw : 0,
      credit: raw < 0 ? Math.abs(raw) : 0
    };
  }).filter(row => row.debit || row.credit);
}

function generalLedger(data, accountId) {
  const entriesById = Object.fromEntries(data.journalEntries.map(entry => [entry.id, entry]));
  return data.journalLines
    .filter(line => !accountId || line.account_id === Number(accountId))
    .map(line => ({ ...line, entry: entriesById[line.journal_entry_id], account: data.accounts.find(account => account.id === line.account_id) }))
    .filter(row => row.entry && row.entry.status === 'Posted')
    .sort((a, b) => String(a.entry.entry_date).localeCompare(String(b.entry.entry_date)) || a.id - b.id)
    .reduce((rows, row) => {
      const previous = rows.length ? rows[rows.length - 1].balance : 0;
      rows.push({ ...row, balance: money(previous + Number(row.debit || 0) - Number(row.credit || 0)) });
      return rows;
    }, []);
}

function incomeStatement(data, fromDate, toDate) {
  const balances = accountRawBalances(data, { fromDate, toDate });
  const revenues = [];
  const expenses = [];
  data.accounts.forEach(account => {
    const raw = balances[account.id] || 0;
    if (account.account_type === 'Income' && raw !== 0) revenues.push({ account, amount: money(Math.abs(raw)) });
    if (account.account_type === 'Expense' && raw !== 0) expenses.push({ account, amount: money(raw) });
  });
  const totalRevenue = money(revenues.reduce((sum, row) => sum + row.amount, 0));
  const totalExpenses = money(expenses.reduce((sum, row) => sum + row.amount, 0));
  return { revenues, expenses, totalRevenue, totalExpenses, netIncome: money(totalRevenue - totalExpenses) };
}

function balanceSheet(data, toDate) {
  const balances = accountRawBalances(data, { toDate });
  const assets = [];
  const liabilities = [];
  const equity = [];
  let totalAssets = 0;
  let totalLiabilities = 0;
  let totalEquity = 0;
  data.accounts.forEach(account => {
    const raw = money(balances[account.id] || 0);
    if (account.account_type === 'Asset' && raw !== 0) {
      assets.push({ account, amount: raw });
      totalAssets += raw;
    }
    if (account.account_type === 'Liability' && raw !== 0) {
      liabilities.push({ account, amount: Math.abs(raw) });
      totalLiabilities += Math.abs(raw);
    }
    if (account.account_type === 'Equity' && raw !== 0) {
      equity.push({ account, amount: Math.abs(raw) });
      totalEquity += Math.abs(raw);
    }
  });
  const income = incomeStatement(data, undefined, toDate).netIncome;
  if (income !== 0) equity.push({ account: { account_code: '3999', account_name: 'Current Period Earnings' }, amount: income });
  totalEquity = money(totalEquity + income);
  return { assets, liabilities, equity, totalAssets: money(totalAssets), totalLiabilities: money(totalLiabilities), totalEquity, totalLiabilitiesAndEquity: money(totalLiabilities + totalEquity) };
}

function dashboardStats(data) {
  const balances = accountRawBalances(data);
  const byCode = code => data.accounts.find(account => account.account_code === code);
  const cash = [byCode('1000'), byCode('1010')].filter(Boolean).reduce((sum, account) => sum + (balances[account.id] || 0), 0);
  const ar = byCode('1100') ? balances[byCode('1100').id] || 0 : 0;
  const ap = byCode('2000') ? Math.abs(balances[byCode('2000').id] || 0) : 0;
  const currentMonth = todayISO().slice(0, 7);
  const currentPnl = incomeStatement(data, `${currentMonth}-01`, `${currentMonth}-31`);
  const pendingApprovals = [
    ...data.invoices.filter(x => x.status === 'Draft'),
    ...data.bills.filter(x => x.status === 'Draft'),
    ...data.expenses.filter(x => x.status === 'Draft')
  ].length;
  const unreconciled = data.bankTransactions.filter(tx => tx.reconciliation_status !== 'Matched' && tx.reconciliation_status !== 'Cleared').length;
  return { cash: money(cash), ar: money(ar), ap: money(ap), monthlyIncome: currentPnl.totalRevenue, monthlyExpenses: currentPnl.totalExpenses, pendingApprovals, unreconciled };
}

function agingInvoices(data) {
  const now = new Date(todayISO());
  return data.invoices
    .filter(invoice => Number(invoice.total_amount) - Number(invoice.paid_amount || 0) > 0 && invoice.status !== 'Draft')
    .map(invoice => {
      const customer = data.customers.find(c => c.id === invoice.customer_id);
      const balance = money(Number(invoice.total_amount) - Number(invoice.paid_amount || 0));
      const ageDays = Math.floor((now - new Date(invoice.due_date)) / (1000 * 60 * 60 * 24));
      return { invoice, customer, balance, bucket: ageDays <= 0 ? 'Current' : ageDays <= 30 ? '1-30' : ageDays <= 60 ? '31-60' : '61+' };
    });
}

function agingBills(data) {
  const now = new Date(todayISO());
  return data.bills
    .filter(bill => Number(bill.total_amount) - Number(bill.paid_amount || 0) > 0 && bill.status !== 'Draft')
    .map(bill => {
      const vendor = data.vendors.find(v => v.id === bill.vendor_id);
      const balance = money(Number(bill.total_amount) - Number(bill.paid_amount || 0));
      const ageDays = Math.floor((now - new Date(bill.due_date)) / (1000 * 60 * 60 * 24));
      return { bill, vendor, balance, bucket: ageDays <= 0 ? 'Current' : ageDays <= 30 ? '1-30' : ageDays <= 60 ? '31-60' : '61+' };
    });
}

module.exports = {
  DATA_FILE,
  hashPassword,
  money,
  todayISO,
  monthKey,
  readData,
  writeData,
  nextId,
  nextCode,
  getUser,
  canWrite,
  canApprove,
  isLocked,
  logAudit,
  createJournalEntry,
  accountRawBalances,
  trialBalance,
  generalLedger,
  incomeStatement,
  balanceSheet,
  dashboardStats,
  agingInvoices,
  agingBills
};
