# Expense Tracker - Development Summary

**Date Created:** February 13, 2026  
**Tech Stack:** React + Node.js + Express + SQLite  
**Status:** Fully Implemented & Ready to Run

---

## 📋 Project Overview

A full-stack web application for personal finance management. Tracks income, expenses, savings, and investments with interactive dashboards, budget management, and visual analytics.

**Key Features:**
- 📊 Interactive dashboards with charts (income vs expenses, spending breakdown)
- 💳 Transaction management (add, view, delete, filter)
- 📈 Budget tracking with progress bars and alerts
- 📅 Date filtering and category-based analytics
- 💾 SQLite persistence
- 📱 Responsive mobile-friendly design

---

## 🏗️ Architecture

### Tech Stack
- **Frontend:** React 18 + Vite + Recharts (charting library)
- **Backend:** Node.js + Express.js
- **Database:** SQLite3
- **Styling:** CSS3 with gradients and responsive design
- **HTTP:** REST API with CORS support

### Communication Flow
```
Browser (React)
    ↓ HTTP/AJAX
Vite Dev Server (proxies /api to backend)
    ↓
Express Backend (Port 5000)
    ↓
SQLite Database
```

---

## 📁 Project Structure

```
d:\projects\expense_tracker\
├── backend/
│   ├── db/
│   │   └── db.js                    # Database initialization, schema creation, query helpers
│   ├── routes/
│   │   ├── transactions.js          # GET, POST, PUT, DELETE transactions + filtering
│   │   ├── categories.js            # GET all categories, GET by type, POST new category
│   │   ├── summary.js               # GET summary by date range, GET monthly summary
│   │   └── budgets.js               # CRUD budgets, track spending vs limits
│   ├── server.js                    # Express app setup, middleware, route registration
│   ├── package.json                 # Dependencies: express, sqlite3, cors, body-parser
│   └── expense_tracker.db           # SQLite database (auto-created on first run)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TransactionForm.jsx  # Form to add new transactions
│   │   │   ├── TransactionForm.css
│   │   │   ├── TransactionList.jsx  # Table view with date/type filters, delete
│   │   │   ├── TransactionList.css
│   │   │   ├── BudgetTracker.jsx    # Budget management, progress bars, alerts
│   │   │   └── BudgetTracker.css
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx        # Charts, summaries, net worth calculation
│   │   │   └── Dashboard.css
│   │   ├── App.jsx                  # Main app with tab navigation
│   │   ├── App.css
│   │   ├── main.jsx                 # React entry point
│   │   └── index.css                # Global styles
│   ├── index.html                   # HTML template
│   ├── vite.config.js               # Vite configuration with API proxy
│   ├── package.json                 # Dependencies: react, react-dom, recharts, axios
│   └── public/                      # Static assets (empty)
│
├── README.md                        # Full documentation & API reference
├── .gitignore                       # Node modules, DB, env files
└── DEVELOPMENT_SUMMARY.md           # This file
```

---

## 🗄️ Database Schema

### Tables

#### 1. `categories`
Stores transaction categories with types.

```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK(type IN ('income', 'expense', 'savings', 'investment', 'transfer')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

**Pre-seeded Categories:**
- **Income:** Salary, Bonus, Freelance
- **Expense:** Food & Dining, Transportation, Utilities, Entertainment, Shopping, Healthcare, Education
- **Savings:** Emergency Fund, Vacation Fund
- **Investment:** NPS, EPF, Mutual Fund, AMD Stock
- **Transfer:** To NPS, To EPF, To Mutual Fund, To Savings Account, To Investment Account

#### 2. `transactions`
Stores all financial transactions.

```sql
CREATE TABLE transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL CHECK(type IN ('income', 'expense', 'savings', 'investment', 'transfer')),
  amount REAL NOT NULL,
  category_id INTEGER NOT NULL,
  date DATE NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories (id)
)
```

#### 3. `budgets`
Stores monthly budget limits per category.

```sql
CREATE TABLE budgets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL,
  limit_amount REAL NOT NULL,
  month TEXT NOT NULL,        -- Format: YYYY-MM
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories (id),
  UNIQUE(category_id, month)
)
```

---

## 🔌 Backend API Endpoints

### Base URL: `http://localhost:5000/api`

#### Transactions
- **GET** `/transactions` - List all transactions
  - Query params: `startDate`, `endDate`, `type`, `categoryId`
  - Response: Array of transaction objects with category_name
  
- **GET** `/transactions/:id` - Get single transaction
  
- **POST** `/transactions` - Create transaction
  - Body: `{ type, amount, categoryId, date, description }`
  - Returns: `{ id, message }`
  
