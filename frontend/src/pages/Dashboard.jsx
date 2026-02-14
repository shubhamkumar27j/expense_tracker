import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts'
import './Dashboard.css'

function Dashboard({ refreshTrigger }) {
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [period, setPeriod] = useState('month')

  useEffect(() => {
    fetchDashboardData()
  }, [refreshTrigger, period])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      let startDate, endDate

      if (period === 'month') {
        const today = new Date()
        const first = new Date(today.getFullYear(), today.getMonth(), 1)
        startDate = first.toISOString().split('T')[0]
        endDate = today.toISOString().split('T')[0]
      } else if (period === 'quarter') {
        const today = new Date()
        const quarter = Math.floor(today.getMonth() / 3)
        const first = new Date(today.getFullYear(), quarter * 3, 1)
        startDate = first.toISOString().split('T')[0]
        endDate = today.toISOString().split('T')[0]
      } else if (period === 'year') {
        const today = new Date()
        const first = new Date(today.getFullYear(), 0, 1)
        startDate = first.toISOString().split('T')[0]
        endDate = today.toISOString().split('T')[0]
      }

      const response = await axios.get('/api/summary', {
        params: { startDate, endDate }
      })

      setDashboardData(response.data)
      setError('')
    } catch (err) {
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="dashboard loading">Loading dashboard...</div>
  }

  if (error) {
    return <div className="dashboard error">{error}</div>
  }

  const data = dashboardData || {}
  const totals = data.totals || {}
  const byCategory = data.byCategory || []
  const netWorth = data.netWorth || 0

  // Prepare pie chart data
  const expenseData = byCategory
    .filter(c => c.type === 'expense')
    .sort((a, b) => b.total - a.total)
    .slice(0, 10)

  const incomeData = byCategory
    .filter(c => c.type === 'income')
    .sort((a, b) => b.total - a.total)

  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe', '#43e97b', '#fa709a', '#fee140', '#30cfd0', '#330867']

  const summaryCards = [
    { label: 'Income', value: totals.income || 0, color: '#10b981' },
    { label: 'Expenses', value: totals.expense || 0, color: '#ef4444' },
    { label: 'Savings', value: totals.savings || 0, color: '#f59e0b' },
    { label: 'Investment', value: totals.investment || 0, color: '#3b82f6' },
    { label: 'Transfer', value: totals.transfer || 0, color: '#8b5cf6' },
  ]

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Financial Dashboard</h2>
        <div className="period-buttons">
          <button 
            className={`period-btn ${period === 'month' ? 'active' : ''}`}
            onClick={() => setPeriod('month')}
          >
            Month
          </button>
          <button 
            className={`period-btn ${period === 'quarter' ? 'active' : ''}`}
            onClick={() => setPeriod('quarter')}
          >
            Quarter
          </button>
          <button 
            className={`period-btn ${period === 'year' ? 'active' : ''}`}
            onClick={() => setPeriod('year')}
          >
            Year
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="summary-cards">
        {summaryCards.map((card, idx) => (
          <div key={idx} className="summary-card">
            <h4>{card.label}</h4>
            <p style={{ color: card.color }}>${card.value.toFixed(2)}</p>
          </div>
        ))}
        <div className="summary-card net-worth">
          <h4>Net Worth</h4>
          <p style={{ color: netWorth >= 0 ? '#10b981' : '#ef4444' }}>
            ${netWorth.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="charts-row">
        <div className="chart-container">
          <h3>Income vs Expenses</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[
              {
                name: 'Amount',
                Income: totals.income || 0,
                Expenses: totals.expense || 0,
                Savings: totals.savings || 0,
                Investment: totals.investment || 0,
                Transfer: totals.transfer || 0
              }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Income" fill="#10b981" />
              <Bar dataKey="Expenses" fill="#ef4444" />
              <Bar dataKey="Savings" fill="#f59e0b" />
              <Bar dataKey="Investment" fill="#3b82f6" />
              <Bar dataKey="Transfer" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="charts-row">
        {expenseData.length > 0 && (
          <div className="chart-container">
            <h3>Expense Breakdown</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={expenseData}
                  dataKey="total"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {expenseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {incomeData.length > 0 && (
          <div className="chart-container">
            <h3>Income Breakdown</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={incomeData}
                  dataKey="total"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {incomeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${value.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
