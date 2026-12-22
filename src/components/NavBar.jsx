import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { BRANCH_NAME } from '../firebase'

export default function NavBar({ desktopCollapsed = false, onToggleDesktopSidebar }) {
  const { profile, isAdmin, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [lotteeOpen, setLotteeOpen] = useState(true)
  const [bonchonOpen, setBonchonOpen] = useState(true)
  const [commissionOpen, setCommissionOpen] = useState(true)

  const handleToggleMenu = () => {
    if (window.innerWidth >= 1024 && onToggleDesktopSidebar) {
      onToggleDesktopSidebar()
    } else {
      setIsOpen((prev) => !prev)
    }
  }

  const handleCloseBtn = () => {
    if (window.innerWidth >= 1024 && onToggleDesktopSidebar) {
      onToggleDesktopSidebar()
    } else {
      setIsOpen(false)
    }
  }

  const closeDrawer = () => setIsOpen(false)

  const displayName = profile?.name === 'GoShip Rạch Giá' ? 'Goship Phú Quốc' : profile?.name

  return (
    <>
      <header className="navbar">
        {isAdmin ? (
          <button
            className="navbar-toggle-btn"
            onClick={handleToggleMenu}
            aria-label="Thu gọn / Mở rộng menu"
            title={desktopCollapsed ? 'Mở menu' : 'Thu gọn menu'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        ) : null}

        <Link
          to={isAdmin ? '/admin' : '/'}
          className="navbar-brand-group"
          onClick={closeDrawer}
          style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}
          title="Về trang chủ"
        >
          <img
            src={`${import.meta.env.BASE_URL}icons/apple-touch-icon.png`}
            alt="GO SHIP"
            className="navbar-logo"
          />
          <span className="navbar-title">{BRANCH_NAME ? `GO SHIP (${BRANCH_NAME})` : (isAdmin ? 'GO SHIP' : 'GOSHIP')}</span>
          <span className="navbar-status-pill">
            <span className="navbar-status-dot" />
            Live
          </span>
        </Link>

        <span className="navbar-right-user">
          <span>⚡</span>
          <span>{displayName}</span>
        </span>
      </header>

      {/* Drawer Overlay */}
      <div className={`drawer-backdrop ${isOpen ? 'open' : ''}`} onClick={closeDrawer} />

      {/* Drawer Panel */}
      <div className={`drawer ${isOpen ? 'open' : ''}`}>
        <div className="drawer-header">
          <Link
            to={isAdmin ? '/admin' : '/'}
            className="drawer-header-brand"
            onClick={closeDrawer}
            style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}
            title="Về trang chủ"
          >
            <img
              src={`${import.meta.env.BASE_URL}icons/apple-touch-icon.png`}
              alt="GO SHIP"
              className="navbar-logo"
              style={{ width: '28px', height: '28px' }}
            />
            <h3>GO SHIP · VIP</h3>
          </Link>
          <button
            className="drawer-close-btn"
            onClick={handleCloseBtn}
            title="Thu gọn menu"
            aria-label="Thu gọn menu"
          >
            &laquo;
          </button>
        </div>

        <div className="drawer-content">
          {isAdmin ? (
            <>
              {/* LOTTEE Accordion Group */}
              <div className="drawer-group">
                <div 
                  className={`drawer-group-header ${lotteeOpen ? 'open' : ''}`} 
                  onClick={() => setLotteeOpen(!lotteeOpen)}
                >
                  <span>🍔 LOTTEE</span>
                  <span className="caret" style={{ display: 'inline-block' }}>▶</span>
                </div>
                {lotteeOpen && (
                  <div className="drawer-group-items">
                    <NavLink to="/admin" end className="drawer-sub-link" onClick={closeDrawer}>
                      Tổng quan
                    </NavLink>
                    <NavLink to="/admin/week-bills" className="drawer-sub-link" onClick={closeDrawer}>
                      Chi Tiết Bill Tuần
                    </NavLink>
                    <NavLink to="/admin/employees" className="drawer-sub-link" onClick={closeDrawer}>
                      Tổng Tiền Lottee
                    </NavLink>
                  </div>
                )}
              </div>

              {/* BONCHON Accordion Group */}
              <div className="drawer-group" style={{ marginTop: '8px' }}>
                <div 
                  className={`drawer-group-header ${bonchonOpen ? 'open' : ''}`} 
                  onClick={() => setBonchonOpen(!bonchonOpen)}
                >
                  <span>🍗 BONCHON</span>
                  <span className="caret" style={{ display: 'inline-block' }}>▶</span>
                </div>
                {bonchonOpen && (
                  <div className="drawer-group-items">
                    <NavLink to="/admin/bonchon/week-bills" className="drawer-sub-link" onClick={closeDrawer}>
                      Chi Tiết Bill Tuần
                    </NavLink>
                    <NavLink to="/admin/bonchon/employees" className="drawer-sub-link" onClick={closeDrawer}>
                      Tổng Tiền BONCHON
                    </NavLink>
                  </div>
                )}
              </div>

              {/* HOA HỒNG Accordion Group */}
              <div className="drawer-group" style={{ marginTop: '8px' }}>
                <div 
                  className={`drawer-group-header ${commissionOpen ? 'open' : ''}`} 
                  onClick={() => setCommissionOpen(!commissionOpen)}
                >
                  <span>💎 Hoa hồng</span>
                  <span className="caret" style={{ display: 'inline-block' }}>▶</span>
                </div>
                {commissionOpen && (
                  <div className="drawer-group-items">
                    <NavLink to="/admin/commission/enter" className="drawer-sub-link" onClick={closeDrawer}>
                      Nhập Hoa Hồng
                    </NavLink>
                    <NavLink to="/admin/commission/penalty" className="drawer-sub-link" onClick={closeDrawer}>
                      Nhập tiền phạt
                    </NavLink>
                    <NavLink to="/admin/commission" end className="drawer-sub-link" onClick={closeDrawer}>
                      Xếp hạng doanh thu
                    </NavLink>
                    <NavLink to="/admin/commission/history" className="drawer-sub-link" onClick={closeDrawer}>
                      Lịch sử hoa hồng
                    </NavLink>
                    <NavLink to="/admin/boss-debts" className="drawer-sub-link" onClick={closeDrawer}>
                      Xem tiền nợ Nhân Viên
                    </NavLink>
                  </div>
                )}
              </div>

              {/* CÀI ĐẶT DỮ LIỆU Direct Link */}
              <NavLink to="/admin/settings/data" className="drawer-link" style={{ marginTop: '8px' }} onClick={closeDrawer}>
                ⚙️ Cài Đặt Dữ Liệu
              </NavLink>

              {/* QUẢN LÍ NHÂN VIÊN Direct Link */}
              <NavLink to="/admin/settings" className="drawer-link" style={{ marginTop: '4px' }} onClick={closeDrawer}>
                👥 Quản lí nhân viên
              </NavLink>

              {/* QUẢN LÍ TIỀN CỌC NV Direct Link */}
              <NavLink to="/admin/deposits" className="drawer-link" style={{ marginTop: '4px' }} onClick={closeDrawer}>
                🎒 Quản lí tiền cọc NV
              </NavLink>

              {/* QUẢN LÍ KHO Direct Link */}
              <NavLink to="/admin/inventory" className="drawer-link" style={{ marginTop: '4px' }} onClick={closeDrawer}>
                📦 Quản lí kho
              </NavLink>

              {/* BẢNG NỘI QUY Direct Link */}
              <NavLink to="/admin/rules" className="drawer-link" style={{ marginTop: '4px' }} onClick={closeDrawer}>
                📜 Bảng nội quy
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/" end className="drawer-link" onClick={closeDrawer}>
                Thêm bill
              </NavLink>
              <NavLink to="/rules" className="drawer-link" style={{ marginTop: '4px' }} onClick={closeDrawer}>
                📜 Bảng nội quy
              </NavLink>
            </>
          )}
        </div>

        <div className="drawer-footer">
          <span className="user-name">{profile?.name === 'GoShip Rạch Giá' ? 'Goship Phú Quốc' : profile?.name}</span>
          <button className="logout-btn" onClick={() => { closeDrawer(); logout(); }}>
            Đăng xuất
          </button>
        </div>
      </div>
    </>
  )
}
