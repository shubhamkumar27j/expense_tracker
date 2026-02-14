import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './TransactionList.css'

function TransactionList({ refreshTrigger, onTransactionDeleted }) {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({
    startDate: getMonthStart(),
    endDate: new Date().toISOString().split('T')[0],
    type: ''
  })

  function getMonthStart() {
    const today = new Date()
    const first = new Date(today.getFullYear(), today.getMonth(), 1)
    return first.toISOString().split('T')[0]
  }

  useEffect(() => {
    fetchTransactions()
  }, [refreshTrigger, filters])

  const fetchTransactions = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.startDate) params.append('startDate', filters.startDate)
      if (filters.endDate) params.append('endDate', filters.endDate)
      if (filters.type) params.append('type', filters.type)

      const response = await axios.get(`/api/transactions?${params}`)
      setTransactions(response.data)
      setError('')
    } catch (err) {
      setError('Failed to load transactions')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) {
      return
    }

    try {
      await axios.delete(`/api/transactions/${id}`)
      onTransactionDeleted()
    } catch (err) {
      setError('Failed to delete transaction')
    }
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({ ...prev, [name]: value }))
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'income': return '#10b981'
      case 'expense': return '#ef4444'
      case 'savings': return '#f59e0b'
      case 'investment': return '#3b82f6'
      case 'transfer': return '#8b5cf6'
      default: return '#6b7280'
    }
  }

  return (
    <div className="transaction-list-container">
      <h2>Transactions</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="filters">
        <input 
          type="date"
          name="startDate"
          value={filters.startDate}
          onChange={handleFilterChange}
          className="filter-input"
        />
        <input 
          type="date"
          name="endDate"
          value={filters.endDate}
          onChange={handleFilterChange}
          className="filter-input"
        />
        <select 
          name="type"
          value={filters.type}
          onChange={handleFilterChange}
          className="filter-input"
        >
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
          <option value="savings">Savings</option>
          <option value="investment">Investment</option>
          <option value="transfer">Transfer</option>
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading transactions...</div>
      ) : transactions.length === 0 ? (
        <div className="empty">No transactions found</div>
      ) : (
        <div className="table-responsive">
          <table className="transaction-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Description</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map(transaction => (
                <tr key={transaction.id}>
                  <td>{new Date(transaction.date).toLocaleDateString()}</td>
                  <td>{transaction.category_name}</td>
                  <td>
                    <span 
                      className="type-badge"
                      style={{ color: getTypeColor(transaction.type) }}
                    >
                      {transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                    </span>
                  </td>
                  <td className="amount" style={{ color: getTypeColor(transaction.type) }}>
                    {transaction.type === 'expense' ? '-' : '+'}${transaction.amount.toFixed(2)}
                  </td>
                  <td>{transaction.description || '-'}</td>
                  <td>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDelete(transaction.id)}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default TransactionList
