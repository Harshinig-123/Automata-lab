import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Tag } from '../components/UI'

const MODULES = [
  {
    route: '/nfa',
    num: '01',
    title: 'NFA → DFA',
    subtitle: 'Subset Construction',
    desc: 'Draw any nondeterministic finite automaton with ε-transitions. Watch subset construction build the equivalent DFA row by row, then minimize it via Hopcroft\'s algorithm.',
    tags: ['Unit 1 & 2', 'ε-closure', 'Minimization'],
    color: 'var(--soft)',
    accent: 'rgba(168,193,180,0.15)',
    border: 'rgba(168,193,180,0.25)',
  },
  {
    route: '/regex',
    num: '02',
    title: 'Regex → NFA',
    subtitle: "Thompson's Construction",
    desc: "Type any regular expression. Thompson's algorithm decomposes it into base NFAs, then combines them using union, concatenation, and Kleene star construction rules.",
    tags: ['Unit 2', 'Regular Expressions', "Thompson's"],
    color: 'var(--accent)',
    accent: 'rgba(212,165,116,0.15)',
    border: 'rgba(212,165,116,0.25)',
  },
  {
    route: '/tm',
    title: 'Turing Machine',
    subtitle: 'Tape Simulator',
    num: '03',
    desc: 'Define states, transitions, and watch the read/write head move across an infinite tape in real time. Step manually or run automatically. Preloaded with palindrome, binary increment, and aⁿbⁿ examples.',
    tags: ['Unit 5', 'Tape & Head', 'Decidability'],
    color: 'var(--primary)',
    accent: 'rgba(124,152,133,0.15)',
    border: 'rgba(124,152,133,0.25)',
  },
  {
    route: '/power',
    num: '04',
    title: 'Power Proof',
    subtitle: 'Chomsky Hierarchy',
    desc: 'Side-by-side comparison: feed strings to both a DFA and a Turing Machine. See exactly where finite automata fail and why. Includes interactive Pumping Lemma demonstration.',
    tags: ['Units 1–5', 'Pumping Lemma', 'Hierarchy'],
    color: 'var(--warm)',
    accent: 'rgba(232,180,160,0.15)',
    border: 'rgba(232,180,160,0.25)',
  },
]

