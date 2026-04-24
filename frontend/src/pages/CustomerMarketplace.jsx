import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

// Star rating component
function StarRating({ value, onChange, size = 'md' }) {
  const [hovered, setHovered] = useState(0)
  const sz = size === 'lg' ? 'text-3xl' : 'text-xl'
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          onClick={() => onChange && onChange(star)}
          onMouseEnter={() => onChange && setHovered(star)}
          onMouseLeave={() => onChange && setHovered(0)}
          className={`${sz} transition-transform duration-100 ${onChange ? 'cursor-pointer hover:scale-125' : 'cursor-default'}`}
        >
          <span style={{
            color: star <= (hovered || value) ? '#f59e0b' : '#d1d5db',
            textShadow: star <= (hovered || value) ? '0 0 8px rgba(245,158,11,0.4)' : 'none'
          }}>★</span>
        </button>
      ))}
    </div>
  )
}

// Sentiment badge
function SentimentBadge({ label }) {
  if (!label) return null
  const map = {
    positive: { bg: '#dcfce7', color: '#15803d', emoji: '😊' },
    neutral:  { bg: '#fef9c3', color: '#854d0e', emoji: '😐' },
    negative: { bg: '#fee2e2', color: '#991b1b', emoji: '😞' },
  }
  const s = map[label] || map.neutral
  return (
    <span style={{ background: s.bg, color: s.color }}
      className="text-xs font-semibold px-2 py-0.5 rounded-full">
      {s.emoji} {label}
    </span>
  )
}

// Product card image placeholder with gradient
function ProductImage({ name, category }) {
  const gradients = [
    'from-blue-400 to-indigo-600',
    'from-purple-400 to-pink-600',
    'from-emerald-400 to-teal-600',
    'from-orange-400 to-red-500',
    'from-yellow-400 to-orange-500',
    'from-cyan-400 to-blue-500',
  ]
  const idx = (name?.charCodeAt(0) || 0) % gradients.length
  const emoji = { Electronics: '🎧', Clothing: '👕', Food: '🍕', Books: '📚', Sports: '⚽', Beauty: '💄' }
  return (
    <div className={`w-full h-48 bg-gradient-to-br ${gradients[idx]} flex flex-col items-center justify-center`}>
      <span className="text-5xl mb-2">{emoji[category] || '📦'}</span>
      <span className="text-white text-xs font-medium opacity-75">{category || 'Product'}</span>
    </div>
  )
}

