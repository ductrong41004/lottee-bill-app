import { useEffect, useMemo, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db, col } from '../firebase'
import { getISOWeek, formatDateStr, formatMoney, getWeekDateRange } from '../utils/date'
import { Link } from 'react-router-dom'

export default function AdminDashboard() {
  const [weekBills, setWeekBills] = useState([])
  const [bossDebts, setBossDebts] = useState([])
  const today = useMemo(() => formatDateStr(), [])
  const { week, year } = useMemo(() => getISOWeek(), [])
  const weekRange = useMemo(() => getWeekDateRange(week, year), [week, year])

  useEffect(() => {
    const q = query(collection(db, col('bills')), where('week', '==', week), where('year', '==', year))
    return onSnapshot(q, (snap) => {
      setWeekBills(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
  }, [week, year])

  useEffect(() => {
    const q = query(collection(db, col('boss_debts')), where('week', '==', week), where('year', '==', year))
    return onSnapshot(q, (snap) => {
      setBossDebts(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
  }, [week, year])

  const todayBills = weekBills.filter((b) => b.dateStr === today)
  const t10 = weekBills.filter((b) => b.amount === 10000).length
  const t15 = weekBills.filter((b) => b.amount === 15000).length
  const unpaidTotal = weekBills.filter((b) => b.status !== 'paid').reduce((s, b) => s + b.amount, 0)
  const todayUnpaid = todayBills.filter((b) => b.status !== 'paid').reduce((s, b) => s + b.amount, 0)
  const bossUnpaidTotal = bossDebts.filter((d) => d.status !== 'paid').reduce((s, d) => s + (d.amount || 0), 0)

  return (
    <div className="page">
      {/* VIP Command Hero Banner */}
      <div className="vip-hero">
        <div className="vip-hero-inner">
          <div>
            <div className="vip-hero-badge">
              <span className="navbar-status-dot" />
              Trung Tâm Điều Hành · Tuần {week}/{year}
            </div>
            <h2>Tổng quan hoạt động GO SHIP</h2>
            <p>Chu kỳ tuần: {weekRange.from} – {weekRange.to} · Cập nhật thời gian thực</p>
          </div>
          <div className="vip-hero-actions">
            <Link to="/admin/commission/enter" className="vip-hero-btn primary">
              ⚡ Nhập hoa hồng
            </Link>
            <Link to="/admin/commission/penalty" className="vip-hero-btn">
              ⚠️ Nhập tiền phạt
            </Link>
          </div>
        </div>
      </div>

      {/* 6 High-Tech Stat Cards */}
      <div className="grid-stats vip-grid-3">
        <Link to="/admin/today-bills" className="stat-card-link">
          <StatCard
            label="Bill hôm nay"
            value={todayBills.length}
            icon="⚡"
            accent="linear-gradient(90deg, #2563eb, #38bdf8)"
            iconBg="rgba(37, 99, 235, 0.1)"
          />
        </Link>
        <Link to="/admin/week-bills" className="stat-card-link">
          <StatCard
            label="Bill tuần này"
            value={weekBills.length}
            icon="📊"
            accent="linear-gradient(90deg, #4f46e5, #818cf8)"
            iconBg="rgba(79, 70, 229, 0.1)"
          />
        </Link>
        <StatCard
          label="Bill 10k"
          value={t10}
          icon="🔹"
          accent="linear-gradient(90deg, #0284c7, #38bdf8)"
          iconBg="rgba(2, 132, 199, 0.1)"
        />
        <StatCard
          label="Bill 15k"
          value={t15}
          icon="🔸"
          accent="linear-gradient(90deg, #d97706, #fbbf24)"
          iconBg="rgba(217, 119, 6, 0.1)"
        />
        <StatCard
          label="Tiền Lottee NV tuần này"
          value={formatMoney(unpaidTotal)}
          icon="💰"
          accent="linear-gradient(90deg, #059669, #34d399)"
          iconBg="rgba(5, 150, 105, 0.1)"
          valueColor="#059669"
        />
        <StatCard
          label="Tiền thiếu NV tuần này"
          value={formatMoney(bossUnpaidTotal)}
          icon="🧾"
          accent="linear-gradient(90deg, #e11d48, #fb7185)"
          iconBg="rgba(225, 29, 72, 0.1)"
          valueColor="#e11d48"
        />
      </div>

      {/* Quick Access Command Grid */}
      <div className="section-header" style={{ marginTop: '4px' }}>
        <h2>Truy cập nhanh</h2>
      </div>
      <div className="quick-grid">
        <Link to="/admin/employees" className="quick-tile">
          <span className="quick-tile-icon">💳</span>
          <span>Danh sách tiền Lottee</span>
          <span className="quick-tile-arrow">→</span>
        </Link>
        <Link to="/admin/week-bills" className="quick-tile">
          <span className="quick-tile-icon">📅</span>
          <span>Chi tiết Tuần Lottee</span>
          <span className="quick-tile-arrow">→</span>
        </Link>
        <Link to="/admin/boss-debts" className="quick-tile">
          <span className="quick-tile-icon">📝</span>
          <span>Xem tiền nợ Nhân Viên</span>
          <span className="quick-tile-arrow">→</span>
        </Link>
        <Link to="/admin/commission/history" className="quick-tile">
          <span className="quick-tile-icon">📈</span>
          <span>Lịch sử hoa hồng</span>
          <span className="quick-tile-arrow">→</span>
        </Link>
        <Link to="/admin/deposits" className="quick-tile">
          <span className="quick-tile-icon">🎒</span>
          <span>Quản lí tiền cọc NV</span>
          <span className="quick-tile-arrow">→</span>
        </Link>
        <Link to="/admin/inventory" className="quick-tile">
          <span className="quick-tile-icon">📦</span>
          <span>Quản lí kho (Áo &amp; Cặp)</span>
          <span className="quick-tile-arrow">→</span>
        </Link>
      </div>
    </div>
  )
}

function StatCard({ label, value, wide, icon, accent, iconBg, valueColor }) {
  return (
    <div
      className={`stat-card ${wide ? 'wide' : ''}`}
      style={{
        '--card-accent': accent,
        '--card-icon-bg': iconBg,
      }}
    >
      <div className="stat-card-top">
        <span className="stat-card-label">{label}</span>
        {icon && <span className="stat-card-icon">{icon}</span>}
      </div>
      <span className="stat-card-value" style={valueColor ? { color: valueColor } : undefined}>
        {value}
      </span>
    </div>
  )
}