const HIERARCHY = [
  { label: 'Type 3', name: 'Regular', machine: 'DFA / NFA', color: 'var(--soft)' },
  { label: 'Type 2', name: 'Context-Free', machine: 'PDA / CFG', color: 'var(--accent)' },
  { label: 'Type 1', name: 'Context-Sensitive', machine: 'LBA', color: 'var(--primary)' },
  { label: 'Type 0', name: 'Recursively Enum.', machine: 'Turing Machine', color: 'var(--warm)' },
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <main style={{ padding: '0 clamp(1.5rem,5vw,4rem)', maxWidth: 1100, margin: '0 auto' }}>

      {/* Hero */}
      <section style={{ paddingTop: '9rem', paddingBottom: '5rem' }}>
        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ duration:0.6 }}
          style={{ fontFamily:'var(--mono)', fontSize:11, color:'var(--primary2)', letterSpacing:'0.15em',
            textTransform:'uppercase', marginBottom:24 }}>
          Theory of Computation — Interactive Simulator
        </motion.div>

        <motion.h1 initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.55, ease:[0.22,1,0.36,1] }}
          style={{ fontFamily:'var(--display)', fontSize:'clamp(3rem,8vw,6.5rem)', fontWeight:800,
            lineHeight:0.95, letterSpacing:'-0.04em', marginBottom:32 }}>
          <span style={{ display:'block', color:'var(--text)' }}>From</span>
          <span style={{ display:'block', color:'var(--soft)' }}>Automata</span>
          <span style={{ display:'block', color:'var(--text3)' }}>to</span>
          <span style={{ display:'block', color:'var(--primary)' }}>Turing</span>
        </motion.h1>

        <motion.p initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.2, duration:0.5 }}
          style={{ fontSize:15, color:'var(--text2)', maxWidth:500, lineHeight:1.8, marginBottom:36 }}>
          An interactive journey through the Chomsky computation hierarchy — from simple state machines 
          to the most powerful model of computation ever conceived.
        </motion.p>

        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.3 }}
          style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
          <motion.button whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}
            onClick={() => navigate('/nfa')}
            style={{ background:'var(--primary)', color:'#06060a', border:'none',
              padding:'12px 28px', borderRadius:10, fontFamily:'var(--display)',
              fontWeight:700, fontSize:14, cursor:'pointer', letterSpacing:'-0.01em' }}>
            Start Exploring →
          </motion.button>
          <motion.button whileHover={{ scale:1.03 }} whileTap={{ scale:0.97 }}
            onClick={() => navigate('/tm')}
            style={{ background:'var(--bg3)', color:'var(--text2)', border:'1px solid var(--line2)',
              padding:'12px 28px', borderRadius:10, fontFamily:'var(--mono)',
              fontSize:12, cursor:'pointer' }}>
            Jump to Turing Machine
          </motion.button>
        </motion.div>
      </section>

      {/* Chomsky strip */}
      <motion.section initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:0.35 }}
        style={{ marginBottom:'4rem', padding:'1.25rem 1.5rem',
          background:'var(--bg1)', border:'1px solid var(--line)', borderRadius:'var(--radius-lg)',
          display:'flex', alignItems:'center', gap:0, overflowX:'auto' }}>
        <span style={{ fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)', marginRight:20, whiteSpace:'nowrap', letterSpacing:'0.1em', textTransform:'uppercase' }}>Hierarchy</span>
        {HIERARCHY.map((h, i) => (
          <React.Fragment key={h.label}>
            <div style={{ display:'flex', flexDirection:'column', gap:3, padding:'6px 16px', whiteSpace:'nowrap' }}>
              <span style={{ fontFamily:'var(--mono)', fontSize:9, color:'var(--text3)' }}>{h.label}</span>
              <span style={{ fontFamily:'var(--display)', fontSize:13, fontWeight:700, color:h.color }}>{h.name}</span>
              <span style={{ fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)' }}>{h.machine}</span>
            </div>
            {i < HIERARCHY.length - 1 && (
              <span style={{ color:'var(--text3)', padding:'0 4px', fontSize:18 }}>›</span>
            )}
          </React.Fragment>
        ))}
      </motion.section>

      {/* Module grid */}
      <section style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(460px,1fr))', gap:16, marginBottom:'6rem' }}>
        {MODULES.map((m, i) => (
          <motion.div key={m.route}
            initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }}
            transition={{ delay: 0.1 * i + 0.3, duration:0.45, ease:[0.22,1,0.36,1] }}
            onClick={() => navigate(m.route)}
            whileHover={{ y: -4, transition:{ duration:0.2 } }}
            style={{
              background:'var(--bg1)', border:`1px solid ${m.border}`,
              borderRadius:'var(--radius-lg)', padding:'2rem',
              cursor:'pointer', position:'relative', overflow:'hidden',
            }}>
            {/* Accent top line */}
            <div style={{ position:'absolute', top:0, left:0, right:0, height:2, background:m.color, opacity:0.6 }} />
            {/* Number watermark */}
            <div style={{ position:'absolute', top:12, right:20,
              fontFamily:'var(--display)', fontSize:80, fontWeight:800,
              color:'rgba(255,255,255,0.03)', lineHeight:1, userSelect:'none' }}>
              {m.num}
            </div>

            <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:16 }}>
              <span style={{ fontFamily:'var(--mono)', fontSize:11, color:'var(--text3)' }}>{m.num}</span>
              <div style={{ display:'flex', gap:6, flexWrap:'wrap', justifyContent:'flex-end' }}>
                {m.tags.map(t => <Tag key={t} color={m.color === 'var(--soft)' ? 'soft' : m.color === 'var(--accent)' ? 'accent' : m.color === 'var(--primary)' ? 'primary' : 'warm'}>{t}</Tag>)}
              </div>
            </div>

            <div style={{ fontFamily:'var(--display)', fontSize:'clamp(1.4rem,2.5vw,1.8rem)',
              fontWeight:800, letterSpacing:'-0.03em', color:'var(--text)', marginBottom:4 }}>
              {m.title}
            </div>
            <div style={{ fontFamily:'var(--mono)', fontSize:11, color:m.color, marginBottom:14 }}>
              {m.subtitle}
            </div>
            <p style={{ fontSize:13, color:'var(--text2)', lineHeight:1.75 }}>{m.desc}</p>

            <div style={{ marginTop:20, display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontFamily:'var(--mono)', fontSize:11, color:m.color }}>Open module →</span>
            </div>
          </motion.div>
        ))}
      </section>
    </main>
  )
}
