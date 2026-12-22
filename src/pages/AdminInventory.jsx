import { useEffect, useMemo, useState } from 'react'
import { collection, doc, onSnapshot, query, setDoc, where } from 'firebase/firestore'
import { Link } from 'react-router-dom'
import { db } from '../firebase'

export default function AdminInventory() {
  const [employees, setEmployees] = useState([])
  const [inventory, setInventory] = useState({ totalBags: 0, totalJackets: 0 })
  const [bagInput, setBagInput] = useState('0')
  const [jacketInput, setJacketInput] = useState('0')
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')
  const [loading, setLoading] = useState(true)

  // Load employees (linked with Quản lí tiền cọc NV)
  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'employee'))
    return onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ uid: d.id, ...d.data() }))
      list.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'))
      setEmployees(list)
      setLoading(false)
    })
  }, [])

  // Load inventory config from Firestore (config/inventory)
  useEffect(() => {
    const ref = doc(db, 'config', 'inventory')
    return onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        const data = snap.data()
        const bags = Number(data.totalBags) || 0
        const jackets = Number(data.totalJackets) || 0
        setInventory({ totalBags: bags, totalJackets: jackets })
        setBagInput(String(bags))
        setJacketInput(String(jackets))
      }
    })
  }, [])

  const stats = useMemo(() => {
    const issuedBagsList = employees.filter((e) => Boolean(e.depositBag))
    const issuedJacketsList = employees.filter((e) => Boolean(e.depositJacket))
    const issuedBags = issuedBagsList.length
    const issuedJackets = issuedJacketsList.length
    const remainingBags = inventory.totalBags - issuedBags
    const remainingJackets = inventory.totalJackets - issuedJackets

    return {
      issuedBags,
      issuedJackets,
      remainingBags,
      remainingJackets,
      issuedBagsList,
      issuedJacketsList,
    }
  }, [employees, inventory])

  async function handleSaveStock(e) {
    e.preventDefault()
    const totalBags = Math.max(0, parseInt(bagInput, 10) || 0)
    const totalJackets = Math.max(0, parseInt(jacketInput, 10) || 0)
    setSaving(true)
    setSaveMsg('')
    try {
      await setDoc(doc(db, 'config', 'inventory'), {
        totalBags,
        totalJackets,
        updatedAt: new Date().toISOString(),
      }, { merge: true })
      setSaveMsg('✓ Đã lưu số lượng kho!')
      setTimeout(() => setSaveMsg(''), 3000)
    } catch (err) {
      console.error('Lỗi lưu kho:', err)
      alert('Không thể lưu số lượng kho. Vui lòng thử lại.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page" style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Header */}
      <div className="section-header" style={{ marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '800', color: 'var(--navy)' }}>
            📦 Quản lí kho (Áo &amp; Cặp)
          </h2>
          <p className="muted small" style={{ margin: '4px 0 0' }}>
            Tự động liên kết số lượng đã phát từ trang{' '}
            <Link to="/admin/deposits" style={{ color: 'var(--teal)', fontWeight: '700' }}>
              Quản lí tiền cọc NV
            </Link>
          </p>
        </div>
      </div>

      {/* Tổng quan kho: 2 thẻ Cặp & Áo */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px',
        marginBottom: '20px',
      }}>
        {/* Thẻ Cặp / Túi */}
        <div className="card" style={{ padding: '18px', background: '#fff', borderTop: '4px solid #0f766e' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '16px', fontWeight: '800', color: '#0f766e' }}>🎒 CẶP (TÚI)</span>
            <span style={{
              fontSize: '12px', fontWeight: '700', padding: '4px 10px', borderRadius: '20px',
              background: stats.remainingBags >= 0 ? 'rgba(15, 118, 110, 0.1)' : 'rgba(220, 38, 38, 0.1)',
              color: stats.remainingBags >= 0 ? '#0f766e' : 'var(--error)',
            }}>
              Còn lại: {stats.remainingBags}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', textAlign: 'center' }}>
            <div style={{ background: 'var(--paper)', padding: '10px 6px', borderRadius: '10px' }}>
              <div className="muted small" style={{ fontSize: '11px' }}>Tổng kho</div>
              <div style={{ fontSize: '20px', fontWeight: '800', color: 'var(--navy)' }}>{inventory.totalBags}</div>
            </div>
            <div style={{ background: 'var(--paper)', padding: '10px 6px', borderRadius: '10px' }}>
              <div className="muted small" style={{ fontSize: '11px' }}>NV đang giữ</div>
              <div style={{ fontSize: '20px', fontWeight: '800', color: '#0f766e' }}>{stats.issuedBags}</div>
            </div>
            <div style={{ background: 'var(--paper)', padding: '10px 6px', borderRadius: '10px' }}>
              <div className="muted small" style={{ fontSize: '11px' }}>Còn trong kho</div>
              <div style={{
                fontSize: '20px', fontWeight: '800',
                color: stats.remainingBags >= 0 ? 'var(--teal)' : 'var(--error)',
              }}>
                {stats.remainingBags}
              </div>
            </div>
          </div>
        </div>

        {/* Thẻ Áo / Áo khoác */}
        <div className="card" style={{ padding: '18px', background: '#fff', borderTop: '4px solid #1e3a8a' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ fontSize: '16px', fontWeight: '800', color: '#1e3a8a' }}>🧥 ÁO (ÁO KHOÁC)</span>
            <span style={{
              fontSize: '12px', fontWeight: '700', padding: '4px 10px', borderRadius: '20px',
              background: stats.remainingJackets >= 0 ? 'rgba(30, 58, 138, 0.1)' : 'rgba(220, 38, 38, 0.1)',
              color: stats.remainingJackets >= 0 ? '#1e3a8a' : 'var(--error)',
            }}>
              Còn lại: {stats.remainingJackets}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', textAlign: 'center' }}>
            <div style={{ background: 'var(--paper)', padding: '10px 6px', borderRadius: '10px' }}>
              <div className="muted small" style={{ fontSize: '11px' }}>Tổng kho</div>
              <div style={{ fontSize: '20px', fontWeight: '800', color: 'var(--navy)' }}>{inventory.totalJackets}</div>
            </div>
            <div style={{ background: 'var(--paper)', padding: '10px 6px', borderRadius: '10px' }}>
              <div className="muted small" style={{ fontSize: '11px' }}>NV đang giữ</div>
              <div style={{ fontSize: '20px', fontWeight: '800', color: '#1e3a8a' }}>{stats.issuedJackets}</div>
            </div>
            <div style={{ background: 'var(--paper)', padding: '10px 6px', borderRadius: '10px' }}>
              <div className="muted small" style={{ fontSize: '11px' }}>Còn trong kho</div>
              <div style={{
                fontSize: '20px', fontWeight: '800',
                color: stats.remainingJackets >= 0 ? 'var(--teal)' : 'var(--error)',
              }}>
                {stats.remainingJackets}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form cập nhật tổng số lượng kho */}
      <div className="card" style={{ padding: '18px', marginBottom: '20px', background: '#fff' }}>
        <h3 style={{ margin: '0 0 12px', fontSize: '16px', fontWeight: '800', color: 'var(--navy)' }}>
          Cập nhật tổng số lượng nhập kho
        </h3>
        <form onSubmit={handleSaveStock} style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'flex-end' }}>
          <label className="field" style={{ flex: '1 1 180px', margin: 0 }}>
            <span>🎒 Tổng số lượng Cặp (Túi)</span>
            <input
              type="number"
              min="0"
              value={bagInput}
              onChange={(e) => setBagInput(e.target.value)}
              placeholder="0"
            />
          </label>
          <label className="field" style={{ flex: '1 1 180px', margin: 0 }}>
            <span>🧥 Tổng số lượng Áo</span>
            <input
              type="number"
              min="0"
              value={jacketInput}
              onChange={(e) => setJacketInput(e.target.value)}
              placeholder="0"
            />
          </label>
          <button type="submit" className="btn-primary" disabled={saving} style={{ padding: '12px 20px' }}>
            {saving ? 'Đang lưu…' : 'Lưu số lượng kho'}
          </button>
        </form>
        {saveMsg && <div className="success-text" style={{ marginTop: '10px', fontSize: '13px' }}>{saveMsg}</div>}
      </div>

      {/* Danh sách nhân viên đang giữ Cặp & Áo */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px',
      }}>
        <div className="card" style={{ padding: '18px', background: '#fff' }}>
          <h3 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: '800', color: '#0f766e' }}>
            🎒 Nhân viên đang giữ Cặp ({stats.issuedBags})
          </h3>
          {loading ? (
            <div className="muted small">Đang tải…</div>
          ) : stats.issuedBagsList.length === 0 ? (
            <div className="muted small">Chưa có nhân viên nào được tích Cặp.</div>
          ) : (
            <ul className="bill-list">
              {stats.issuedBagsList.map((emp, idx) => (
                <li key={emp.uid} className="bill-row" style={{ padding: '8px 0' }}>
                  <span style={{ fontWeight: '700', color: 'var(--navy)' }}>{idx + 1}. {emp.name}</span>
                  <span className="muted small" style={{ marginLeft: 'auto' }}>{emp.username || ''}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card" style={{ padding: '18px', background: '#fff' }}>
          <h3 style={{ margin: '0 0 12px', fontSize: '15px', fontWeight: '800', color: '#1e3a8a' }}>
            🧥 Nhân viên đang giữ Áo ({stats.issuedJackets})
          </h3>
          {loading ? (
            <div className="muted small">Đang tải…</div>
          ) : stats.issuedJacketsList.length === 0 ? (
            <div className="muted small">Chưa có nhân viên nào được tích Áo.</div>
          ) : (
            <ul className="bill-list">
              {stats.issuedJacketsList.map((emp, idx) => (
                <li key={emp.uid} className="bill-row" style={{ padding: '8px 0' }}>
                  <span style={{ fontWeight: '700', color: 'var(--navy)' }}>{idx + 1}. {emp.name}</span>
                  <span className="muted small" style={{ marginLeft: 'auto' }}>{emp.username || ''}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
