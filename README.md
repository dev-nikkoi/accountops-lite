# AccountOps Lite

**AccountOps Lite** is a portfolio-ready web-based accounting operations tool for small businesses and accounting assistants. It demonstrates both accounting workflow knowledge and full-stack web development skills.

## What this project shows

Accounting concepts implemented:

- Chart of accounts
- Accounts receivable invoice posting
- Accounts payable bill posting
- Direct expense posting
- Customer and vendor payments
- Manual journal entries
- Double-entry validation
- Trial balance
- General ledger
- Profit and loss statement
- Balance sheet
- AR and AP aging reports
- Bank transaction matching
- Audit trail
- Accounting period locking

Web development concepts implemented:

- Node.js and Express backend
- EJS server-rendered views
- Login and role-based access
- CRUD-style masterfiles and transactions
- Server-side form validation
- JSON file persistence for easy portfolio deployment
- Clean dashboard UI
- Modular accounting service logic

## Tech stack

- Backend: Node.js, Express
- View engine: EJS
- Storage: JSON file persistence in `/data/accountops-data.json`
- Styling: Custom CSS
- Authentication: Express session with SHA-256 demo password hashing

## Demo accounts

All accounts use this password:

```text
password
```

| Role | Email |
|---|---|
| Admin | admin@demo.com |
| Accounting Staff | staff@demo.com |
| Reviewer | reviewer@demo.com |
| Viewer / Auditor | viewer@demo.com |

## Local installation

### 1. Install Node.js

Install Node.js version 18 or higher.

### 2. Extract the zip file

Extract the project folder, then open a terminal inside the folder.

### 3. Install dependencies

```bash
npm install
```

### 4. Start the app

```bash
npm start
```

### 5. Open in browser

Go to:

```text
http://localhost:3000
```

Login using:

```text
admin@demo.com
password
```

## Development mode

```bash
npm run dev
```

This uses Node's watch mode and restarts the app when files change.

## Important accounting logic

### Invoice posting

When an invoice is posted, the system creates this journal entry:

| Account | Debit | Credit |
|---|---:|---:|
| Accounts Receivable | Invoice amount |  |
| Service Revenue / Sales Revenue |  | Invoice amount |

### Customer payment

When a customer payment is recorded:

| Account | Debit | Credit |
|---|---:|---:|
| Bank Account | Payment amount |  |
| Accounts Receivable |  | Payment amount |

### Vendor bill posting

When a vendor bill is posted:

| Account | Debit | Credit |
|---|---:|---:|
| Expense Account | Bill amount |  |
| Accounts Payable |  | Bill amount |

### Vendor payment

When a vendor payment is recorded:

| Account | Debit | Credit |
|---|---:|---:|
| Accounts Payable | Payment amount |  |
| Bank Account |  | Payment amount |

### Manual journal entry validation

The system rejects any manual journal entry where:

```text
Total Debit != Total Credit
```

## Deployment option 1: Render

1. Create a GitHub repository.
2. Upload this project to GitHub.
3. Go to Render and create a new **Web Service**.
4. Connect your GitHub repository.
5. Use these settings:

| Setting | Value |
|---|---|
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Environment Variable | `SESSION_SECRET=your-long-random-secret` |

Render will provide a public URL after deployment.

## Deployment option 2: Railway

1. Create a Railway project.
2. Choose **Deploy from GitHub repo**.
3. Select this project repository.
4. Add this environment variable:

```text
SESSION_SECRET=your-long-random-secret
```

5. Railway should detect the Node.js app automatically.
6. The app will run using:

```bash
npm start
```

## Deployment option 3: VPS or local server

```bash
git clone your-repo-url
cd accountops-lite
npm install
SESSION_SECRET=your-long-random-secret npm start
```

For Linux server deployment with PM2:

```bash
npm install -g pm2
pm2 start src/server.js --name accountops-lite
pm2 save
```

## Portfolio explanation

You can explain the project like this:

> AccountOps Lite is a web-based accounting operations system designed for day-to-day accounting workflows. It supports invoices, vendor bills, expenses, payments, journal entries, reports, bank reconciliation, audit trails, and accounting period locking. The system uses double-entry bookkeeping rules, so every posted transaction creates balanced debit and credit journal lines.

## Suggested future improvements

- Replace JSON storage with PostgreSQL or MySQL
- Add PDF invoice generation
- Add receipt upload
- Add CSV bank import
- Add multi-company support
- Add tax/VAT module
- Add password reset and stronger authentication
- Add API endpoints for frontend frameworks such as React or Vue
