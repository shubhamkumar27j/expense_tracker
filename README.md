# Expense Tracker

A full-stack web application for tracking income, expenses, savings, investments, and transfers with visual dashboards and budget management.

## Features

- 📊 **Dashboard** - View net worth, income vs expenses, category breakdown with charts
- 💳 **Transaction Management** - Add, view, delete income, expense, savings, investment, and transfer transactions
- 📈 **Budget Tracking** - Set and monitor spending budgets by category with progress bars
- 📅 **Date Filtering** - Filter transactions by date range and type
- 📱 **Responsive Design** - Works on desktop and mobile devices
- 💾 **SQLite Database** - Lightweight, file-based database

## Tech Stack

- **Frontend:** React 18 + Vite + Recharts (for charts)
- **Backend:** Node.js + Express
- **Database:** SQLite3
- **Styling:** CSS3

## Project Structure

```
expense_tracker/
├── backend/
│   ├── db/
│   │   └── db.js                 # Database initialization and queries
│   ├── routes/
│   │   ├── transactions.js       # Transaction CRUD endpoints
│   │   ├── categories.js         # Category management
│   │   ├── summary.js            # Summary and analytics
│   │   └── budgets.js            # Budget management
│   ├── server.js                 # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TransactionForm.jsx
│   │   │   ├── TransactionList.jsx
│   │   │   └── BudgetTracker.jsx
│   │   ├── pages/
│   │   │   └── Dashboard.jsx
│   │   ├── App.jsx               # Main app component
│   │   ├── main.jsx              # Entry point
│   │   └── index.css             # Global styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── .gitignore
```

## Setup Instructions

### Backend Setup

```bash
cd backend
npm install
npm start          # Runs on http://localhost:5000
```

Or for development with auto-reload:
```bash
npm run dev         # Uses nodemon
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev         # Runs on http://localhost:3000
```

The frontend is configured to proxy API calls to `http://localhost:5000/api`.

## Usage

1. **Dashboard** - Overview of your finances with charts and net worth calculation
2. **Add Transaction** - Submit income, expenses, savings, or investments
3. **View Transactions** - See all transactions with date and category filters
4. **Budget Tracking** - Set monthly/yearly budgets and monitor spending
5. **Charts** - Visual representation of income/expense breakdown

## Default Categories

### Income
- Salary
- Bonus
- Freelance

### Expenses
- Food & Dining
- Transportation
- Utilities
- Entertainment
- Shopping
- Healthcare
- Education

### Savings
- Emergency Fund
- Vacation Fund

### Investments
- NPS
- EPF
- Mutual Fund
- AMD Stock

### Transfer
- To NPS
- To EPF
- To Mutual Fund
- To Savings Account
- To Investment Account

## API Endpoints

### Transactions
- `GET /api/transactions` - List transactions (filters: startDate, endDate, type, categoryId)
- `GET /api/transactions/:id` - Get transaction details
- `POST /api/transactions` - Create transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Categories
- `GET /api/categories` - List all categories
- `GET /api/categories/type/:type` - Get categories by type
- `POST /api/categories` - Create custom category

### Summary
- `GET /api/summary` - Get summary for date range (params: startDate, endDate)
- `GET /api/summary/month/:month` - Get monthly summary

### Budgets
- `GET /api/budgets` - List all budgets
- `GET /api/budgets/:month` - Get budgets for specific month
- `POST /api/budgets` - Create/update budget
- `DELETE /api/budgets/:id` - Delete budget

## Data Persistence

The SQLite database file (`expense_tracker.db`) is automatically created in the `backend/db/` directory on first run.

## Future Enhancements

- User authentication and multi-user support
- Data export to CSV/PDF
- Recurring transactions
- Goal tracking
- Notifications and alerts
- Dark mode
- Mobile app
- Cloud sync

## License

MIT
