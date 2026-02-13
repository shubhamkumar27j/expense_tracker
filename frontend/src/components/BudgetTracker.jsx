import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './BudgetTracker.css'

function BudgetTracker({ refreshTrigger }) {
  const [budgets, setBudgets] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    categoryId: '',
    limitAmount: '',
    month: new Date().toISOString().slice(0, 7)
  })
  const [currentMonthSpending, setCurrentMonthSpending] = useState({})

  useEffect(() => {
    fetchData()
  }, [refreshTrigger])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [budgetsRes, categoriesRes, transactionsRes] = await Promise.all([
        axios.get('/api/budgets'),
        axios.get('/api/categories'),
        axios.get('/api/transactions', {
          params: {
            startDate: new Date().toISOString().slice(0, 7) + '-01',
            endDate: new Date().toISOString().split('T')[0]
          }
        })
      ])

      setBudgets(budgetsRes.data)
      setCategories(categoriesRes.data)

      // Calculate spending by category for current month
      const spending = {}
      transactionsRes.data.forEach(t => {
        if (t.type === 'expense') {
          spending[t.category_id] = (spending[t.category_id] || 0) + t.amount
        }
      })
      setCurrentMonthSpending(spending)

      setError('')
    } catch (err) {
      setError('Failed to load budget data')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'limitAmount' ? parseFloat(value) || '' : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.categoryId || !formData.limitAmount) {
      setError('Please fill in all required fields')
      return
    }

    try {
      await axios.post('/api/budgets', formData)
      setSuccess('Budget created/updated successfully!')
      setFormData({
        categoryId: '',
        limitAmount: '',
        month: new Date().toISOString().slice(0, 7)
      })
      setShowForm(false)
      fetchData()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to create budget: ' + (err.response?.data?.error || err.message))
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return

    try {
      await axios.delete(`/api/budgets/${id}`)
      setSuccess('Budget deleted!')
      fetchData()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to delete budget')
    }
  }

  const getProgressPercentage = (spent, limit) => {
    return Math.min((spent / limit) * 100, 100)
  }

  const isOverBudget = (spent, limit) => {
    return spent > limit
  }

  if (loading) {
    return <div className="budget-tracker loading">Loading budgets...</div>
  }

  const expenseCategories = categories.filter(c => c.type === 'expense')

  return (
    <div className="budget-tracker">
      <div className="budget-header">
        <h2>Budget Tracker</h2>
        <button 
          className="add-budget-btn"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? '✕ Cancel' : '+ Add Budget'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {showForm && (
        <form onSubmit={handleSubmit} className="budget-form">
          <div className="form-group">
            <label htmlFor="categoryId">Category *</label>
            <select 
              id="categoryId"
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              required
            >
              <option value="">Select a category</option>
              {expenseCategories.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="limitAmount">Budget Limit *</label>
            <input 
              id="limitAmount"
              type="number"
              name="limitAmount"
              value={formData.limitAmount}
              onChange={handleChange}
              placeholder="0.00"
              step="0.01"
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="month">Month *</label>
            <input 
              id="month"
              type="month"
              name="month"
              value={formData.month}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="submit-btn">Set Budget</button>
        </form>
      )}

      {budgets.length === 0 ? (
        <div className="empty">No budgets set. Create one to track your spending!</div>
      ) : (
        <div className="budget-list">
          {budgets.map(budget => {
            const spent = currentMonthSpending[budget.category_id] || 0
            const percentage = getProgressPercentage(spent, budget.limit_amount)
            const over = isOverBudget(spent, budget.limit_amount)

            return (
              <div key={budget.id} className={`budget-item ${over ? 'over' : ''}`}>
                <div className="budget-info">
                  <div className="budget-header-item">
                    <h4>{budget.category_name}</h4>
                    <span className="budget-month">{budget.month}</span>
                  </div>
                  <div className="budget-amount">
                    <span className="spent">${spent.toFixed(2)}</span>
                    <span className="divider">/</span>
                    <span className="limit">${budget.limit_amount.toFixed(2)}</span>
                  </div>
                </div>

                <div className="progress-section">
                  <div className="progress-bar">
                    <div 
                      className={`progress-fill ${over ? 'over-budget' : ''}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className={`percentage ${over ? 'over' : ''}`}>
                    {percentage.toFixed(0)}%
                  </span>
                </div>

                {over && (
                  <div className="budget-warning">
                    ⚠️ Over budget by ${(spent - budget.limit_amount).toFixed(2)}
                  </div>
                )}

                <button 
                  className="delete-btn"
                  onClick={() => handleDelete(budget.id)}
                  title="Delete budget"
                >
                  🗑️
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default BudgetTracker