- **PUT** `/transactions/:id` - Update transaction
  - Body: `{ type, amount, categoryId, date, description }`
  
- **DELETE** `/transactions/:id` - Delete transaction

#### Categories
- **GET** `/categories` - List all categories
  
- **GET** `/categories/type/:type` - Get categories by type (income/expense/savings/investment/transfer)
  
- **POST** `/categories` - Create custom category
  - Body: `{ name, type }`

#### Summary
- **GET** `/summary` - Get financial summary for date range
  - Query params: `startDate` (required), `endDate` (required)
  - Returns: `{ period, totals, byCategory, netWorth }`
  - Example: `/summary?startDate=2026-02-01&endDate=2026-02-28`
  
- **GET** `/summary/month/:month` - Get monthly summary
  - Params: `month` format YYYY-MM
  - Returns: `{ month, income, expense, savings, investment, netCash }`

#### Budgets
- **GET** `/budgets` - List all budgets
  
- **GET** `/budgets/:month` - Get budgets for specific month
  
- **POST** `/budgets` - Create or update budget
  - Body: `{ categoryId, limitAmount, month }`
  - Creates new or updates existing if (categoryId, month) pair exists
  
- **DELETE** `/budgets/:id` - Delete budget

---

## 🎨 Frontend Components

### App.jsx (Main Component)
- Tab-based navigation (Dashboard, Add Transaction, Transactions, Budgets)
- State management for refresh triggers
- Routes between main views

**Tabs:**
1. **Dashboard** - Analytics and charts
2. **Add Transaction** - Form to create transactions
3. **Transactions** - List with filters and delete
4. **Budgets** - Budget management

### Dashboard.jsx
**Features:**
- Summary cards showing Income, Expenses, Savings, Investment, Transfer, Net Worth
- Period selection (Month, Quarter, Year)
- Bar chart: Income vs Expenses vs Savings vs Investment vs Transfer
- Pie charts: Expense and Income category breakdowns
- Real-time calculations of net worth

**Chart Libraries:**
- BarChart, PieChart from Recharts
- Responsive containers + Tooltips

### TransactionForm.jsx
**Features:**
- Type selector (Income, Expense, Savings, Investment, Transfer)
- Dynamic category dropdown filtered by type
- Amount input (decimal support)
- Date picker (defaults to today)
- Optional description
- Form validation
- Success/error messages
- Calls `onTransactionAdded` callback to refresh parent

### TransactionList.jsx
**Features:**
- Table display of transactions
- Filters: Date range (start/date), Type
- Color-coded transaction types
- Amount display with +/- prefix
- Delete buttons with confirmation
- Responsive table with mobile collapsing
- Currency formatting ($)

### BudgetTracker.jsx
**Features:**
- Add budget form (Category, Limit Amount, Month)
- List of budgets with:
  - Category name and month
  - Current spending vs limit
  - Progress bar with percentage
  - Over-budget warnings (red styling)
  - Delete buttons
- Fetches current month transactions to calculate spending
- Creates or updates budget (upsert logic)

---

## 🎯 Key Implementation Details

### State Management
- Local component state using `useState`
- Refresh trigger pattern: Parent component increments `refreshTrigger`, passed to children
- Children use `useEffect` with `refreshTrigger` dependency to refetch

### API Integration
- **Axios** for HTTP requests
- Vite proxy setup redirects `/api` to `http://localhost:5000`
- Automatic error handling with try-catch
- Response data parsing and display

### Database Initialization
- `db.js` creates tables on server startup
- Categories are pre-inserted with `INSERT OR IGNORE`
- Promises used for async database operations

