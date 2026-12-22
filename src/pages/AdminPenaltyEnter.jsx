import { useEffect, useMemo, useState } from 'react'
import { addDoc, collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, where } from 'firebase/firestore'
import { db } from '../firebase'
import { formatMoney } from '../utils/date'
import DatePickerDMY from '../components/DatePickerDMY'

function todayStr() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const PENALTY_AMOUNTS = [
  { label: '50.000đ', value: 50000 },
  { label: '100.000đ', value: 100000 },
  { label: '200.000đ', value: 200000 },
]

const PENALTY_REASONS = ['Quăng ca', 'Đi trễ', 'Lý do riêng']

export default function AdminPenaltyEnter() {
  const [employees, setEmployees] = useState([])
  const [selectedUid, setSelectedUid] = useState('')
  const [penaltyDate, setPenaltyDate] = useState(todayStr())
  const [amount, setAmount] = useState(50000)
  const [reasonType, setReasonType] = useState('Quăng ca')
  const [customReason, setCustomReason] = useState('')
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState({ type: '', text: '' })
  const [dayPenalties, setDayPenalties] = useState([])

  // Load employees
  useEffect(() => {
    const q = query(collection(db, 'users'), where('role', '==', 'employee'))
    return onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ uid: d.id, ...d.data() }))
      list.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'))
      setEmployees(list)
    })
  }, [])

  // Auto-select first employee
  useEffect(() => {
    if (employees.length > 0 && !selectedUid) {
      setSelectedUid(employees[0].uid)
    }
  }, [employees, selectedUid])

  // Load penalties for selected date
  useEffect(() => {
    if (!penaltyDate) return
    const q = query(
      collection(db, 'penalties'),
      where('date', '==', penaltyDate)
    )
    return onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      list.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
      setDayPenalties(list)
    })
  }, [penaltyDate])

  const selectedEmployee = useMemo(
    () => employees.find((e) => e.uid === selectedUid),
    [employees, selectedUid]
  )

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus({ type: '', text: '' })
    if (!selectedUid) {
      setStatus({ type: 'error', text: 'Vui lòng chọn nhân viên.' })
      return
    }
    const finalAmount = Number(amount) || 0
    if (finalAmount <= 0) {
      setStatus({ type: 'error', text: 'Vui lòng chọn hoặc nhập số tiền phạt hợp lệ.' })
      return
    }
    const finalReason = reasonType === 'Lý do riêng' ? customReason.trim() : reasonType
    if (!finalReason) {
      setStatus({ type: 'error', text: 'Vui lòng nhập lý do phạt.' })
      return
    }

    setSaving(true)
    try {
      await addDoc(collection(db, 'penalties'), {
        uid: selectedUid,
        employeeName: selectedEmployee?.name || selectedUid,
        date: penaltyDate,
        day: Number(penaltyDate.split('-')[2]),
        yearMonth: penaltyDate.slice(0, 7),
        amount: finalAmount,
        reason: finalReason,
        enteredBy: 'admin',
        createdAt: serverTimestamp(),
      })
      setStatus({
        type: 'success',
        text: `✓ Đã lưu tiền phạt ${formatMoney(finalAmount)} (${finalReason}) cho ${selectedEmployee?.name}`,
      })
      if (reasonType === 'Lý do riêng') setCustomReason('')
    } catch (err) {
      console.error(err)
      setStatus({ type: 'error', text: 'Lưu thất bại. Vui lòng thử lại.' })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(item) {
    if (!confirm(`Xóa khoản phạt ${formatMoney(item.amount)} của ${item.employeeName}?`)) return
    try {
      await deleteDoc(doc(db, 'penalties', item.id))
    } catch (err) {
      console.error(err)
      alert('Không thể xóa. Vui lòng thử lại.')
    }
  }

  return (
    <div className="page">
      <div className="section-header" style={{ marginBottom: '16px' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: '800', color: 'var(--navy)' }}>
            ⚠️ Nhập Tiền Phạt
          </h2>
          <p className="muted small" style={{ margin: '4px 0 0' }}>
            Ghi nhận tiền phạt nhân viên theo ngày
          </p>
        </div>
      </div>

      <div className="card add-bill-card" style={{ marginBottom: '20px' }}>
        <form onSubmit={handleSubmit} className="stack">
          {/* Nhân viên */}
          <label className="field">
            <span>Nhân viên</span>
            <select
              value={selectedUid}
              onChange={(e) => {
                setSelectedUid(e.target.value)
                setStatus({ type: '', text: '' })
              }}
              required
            >
              <option value="">— Chọn nhân viên —</option>
              {employees.map((emp) => (
                <option key={emp.uid} value={emp.uid}>{emp.name}</option>
              ))}
            </select>
          </label>

          {/* Ngày */}
          <label className="field">
            <span>Ngày (Ngày / Tháng / Năm)</span>
            <DatePickerDMY
              value={penaltyDate}
              onChange={(v) => {
                setPenaltyDate(v)
                setStatus({ type: '', text: '' })
              }}
            />
          </label>

          {/* Số tiền phạt: 50 - 100 - 200 */}
          <div className="field">
            <span>Số tiền phạt</span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
              {PENALTY_AMOUNTS.map((item) => {
                const active = Number(amount) === item.value
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setAmount(item.value)}
                    style={{
                      flex: 1,
                      minWidth: '90px',
                      padding: '12px 10px',
                      borderRadius: '10px',
                      border: '1.5px solid',
                      borderColor: active ? 'var(--error)' : 'var(--line)',
                      background: active ? 'rgba(179, 38, 30, 0.1)' : 'var(--paper)',
                      color: active ? 'var(--error)' : 'var(--ink)',
                      fontWeight: '800',
                      fontSize: '14px',
                      cursor: 'pointer',
                    }}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
            <input
              type="number"
              min="0"
              step="1000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Hoặc nhập số tiền khác (VD: 150000)"
            />
          </div>

          {/* Lý do phạt: Quăng ca, Đi trễ, Lý do riêng */}
          <div className="field">
            <span>Lý do phạt</span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {PENALTY_REASONS.map((r) => {
                const active = reasonType === r
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReasonType(r)}
                    style={{
                      flex: 1,
                      minWidth: '100px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: '1.5px solid',
                      borderColor: active ? 'var(--navy)' : 'var(--line)',
                      background: active ? 'var(--navy)' : 'var(--paper)',
                      color: active ? '#fff' : 'var(--ink)',
                      fontWeight: '700',
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    {r}
                  </button>
                )
              })}
            </div>
            {reasonType === 'Lý do riêng' && (
              <input
                type="text"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Nhập lý do phạt riêng..."
                style={{ marginTop: '8px' }}
                autoFocus
                required
              />
            )}
          </div>

          {status.text && (
            <div className={status.type === 'error' ? 'error-text' : 'success-text'}>
              {status.text}
            </div>
          )}

          <button className="btn-primary" type="submit" disabled={saving}>
            {saving ? 'Đang lưu…' : `Lưu tiền phạt${selectedEmployee ? ` cho ${selectedEmployee.name}` : ''}`}
          </button>
        </form>
      </div>

      {/* Danh sách phạt trong ngày */}
      <div className="section-header">
        <h2>Danh sách phạt ngày {penaltyDate.split('-').reverse().join('/')}</h2>
      </div>
      <div className="card">
        <ul className="bill-list">
          {dayPenalties.map((item) => (
            <li key={item.id} className="bill-row">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="bill-code">{item.employeeName}</span>
                <span className="muted small">Lý do: <strong>{item.reason}</strong></span>
              </div>
              <span style={{ marginLeft: 'auto', fontWeight: '800', color: 'var(--error)' }}>
                -{formatMoney(item.amount)}
              </span>
              <button
                type="button"
                className="link-btn"
                onClick={() => handleDelete(item)}
                style={{ color: 'var(--error)', marginLeft: '12px' }}
              >
                Xóa
              </button>
            </li>
          ))}
          {dayPenalties.length === 0 && (
            <li className="muted small empty">Chưa có khoản phạt nào trong ngày này.</li>
          )}
        </ul>
      </div>
    </div>
  )
}
