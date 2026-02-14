import React, { useState } from 'react'
import axios from 'axios'
import './TransactionForm.css'

function TransactionForm({ onTransactionAdded }) {
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    categoryId: '',
    date: new Date().toISOString().split('T')[0],
    description: ''
  })

  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  React.useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/api/categories')
      setCategories(response.data)
      // Set default category for selected type
      const typeCategories = response.data.filter(c => c.type === 'expense')
      if (typeCategories.length > 0 && !formData.categoryId) {
        setFormData(prev => ({ ...prev, categoryId: typeCategories[0].id }))
      }
    } catch (err) {
      setError('Failed to load categories')
    }
  }

  const handleTypeChange = (e) => {
    const newType = e.target.value
    setFormData(prev => ({ ...prev, type: newType, categoryId: '' }))
    
    const typeCategories = categories.filter(c => c.type === newType)
    if (typeCategories.length > 0) {
      setFormData(prev => ({ ...prev, categoryId: typeCategories[0].id }))
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'amount' ? parseFloat(value) || '' : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.categoryId || !formData.amount) {
      setError('Please fill in all required fields')
      return
    }

    setLoading(true)
    try {
      await axios.post('/api/transactions', formData)
      setSuccess('Transaction added successfully!')
      setFormData({
        type: 'expense',
        amount: '',
        categoryId: '',
        date: new Date().toISOString().split('T')[0],
        description: ''
      })
      onTransactionAdded()
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to add transaction: ' + (err.response?.data?.error || err.message))
    } finally {
      setLoading(false)
    }
  }

  const filteredCategories = categories.filter(c => c.type === formData.type)

  return (
    <div className="transaction-form-container">
      <h2>Add New Transaction</h2>
      
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <form onSubmit={handleSubmit} className="transaction-form">
        <div className="form-group">
          <label htmlFor="type">Transaction Type *</label>
          <select 
            id="type"
            name="type" 
            value={formData.type} 
            onChange={handleTypeChange}
            required
          >
            <option value="income">Income</option>
            <option value="expense">Expense</option>
            <option value="savings">Savings</option>
            <option value="investment">Investment</option>
            <option value="transfer">Transfer</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="amount">Amount *</label>
          <input 
            id="amount"
            type="number" 
            name="amount" 
            value={formData.amount}
            onChange={handleChange}
            placeholder="0.00"
            step="0.01"
            min="0"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">Category *</label>
          <select 
            id="category"
            name="categoryId" 
            value={formData.categoryId}
            onChange={handleChange}
            required
          >
            <option value="">Select a category</option>
            {filteredCategories.map(cat => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="date">Date *</label>
          <input 
            id="date"
            type="date" 
            name="date" 
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <input 
            id="description"
            type="text" 
            name="description" 
            value={formData.description}
            onChange={handleChange}
            placeholder="Optional description"
          />
        </div>

        <button type="submit" disabled={loading} className="submit-btn">
          {loading ? 'Adding...' : 'Add Transaction'}
        </button>
      </form>
    </div>
  )
}

export default TransactionForm