export default function CustomerMarketplace() {
  const { user, logout } = useAuth()
  const [products, setProducts] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [feedbackMap, setFeedbackMap] = useState({})
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ rating: 5, review_text: '' })
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [myFeedback, setMyFeedback] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/api/v1/products/all')
      .then(res => {
        setProducts(res.data)
        setFiltered(res.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    let result = [...products]
    if (search) {
      result = result.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.description || '').toLowerCase().includes(search.toLowerCase()) ||
        (p.category || '').toLowerCase().includes(search.toLowerCase())
      )
    }
    if (sortBy === 'name') result.sort((a, b) => a.name.localeCompare(b.name))
    else if (sortBy === 'newest') result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    setFiltered(result)
  }, [search, sortBy, products])

  const openFeedback = (product) => {
    setSelectedProduct(product)
    setForm({ rating: 5, review_text: '' })
    setSuccess(false)
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.review_text.trim()) return
    setSubmitting(true)
    try {
      await api.post('/api/v1/feedback/', {
        product_id: selectedProduct.id,
        rating: form.rating,
        review_text: form.review_text
      })
      setSuccess(true)
      setMyFeedback(prev => ({ ...prev, [selectedProduct.id]: true }))
      setTimeout(() => setShowModal(false), 2000)
    } catch (err) {
      alert(err.response?.data?.detail || 'Failed to submit. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen" style={{ background: '#f8faff', fontFamily: "'DM Sans', sans-serif" }}>

      {/* Google Font */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@700&display=swap');
        * { font-family: 'DM Sans', sans-serif; }
        .playfair { font-family: 'Playfair Display', serif; }
        .card-hover { transition: all 0.25s cubic-bezier(0.4,0,0.2,1); }
        .card-hover:hover { transform: translateY(-6px); box-shadow: 0 20px 40px rgba(37,99,235,0.12); }
        .btn-primary { background: linear-gradient(135deg, #2563eb, #1d4ed8); transition: all 0.2s; }
        .btn-primary:hover { background: linear-gradient(135deg, #1d4ed8, #1e40af); transform: translateY(-1px); box-shadow: 0 8px 20px rgba(37,99,235,0.35); }
        .search-bar:focus { box-shadow: 0 0 0 3px rgba(37,99,235,0.15); }
        .modal-bg { animation: fadeIn 0.2s ease; }
        .modal-card { animation: slideUp 0.3s cubic-bezier(0.34,1.56,0.64,1); }
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUp { from { transform: translateY(40px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
        .tag { background: rgba(37,99,235,0.08); color: #2563eb; border-radius: 20px; padding: 2px 10px; font-size: 11px; font-weight: 600; }
      `}</style>

      {/* NAVBAR */}
      <nav style={{ background: 'white', borderBottom: '1px solid #e8efff' }} className="sticky top-0 z-40 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div style={{ background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 10 }}
              className="w-8 h-8 flex items-center justify-center">
              <span className="text-white text-sm font-bold">IL</span>
            </div>
            <span className="playfair text-xl font-bold" style={{ color: '#1e3a8a' }}>InsightLoop</span>
            <span className="tag ml-2">Marketplace</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div style={{ background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: '50%' }}
                className="w-7 h-7 flex items-center justify-center">
                <span className="text-white text-xs font-bold">{user?.email?.[0]?.toUpperCase()}</span>
              </div>
              <span className="text-sm text-gray-500 hidden md:block">{user?.email}</span>
            </div>
            <button onClick={logout}
              style={{ border: '1px solid #e5e7eb', borderRadius: 8 }}
              className="text-sm text-gray-600 px-4 py-1.5 hover:bg-gray-50 transition">
              Sign out
            </button>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <div style={{ background: 'linear-gradient(135deg, #eff6ff 0%, #f5f3ff 100%)', borderBottom: '1px solid #e0e7ff' }}
        className="px-6 py-10">
        <div className="max-w-6xl mx-auto">
          <h1 className="playfair text-4xl font-bold mb-2" style={{ color: '#1e3a8a' }}>
            Discover Products
          </h1>
          <p className="text-gray-500 mb-6">Share your experience and help others make better choices</p>

          {/* Search + Sort */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-lg">🔍</span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search products, categories..."
                className="search-bar w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white text-sm outline-none transition"
                style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
              />
            </div>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
              className="px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm outline-none cursor-pointer"
              style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
            >
              <option value="newest">Newest First</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>

          {/* Stats row */}
          <div className="flex gap-6 mt-5">
            <div className="text-center">
              <p className="text-2xl font-bold" style={{ color: '#2563eb' }}>{products.length}</p>
              <p className="text-xs text-gray-400">Products</p>
            </div>
            <div style={{ width: 1, background: '#e0e7ff' }} />
            <div className="text-center">
              <p className="text-2xl font-bold" style={{ color: '#7c3aed' }}>{Object.keys(myFeedback).length}</p>
              <p className="text-xs text-gray-400">Reviews Given</p>
            </div>
            <div style={{ width: 1, background: '#e0e7ff' }} />
            <div className="text-center">
              <p className="text-2xl font-bold" style={{ color: '#059669' }}>{filtered.length}</p>
              <p className="text-xs text-gray-400">Showing</p>
            </div>
          </div>
        </div>
      </div>

      {/* PRODUCTS GRID */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-full" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No products found</h3>
            <p className="text-gray-400 text-sm">
              {search ? `No results for "${search}"` : 'No products available yet.'}
            </p>
            {search && (
              <button onClick={() => setSearch('')}
                className="mt-4 text-blue-600 text-sm hover:underline">
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(product => (
              <div key={product.id}
                className="card-hover bg-white rounded-2xl overflow-hidden"
                style={{ border: '1px solid #e8efff', boxShadow: '0 2px 12px rgba(37,99,235,0.06)' }}>

                {/* Image */}
                <div className="relative overflow-hidden">
                  <ProductImage name={product.name} category={product.category} />
                  {product.category && (
                    <span className="absolute top-3 left-3 bg-white bg-opacity-90 backdrop-blur text-xs font-semibold px-3 py-1 rounded-full"
                      style={{ color: '#2563eb' }}>
                      {product.category}
                    </span>
                  )}
                  {myFeedback[product.id] && (
                    <span className="absolute top-3 right-3 bg-green-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      ✓ Reviewed
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-bold text-gray-900 text-base mb-1 leading-tight">{product.name}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed mb-4 line-clamp-2">
                    {product.description || 'No description provided.'}
                  </p>

                  <div className="flex items-center justify-between pt-3"
                    style={{ borderTop: '1px solid #f0f4ff' }}>
                    <div className="text-xs text-gray-400">
                      Added {new Date(product.created_at).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}
                    </div>
                    <button
                      onClick={() => openFeedback(product)}
                      className="btn-primary text-white text-xs font-semibold px-4 py-2 rounded-lg"
                      disabled={myFeedback[product.id]}
                      style={myFeedback[product.id] ? { background: '#d1fae5', color: '#065f46', cursor: 'default' } : {}}
                    >
                      {myFeedback[product.id] ? '✓ Reviewed' : '✍️ Give Feedback'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* FEEDBACK MODAL */}
      {showModal && selectedProduct && (
        <div className="modal-bg fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          style={{ background: 'rgba(15,23,42,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={e => e.target === e.currentTarget && setShowModal(false)}>

          <div className="modal-card bg-white rounded-2xl w-full max-w-md overflow-hidden"
            style={{ boxShadow: '0 40px 80px rgba(0,0,0,0.3)' }}>

            {/* Modal header */}
            <div style={{ background: 'linear-gradient(135deg, #eff6ff, #f5f3ff)', borderBottom: '1px solid #e0e7ff' }}
              className="px-6 py-4 flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-0.5">Writing a review for</p>
                <h2 className="text-lg font-bold text-gray-900">{selectedProduct.name}</h2>
                {selectedProduct.category && (
                  <span className="tag mt-1 inline-block">{selectedProduct.category}</span>
                )}
              </div>
              <button onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 text-xl leading-none mt-1">×</button>
            </div>

            {success ? (
              <div className="px-6 py-12 text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Thank you!</h3>
                <p className="text-gray-500 text-sm">Your feedback helps sellers improve their products.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">

                {/* Star rating */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">
                    How would you rate this product?
                  </label>
                  <div className="flex items-center gap-4">
                    <StarRating value={form.rating} onChange={r => setForm({...form, rating: r})} size="lg" />
                    <span className="text-sm font-medium text-gray-500">
                      {['','Poor','Fair','Good','Great','Excellent'][form.rating]}
                    </span>
                  </div>
                </div>

                {/* Review text */}
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">
                    Your Review
                  </label>
                  <textarea
                    value={form.review_text}
                    onChange={e => setForm({...form, review_text: e.target.value})}
                    placeholder="What did you like or dislike? How was your experience?"
                    rows={4}
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none resize-none transition"
                    style={{ background: '#f8faff' }}
                    onFocus={e => e.target.style.borderColor = '#2563eb'}
                    onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                  />
                  <p className="text-xs text-gray-400 mt-1 text-right">
                    {form.review_text.length} chars
                  </p>
                </div>

                {/* AI notice */}
                <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 10 }}
                  className="px-4 py-3 flex gap-2 items-start">
                  <span className="text-lg">🤖</span>
                  <p className="text-xs text-blue-700">
                    Your review will be analyzed by AI to extract sentiment and keywords, helping the seller improve their product.
                  </p>
                </div>

                <button type="submit" disabled={submitting}
                  className="btn-primary w-full text-white font-semibold py-3 rounded-xl text-sm disabled:opacity-50">
                  {submitting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin">⟳</span> Analyzing & Submitting...
                    </span>
                  ) : 'Submit Review'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
