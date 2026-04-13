import React, { useState, useEffect } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'

const LINKS = [
  { to: '/',      label: 'Overview',        tag: '00' },
  { to: '/nfa',   label: 'NFA → DFA',       tag: '01' },
  { to: '/regex', label: 'Regex → NFA',     tag: '02' },
  { to: '/tm',    label: 'Turing Machine',  tag: '03' },
  { to: '/power', label: 'Power Proof',     tag: '04' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', h)
    return () => window.removeEventListener('scroll', h)
  }, [])

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
      background: scrolled ? 'rgba(26,26,26,0.95)' : 'transparent',
      borderBottom: scrolled ? '1px solid var(--line2)' : '1px solid transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      padding: '0 2rem',
      display: 'flex', alignItems: 'center',
      height: 60, transition: 'all 0.3s ease',
    }}>
      {/* Logo */}
      <NavLink to="/" style={{ textDecoration: 'none', marginRight: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, fontWeight: 600, color: 'var(--gentle)', fontFamily: 'var(--mono)',
        }}>∑</div>
        <span style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 15, color: 'var(--text)', letterSpacing: '-0.02em' }}>
          AutomataLab
        </span>
      </NavLink>

      {/* Links */}
      <div style={{ display: 'flex', gap: 2 }}>
        {LINKS.map(link => (
          <NavLink key={link.to} to={link.to} end={link.to === '/'} style={{ textDecoration: 'none' }}>
            {({ isActive }) => (
              <div style={{
                position: 'relative',
                padding: '6px 14px', borderRadius: 8,
                background: isActive ? 'rgba(173,235,179,0.25)' : 'transparent',
                border: isActive ? '1px solid rgba(173,235,179,0.4)' : '1px solid transparent',
                transition: 'all 0.15s',
              }}>
                <span style={{
                  fontFamily: 'var(--mono)', fontSize: 10,
                  color: isActive ? 'var(--gentle)' : 'var(--text3)',
                  display: 'block', lineHeight: 1, marginBottom: 1,
                }}>{link.tag}</span>
                <span style={{
                  fontSize: 12, fontWeight: 500, fontFamily: 'var(--body)',
                  color: isActive ? 'var(--primary)' : 'var(--text2)',
                }}>{link.label}</span>
              </div>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
