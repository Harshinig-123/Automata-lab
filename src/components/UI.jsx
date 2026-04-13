import React from 'react'
import { motion } from 'framer-motion'

export const Tag = ({ children, color = 'primary' }) => {
  const c = {
    primary: { bg: 'rgba(173,235,179,0.2)', text: '#1A1A1A', border: 'rgba(173,235,179,0.5)' },
    accent:  { bg: 'rgba(255,133,122,0.2)', text: '#1A1A1A', border: 'rgba(255,133,122,0.5)' },
    warm:    { bg: 'rgba(235,174,230,0.2)', text: '#1A1A1A', border: 'rgba(235,174,230,0.5)' },
    soft:    { bg: 'rgba(184,229,240,0.2)', text: '#1A1A1A', border: 'rgba(184,229,240,0.5)' },
    gentle:  { bg: 'rgba(107,64,60,0.8)', text: '#FFFFFF', border: 'rgba(107,64,60,0.9)' },
  }[color]
  return (
    <span style={{
      background: c.bg, color: c.text,
      border: `1px solid ${c.border}`,
      padding: '3px 10px', borderRadius: 99,
      fontSize: 10, fontFamily: 'var(--mono)', fontWeight: 500, letterSpacing: '0.05em',
      textTransform: 'uppercase',
    }}>{children}</span>
  )
}

export const Btn = ({ children, onClick, variant = 'ghost', disabled, style = {} }) => {
  const variants = {
    primary: { background: 'var(--primary)',   color: '#1A1A1A', border: 'none', fontWeight: 600 },
    ghost:   { background: 'var(--bg2)',      color: 'var(--text2)', border: '1px solid var(--line2)' },
    accent:  { background: 'var(--accent)',    color: '#1A1A1A', border: 'none', fontWeight: 600 },
    warm:    { background: 'var(--warm)',      color: '#1A1A1A', border: 'none', fontWeight: 600 },
    soft:    { background: 'var(--soft)',      color: '#1A1A1A', border: 'none', fontWeight: 600 },
    gentle:  { background: 'var(--gentle)',    color: '#FFFFFF', border: 'none', fontWeight: 600 },
  }
  return (
    <motion.button
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled ? { scale: 1.02, opacity: 0.9 } : {}}
      whileTap={!disabled ? { scale: 0.97 } : {}}
      style={{
        ...variants[variant],
        padding: '8px 18px', borderRadius: 8,
        fontSize: 12, fontFamily: 'var(--mono)',
        opacity: disabled ? 0.35 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background 0.15s',
        ...style,
      }}
    >{children}</motion.button>
  )
}

export const Panel = ({ children, style = {}, accent }) => (
  <div style={{
    background: 'rgba(45,45,45,0.9)',
    border: `1px solid ${accent ? accent : 'var(--line2)'}`,
    borderRadius: 'var(--radius-lg)',
    padding: '1.5rem',
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 8px 24px rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.2)',
    backdropFilter: 'blur(10px)',
    ...style,
  }}>
    {accent && <div style={{ position:'absolute', top:0, left:0, right:0, height:3, background: accent, borderRadius:'20px 20px 0 0', opacity:0.9 }} />}
    {children}
  </div>
)

export const Label = ({ children }) => (
  <div style={{
    fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: '0.12em',
    textTransform: 'uppercase', color: 'var(--text3)', marginBottom: 10,
  }}>{children}</div>
)

export const PageHeader = ({ tag, tagColor, title, subtitle, unit }) => (
  <div style={{ paddingTop: '7rem', paddingBottom: '2rem', maxWidth: 700 }}>
    <motion.div initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.4 }}
      style={{ display:'flex', alignItems:'center', gap:10, marginBottom:16 }}>
      <Tag color={tagColor}>{tag}</Tag>
      {unit && <span style={{ fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)' }}>{unit}</span>}
    </motion.div>
    <motion.h1 initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.45, delay:0.05 }}
      style={{ fontFamily:'var(--display)', fontSize:'clamp(2rem,4vw,3rem)', fontWeight:800,
        letterSpacing:'-0.03em', lineHeight:1.1, marginBottom:14 }}>
      {title}
    </motion.h1>
    <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.15, duration:0.4 }}
      style={{ fontSize:14, color:'var(--text2)', lineHeight:1.75, maxWidth:580 }}>
      {subtitle}
    </motion.p>
  </div>
)

export const Mono = ({ children, color, style = {} }) => (
  <span style={{ fontFamily: 'var(--mono)', color: color || 'inherit', ...style }}>{children}</span>
)

export const ResultBanner = ({ ok, msg }) => (
  <motion.div initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }}
    style={{
      padding: '12px 16px', borderRadius: 12,
      background: ok ? 'rgba(173,235,179,0.2)' : 'rgba(255,133,122,0.2)',
      border: `1px solid ${ok ? 'rgba(173,235,179,0.4)' : 'rgba(255,133,122,0.4)'}`,
      color: ok ? 'var(--gentle)' : 'var(--gentle)',
      fontFamily: 'var(--mono)', fontSize: 12, lineHeight: 1.7,
    }}>{msg}</motion.div>
)
