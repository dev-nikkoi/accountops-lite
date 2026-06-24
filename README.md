# AccountOps Lite

**AccountOps Lite** is a web-based accounting operations tool for small businesses and accounting assistants. It demonstrates both accounting workflow knowledge and full-stack web development skills.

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
