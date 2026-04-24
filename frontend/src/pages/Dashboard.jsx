import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../api/axios'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts'

const SENTIMENT_COLORS = {
  positive: '#22c55e',
  neutral: '#f59e0b',
  negative: '#ef4444'
}

export default function Dashboard() {
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/api/v1/insights/seller/overview')
      .then(res => setOverview(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">Loading dashboard...</p>
      </div>
    </div>
  )

  const sentimentData = overview ? [
    { name: 'Positive', value: overview.overall_sentiment.positive },
    { name: 'Neutral', value: overview.overall_sentiment.neutral },
    { name: 'Negative', value: overview.overall_sentiment.negative },
  ] : []

  const ratingData = overview?.products_summary?.map(p => ({
    name: p.product_name.length > 12 ? p.product_name.slice(0, 12) + '…' : p.product_name,
    rating: p.average_rating,
    feedback: p.feedback_count
  })) || []

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Dashboard</h1>
        <p className="text-gray-500 text-sm mb-8">Overview of your products and feedback</p>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <p className="text-sm text-gray-500 mb-1">Total Products</p>
            <p className="text-3xl font-bold text-gray-900">{overview?.total_products ?? 0}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <p className="text-sm text-gray-500 mb-1">Total Feedback</p>
            <p className="text-3xl font-bold text-gray-900">{overview?.total_feedback_received ?? 0}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <p className="text-sm text-gray-500 mb-1">Average Rating</p>
            <p className="text-3xl font-bold text-gray-900">
              {overview?.overall_average_rating ? overview.overall_average_rating.toFixed(1) : '—'}
              <span className="text-lg text-gray-400">/5</span>
            </p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Sentiment Pie */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Overall Sentiment</h2>
            {sentimentData.every(d => d.value === 0) ? (
              <p className="text-gray-400 text-sm text-center py-8">No feedback yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={sentimentData} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}`}>
                    {sentimentData.map((entry) => (
                      <Cell key={entry.name} fill={SENTIMENT_COLORS[entry.name.toLowerCase()]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Rating Bar */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Avg Rating by Product</h2>
            {ratingData.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-8">No products yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={ratingData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="rating" fill="#2563eb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700">Products Summary</h2>
            <button
              onClick={() => navigate('/products')}
              className="text-sm text-blue-600 hover:underline"
            >
              Manage products →
            </button>
          </div>
          {overview?.products_summary?.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">
              No products yet.{' '}
              <button onClick={() => navigate('/products')} className="text-blue-600 hover:underline">
                Add your first product
              </button>
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs border-b border-gray-100">
                  <th className="px-6 py-3 font-medium">Product</th>
                  <th className="px-6 py-3 font-medium">Feedback</th>
                  <th className="px-6 py-3 font-medium">Avg Rating</th>
                  <th className="px-6 py-3 font-medium">Sentiment</th>
                  <th className="px-6 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {overview?.products_summary?.map((p) => (
                  <tr key={p.product_id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{p.product_name}</td>
                    <td className="px-6 py-4 text-gray-500">{p.feedback_count}</td>
                    <td className="px-6 py-4 text-gray-900">{p.average_rating.toFixed(1)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        p.dominant_sentiment === 'positive' ? 'bg-green-100 text-green-700' :
                        p.dominant_sentiment === 'negative' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {p.dominant_sentiment}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => navigate(`/products/${p.product_id}`)}
                        className="text-blue-600 hover:underline text-xs"
                      >
                        View insights →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}