### Styling Approach
- CSS Modules (one CSS file per component) + Global styles
- Gradient backgrounds: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`
- Responsive breakpoints: 768px (mobile), 1024px (tablet)
- Color scheme:
  - Income: #10b981 (green)
  - Expense: #ef4444 (red)
  - Savings: #f59e0b (amber)
  - Investment: #3b82f6 (blue)
  - Transfer: #8b5cf6 (purple)
  - Primary: #667eea (purple)

### Form Validation
- Required field checks before submission
- Type conversion for numeric inputs
- User feedback via success/error messages
- Loading states on buttons

---

## 🚀 Running the Application

### Prerequisites
- Node.js (LTS version) installed
- Port 3000 (frontend) and 5000 (backend) available

### Backend Setup
```bash
cd d:\projects\expense_tracker\backend
npm install
npm start                  # Server runs on http://localhost:5000
# OR
npm run dev               # With nodemon for auto-reload
```

### Frontend Setup (New Terminal)
```bash
cd d:\projects\expense_tracker\frontend
npm install
npm run dev               # Server runs on http://localhost:3000
```

### Access Application
Open browser: **http://localhost:3000**

---

## ✅ Features Implemented

### Dashboard
- [x] Net worth calculation
- [x] Summary cards (Income, Expenses, Savings, Investment, Transfer)
- [x] Income vs Expense vs Savings vs Investment vs Transfer bar chart
- [x] Expense breakdown pie chart
- [x] Income breakdown pie chart
- [x] Period selection (Month, Quarter, Year)

### Transaction Management
- [x] Add transactions (income, expense, savings, investment, transfer)
- [x] View all transactions in table format
- [x] Filter by date range
- [x] Filter by transaction type
- [x] Delete transactions
- [x] Display category names
- [x] Color-coded transaction types

### Budget Tracking
- [x] Create budgets by category and month
- [x] View all budgets
- [x] Calculate current spending vs limit
- [x] Progress bar visualization
- [x] Over-budget warnings
- [x] Delete budgets
- [x] Update budgets (upsert)

### Database
- [x] SQLite schema with 3 tables
- [x] 15 pre-seeded categories
- [x] Foreign key relationships
- [x] Date-based filtering
- [x] Unique constraints on budgets

### API
- [x] All CRUD operations
- [x] Filter parameters
- [x] Error handling
- [x] CORS enabled

### Frontend
- [x] React components with hooks
- [x] Responsive design (mobile, tablet, desktop)
- [x] Navigation tabs
- [x] Form validation
- [x] Axios API integration
- [x] Recharts visualizations

---

## 🔄 Data Flow Example

### Adding a Transaction
1. User fills TransactionForm with: type=`expense`, amount=`50`, category=`Food & Dining`, date=`2026-02-13`
2. Form validates and calls `POST /api/transactions`
3. Backend inserts into `transactions` table
4. Component sets success message
5. Calls `onTransactionAdded()` callback
6. Parent component increments `refreshTrigger`
7. TransactionList & Dashboard re-fetch updated data
8. UI updates with new transaction

### Calculating Net Worth
1. Dashboard calls `GET /api/summary?startDate=2026-02-01&endDate=2026-02-28`
2. Backend runs SQL aggregations by type
3. Returns: `{ totals: { income: 5000, expense: 1200, savings: 500, investment: 300 }, ... }`
4. Frontend calculates: `netWorth = income - expense + savings + investment = 4600`
5. Displays in summary card with green color (positive)

### Recording Salary to Investment Transfer
1. User receives salary: `POST /api/transactions` → Transaction(type=income, amount=5000, category='Salary', date='2026-02-13')
2. User transfers to NPS: `POST /api/transactions` → Transaction(type=transfer, amount=2000, category='To NPS', date='2026-02-13')
3. Dashboard totals: { income: 5000, transfer: 2000 }
4. Available liquid cash = income - transfer = 5000 - 2000 = 3000
5. Chart displays Transfer as separate bar showing financial movements

---

## 📝 Dependencies

### Backend (package.json)
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "sqlite3": "^5.1.6",
    "cors": "^2.8.5",
    "body-parser": "^1.20.2"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

### Frontend (package.json)
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "recharts": "^2.10.0",
    "axios": "^1.6.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0"
  }
}
```

---

## 🎓 Learning Points

- **React Hooks:** `useState`, `useEffect` for state and lifecycle
- **Axios:** HTTP requests with error handling
- **Express.js:** REST API routing, middleware, CORS
- **SQLite:** Database schema, foreign keys, aggregations
- **Recharts:** Bar charts, pie charts, responsive containers
- **Responsive Design:** CSS Grid, Flexbox, media queries
- **State Management:** Refresh patterns for child-parent communication

---

## 🔮 Future Enhancements

- User authentication & multi-user support
- CSV/PDF export functionality
- Recurring transactions
- Goal tracking
- Email notifications for budget alerts
- Dark mode toggle
- Mobile app (React Native)
- Cloud synchronization
- Transaction categorization AI
- Expense forecasting

---

## 📞 File Reference Guide

| File | Purpose |
|------|---------|
| `backend/server.js` | Express server entry point |
| `backend/db/db.js` | Database initialization & query helpers |
| `backend/routes/*.js` | API endpoint handlers |
| `frontend/src/App.jsx` | Main app component with navigation |
| `frontend/src/pages/Dashboard.jsx` | Analytics dashboard |
| `frontend/src/components/TransactionForm.jsx` | Add transaction form |
| `frontend/src/components/TransactionList.jsx` | Transaction table + filters |
| `frontend/src/components/BudgetTracker.jsx` | Budget management |
| `README.md` | User documentation |

---

**Last Updated:** February 13, 2026  
**Status:** ✅ Fully Functional & Ready for Production
