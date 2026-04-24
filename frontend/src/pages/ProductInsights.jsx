import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import api from '../api/axios'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts'

const COLORS = { positive: '#22c55e', neutral: '#f59e0b', negative: '#ef4444' }

export default function ProductInsights() {
  const { id } = useParams()
  const [insights, setInsights] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get(`/api/v1/insights/product/${id}`),
      api.get(`/api/v1/insights/product/${id}/recent?limit=10`)
    ]).then(([insRes, recRes]) => {
      setInsights(insRes.data)
      setRecent(recRes.data.feedbacks)
    }).finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="min-h-screen bg-gray-50"><Navbar />
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-400">Loading insights...</p>
      </div>
    </div>
  )

  const sentimentData = insights ? [
    { name: 'Positive', value: insights.sentiment_breakdown.positive },
    { name: 'Neutral', value: insights.sentiment_breakdown.neutral },
    { name: 'Negative', value: insights.sentiment_breakdown.negative },
  ] : []

  const ratingData = insights ? Object.entries(insights.rating_distribution).map(([k, v]) => ({
    rating: `${k}★`, count: v
  })) : []

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">{insights?.product_name}</h1>
        <p className="text-gray-500 text-sm mb-8">Product insights & feedback analysis</p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-xs text-gray-400 mb-1">Total Feedback</p>
            <p className="text-3xl font-bold text-gray-900">{insights?.total_feedback}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-xs text-gray-400 mb-1">Average Rating</p>
            <p className="text-3xl font-bold text-gray-900">
              {insights?.average_rating?.toFixed(1)}<span className="text-lg text-gray-400">/5</span>
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-xs text-gray-400 mb-1">Top Keywords</p>
            <div className="flex flex-wrap gap-1 mt-1">
              {insights?.top_keywords?.slice(0, 3).map(kw => (
                <span key={kw} className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full">{kw}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Sentiment Breakdown</h2>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={sentimentData} dataKey="value" cx="50%" cy="50%" outerRadius={75}
                  label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}>
                  {sentimentData.map(entry => (
                    <Cell key={entry.name} fill={COLORS[entry.name.toLowerCase()]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-4">Rating Distribution</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={ratingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="rating" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Feedback */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-700">Recent Feedback</h2>
          </div>
          {recent.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No feedback yet</p>
          ) : (
            <div className="divide-y divide-gray-50">
              {recent.map(fb => (
                <div key={fb.id} className="px-6 py-4">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-yellow-400 text-sm">{'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        fb.sentiment_label === 'positive' ? 'bg-green-100 text-green-700' :
                        fb.sentiment_label === 'negative' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {fb.sentiment_label || 'unanalyzed'}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(fb.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{fb.review_text}</p>
                  {fb.keywords && (
                    <p className="text-xs text-gray-400 mt-1">Keywords: {fb.keywords}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}