import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  BarChart3,
  FileText,
  Sparkles,
  Info,
  Brain,
  TrendingUp,
} from 'lucide-react'
import './Navbar.css'

const navItems = [
  { to: '/', label: 'Home', icon: Sparkles, exact: true },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/pdf', label: 'PDF Q&A', icon: FileText },
  { to: '/visualizations', label: 'Charts', icon: TrendingUp },
  { to: '/about', label: 'About', icon: Info },
]

export default function Navbar() {
  return (
    <motion.nav
      className="sidebar"
      initial={{ x: -240 }}
      animate={{ x: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
    >
      {/* Logo */}
      <div className="sidebar-logo">
        <motion.div
          className="logo-icon"
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        >
          <Brain size={22} />
        </motion.div>
        <div className="logo-text">
          <span className="logo-title">GenAI</span>
          <span className="logo-sub">Analytics</span>
        </div>
      </div>

      <div className="sidebar-divider" />

      {/* Nav Items */}
      <ul className="sidebar-nav">
        {navItems.map((item, i) => (
          <motion.li
            key={item.to}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
          >
            <NavLink
              to={item.to}
              end={item.exact}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              {({ isActive }) => (
                <>
                  <span className="nav-icon">
                    <item.icon size={18} />
                  </span>
                  <span className="nav-label">{item.label}</span>
                  {isActive && (
                    <motion.div
                      className="nav-active-indicator"
                      layoutId="nav-indicator"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          </motion.li>
        ))}
      </ul>

      <div className="sidebar-footer">
        <div className="status-dot" />
        <span>AI Model Online</span>
      </div>
    </motion.nav>
  )
}
