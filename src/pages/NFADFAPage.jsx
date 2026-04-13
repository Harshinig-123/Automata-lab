import React, { useState, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader, Panel, Btn, Tag, Label, ResultBanner, Mono } from '../components/UI'

const PRESETS = {
  'Ends with ab': {
    states: ['q0','q1','q2'],
    alphabet: ['a','b'],
    transitions: { q0:{a:['q0','q1'],b:['q0']}, q1:{b:['q2']}, q2:{} },
    start:'q0', accept:['q2'],
    desc:'Accepts all strings over {a,b} ending in "ab". Classic NFA that requires branching on "a".'
  },
  'Contains "aa"': {
    states: ['q0','q1','q2'],
    alphabet: ['a','b'],
    transitions: { q0:{a:['q0','q1'],b:['q0']}, q1:{a:['q2']}, q2:{a:['q2'],b:['q2']} },
    start:'q0', accept:['q2'],
    desc:'Accepts any string containing "aa" as a substring.'
  },
  'ε-NFA example': {
    states: ['q0','q1','q2'],
    alphabet: ['a','b'],
    transitions: { q0:{ε:['q1'],'a':['q0']}, q1:{b:['q1','q2']}, q2:{} },
    start:'q0', accept:['q2'],
    desc:'Uses ε-transitions. Demonstrates how epsilon-closure works in subset construction.'
  },
  'Ends with b': {
    states: ['q0','q1'],
    alphabet: ['a','b'],
    transitions: { q0:{a:['q0'],b:['q0','q1']}, q1:{} },
    start:'q0', accept:['q1'],
    desc:'Simple NFA accepting strings ending with "b".'
  },
}

function epsilonClosure(states, transitions) {
  const closure = new Set(states)
  const stack = [...states]
  while (stack.length) {
    const s = stack.pop()
    for (const t of (transitions[s]?.['ε'] || [])) {
      if (!closure.has(t)) { closure.add(t); stack.push(t) }
    }
  }
  return [...closure].sort()
}

function subsetConstruction(nfa) {
  const { alphabet, transitions, start, accept } = nfa
  const syms = alphabet.filter(a => a !== 'ε')
  const startSet = epsilonClosure([start], transitions)
  const queue = [startSet]
  const visited = new Map()
  const rows = []
  const acceptStates = []

  // Algorithmic safeguards
  const MAX_STATES = 100 // Prevent exponential state explosion
  const MAX_ITERATIONS = 1000 // Prevent infinite loops
  let iterations = 0

  while (queue.length && iterations < MAX_ITERATIONS) {
    iterations++
    const cur = queue.shift()
    const key = cur.join(',') || '∅'
    if (visited.has(key)) continue
    visited.set(key, cur)
    const isAccept = cur.some(s => accept.includes(s))
    if (isAccept) acceptStates.push(key)

    // State explosion detection
    if (rows.length >= MAX_STATES) {
      console.warn('State explosion detected! Limiting to prevent browser crash.')
      break
    }

    const row = { state: key, isAccept, trans: {}, nfaSet: cur }
    for (const sym of syms) {
      const raw = []
      cur.forEach(s => (transitions[s]?.[sym] || []).forEach(t => raw.push(t)))
      const next = epsilonClosure([...new Set(raw)], transitions)
      row.trans[sym] = next.length ? next.join(',') : '∅'
      if (next.length && !visited.has(next.join(','))) queue.push(next)
    }
    rows.push(row)
  }
  return { rows, acceptStates, syms, startState: startSet.join(',') || '∅' }
}

// Simple SVG automaton diagram - optimized
const AutomatonDiagram = React.memo(function AutomatonDiagram({ states, transitions, alphabet, start, accept, activeState, title, color }) {
  const n = states.length
  const cx = 260, cy = 160, r = 110
  const positions = {}
  states.forEach((s, i) => {
    const angle = (2 * Math.PI * i / n) - Math.PI / 2
    positions[s] = { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }
  })

  const syms = alphabet.filter(a => a !== 'ε')

  return (
    <div>
      <Label>{title}</Label>
      <svg viewBox="0 0 520 320" style={{ width:'100%', background:'var(--bg)', borderRadius:10, border:'1px solid var(--line)' }}>
        <defs>
          <marker id="arr-automaton" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill={color} opacity="0.7"/>
          </marker>
        </defs>
        {/* Edges */}
        {states.map(from =>
          [...syms, 'ε'].map(sym => {
            const targets = transitions[from]?.[sym] || []
            return targets.map(to => {
              if (!positions[from] || !positions[to]) return null
              const p1 = positions[from], p2 = positions[to]
              const isSelf = from === to
              if (isSelf) {
                const lx = p1.x, ly = p1.y - 50
                return (
                  <g key={`${from}-${sym}-${to}`}>
                    <path d={`M${p1.x-15},${p1.y-15} C${lx-35},${ly-35} ${lx+35},${ly-35} ${p1.x+15},${p1.y-15}`}
                      stroke={color} strokeWidth="1.5" fill="none" opacity="0.5" markerEnd="url(#arr-automaton)"/>
                    <text x={lx} y={ly-42} textAnchor="middle" fontSize="11" fill={color} fontFamily="var(--mono)">{sym}</text>
                  </g>
                )
              }
              const dx = p2.x - p1.x, dy = p2.y - p1.y
              const len = Math.sqrt(dx*dx+dy*dy)
              const ux = dx/len, uy = dy/len
              const x1 = p1.x + ux*22, y1 = p1.y + uy*22
              const x2 = p2.x - ux*22, y2 = p2.y - uy*22
              const mx = (x1+x2)/2 - uy*18, my = (y1+y2)/2 + ux*18
              return (
                <g key={`${from}-${sym}-${to}`}>
                  <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`}
                    stroke={color} strokeWidth="1.5" fill="none" opacity="0.5" markerEnd="url(#arr-automaton)"/>
                  <text x={mx} y={my-6} textAnchor="middle" fontSize="11" fill={color} fontFamily="var(--mono)">{sym}</text>
                </g>
              )
            })
          })
        )}
        {/* States */}
        {states.map(s => {
          const p = positions[s]
          if (!p) return null
          const isActive = s === activeState
          const isAccept = accept.includes(s)
          const isStart = s === start
          return (
            <g key={s}>
              {isStart && <path d={`M${p.x-40},${p.y} L${p.x-22},${p.y}`} stroke={color} strokeWidth="1.5" markerEnd="url(#arr-automaton)" opacity="0.7"/>}
              <circle cx={p.x} cy={p.y} r={20}
                fill={isActive ? color : 'var(--bg2)'}
                stroke={isActive ? color : isAccept ? color : 'var(--line2)'}
                strokeWidth={isActive ? 0 : 2}
                style={{ transition:'all 0.3s', filter: isActive ? `drop-shadow(0 0 8px ${color})` : 'none' }}
              />
              {isAccept && <circle cx={p.x} cy={p.y} r={16} fill="none" stroke={isActive?'rgba(6,6,10,0.5)':color} strokeWidth="1.5" opacity="0.6"/>}
              <text x={p.x} y={p.y+5} textAnchor="middle" fontSize="12" fontFamily="var(--mono)"
                fill={isActive ? '#06060a' : 'var(--text)'} fontWeight={isActive?'600':'400'}>
                {s}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
})

export default function NFADFAPage() {
  const [presetName, setPresetName] = useState('Ends with ab')
  const nfa = PRESETS[presetName]
  const [dfaResult, setDfaResult] = useState(null)
  const [step, setStep] = useState(-1)
  const [testStr, setTestStr] = useState('aab')
  const [testResult, setTestResult] = useState(null)
  const [activeNFAState, setActiveNFAState] = useState(null)
  const [traceSteps, setTraceSteps] = useState([])

  const convert = () => {
    const result = subsetConstruction(nfa)
    setDfaResult(result)
    setStep(0)
    setTestResult(null)
  }

  const runTest = () => {
    if (!dfaResult) { setTestResult({ ok:false, msg:'Convert to DFA first.' }); return }
    const { rows, acceptStates, syms, startState } = dfaResult
    const stateMap = Object.fromEntries(rows.map(r => [r.state, r]))
    let cur = startState
    const trace = []
    for (const ch of testStr) {
      if (!syms.includes(ch)) { setTestResult({ ok:false, msg:`Symbol '${ch}' not in alphabet {${syms.join(',')}}.` }); setTraceSteps([]); return }
      const row = stateMap[cur]
      const next = row?.trans[ch] || '∅'
      trace.push({ from: cur, sym: ch, to: next })
      cur = next
      // ∅ is a dead/trap state — once we reach it we stay
      if (cur === '∅') break
    }
    // If we stopped early (dead state), fill rest of trace
    if (cur === '∅' && trace.length < testStr.length) {
      for (let i = trace.length; i < testStr.length; i++) trace.push({ from:'∅', sym:testStr[i], to:'∅' })
    }
    const ok = acceptStates.includes(cur)
    setTraceSteps(trace)
    setTestResult({ ok, msg: ok
      ? `✓ ACCEPTED — ended in accept state {${cur}}`
      : `✗ REJECTED — ended in ${cur === '∅' ? 'dead/trap state {∅}' : `non-accepting state {${cur}}`}` })
  }

  const visibleRows = dfaResult ? dfaResult.rows.slice(0, Math.max(step + 1, 0)) : []

  return (
    <main style={{ padding:'0 clamp(1.5rem,5vw,4rem)', maxWidth:1100, margin:'0 auto' }}>
      <PageHeader
        tag="NFA → DFA" tagColor="soft" unit="Unit 1 & 2"
        title={<>Subset<br/>Construction</>}
        subtitle="Convert a Nondeterministic Finite Automaton (including ε-transitions) into an equivalent DFA. Each DFA state represents a set of NFA states — the power set construction."
      />

      <div style={{ display:'grid', gridTemplateColumns:'280px 1fr', gap:20, marginBottom:20 }}>
        {/* Sidebar */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <Panel>
            <Label>Select NFA Preset</Label>
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {Object.keys(PRESETS).map(name => (
                <motion.button key={name} whileTap={{ scale:0.98 }}
                  onClick={() => { setPresetName(name); setDfaResult(null); setStep(-1); setTestResult(null) }}
                  style={{
                    textAlign:'left', padding:'10px 12px', borderRadius:8, cursor:'pointer',
                    background: presetName===name ? 'rgba(168,193,180,0.15)' : 'var(--bg3)',
                    border: presetName===name ? '1px solid rgba(168,193,180,0.3)' : '1px solid var(--line)',
                    color: presetName===name ? 'var(--soft)' : 'var(--text2)',
                    fontFamily:'var(--mono)', fontSize:11, transition:'all 0.15s',
                  }}>{name}</motion.button>
              ))}
            </div>
            <div style={{ marginTop:12, fontSize:11, color:'var(--text3)', lineHeight:1.7, fontFamily:'var(--mono)' }}>
              {nfa.desc}
            </div>
          </Panel>

          <Panel>
            <Label>NFA Formal Definition</Label>
            <div style={{ fontFamily:'var(--mono)', fontSize:11, lineHeight:2.2, color:'var(--text2)' }}>
              {[['Q','States',nfa.states.join(', ')],['Σ','Alphabet',nfa.alphabet.join(', ')],['q₀','Start',nfa.start],['F','Accept',nfa.accept.join(', ')]].map(([sym,name,val]) => (
                <div key={sym}><span style={{ color:'var(--soft)' }}>{sym}</span> <span style={{ color:'var(--text3)' }}>({name})</span> = {'{'+val+'}'}</div>
              ))}
            </div>
          </Panel>
        </div>

        {/* Main content */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* Diagrams row */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            <Panel accent="rgba(168,193,180,0.3)">
              <AutomatonDiagram
                states={nfa.states} transitions={nfa.transitions}
                alphabet={nfa.alphabet} start={nfa.start} accept={nfa.accept}
                activeState={activeNFAState} title="NFA" color="var(--soft)"
              />
            </Panel>
            <Panel accent="rgba(124,152,133,0.3)">
              <Label>NFA Transition Table</Label>
              <table style={{ width:'100%', borderCollapse:'collapse', fontFamily:'var(--mono)', fontSize:11 }}>
                <thead>
                  <tr>
                    <th style={{ padding:'6px 10px', textAlign:'left', color:'var(--text3)', borderBottom:'1px solid var(--line)' }}>State</th>
                    {nfa.alphabet.map(a => <th key={a} style={{ padding:'6px 10px', color:'var(--soft)', borderBottom:'1px solid var(--line)' }}>{a}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {nfa.states.map(s => (
                    <tr key={s} onMouseEnter={() => setActiveNFAState(s)} onMouseLeave={() => setActiveNFAState(null)}
                      style={{ cursor:'default', background: activeNFAState===s ? 'rgba(168,193,180,0.1)' : 'transparent' }}>
                      <td style={{ padding:'6px 10px', borderBottom:'1px solid var(--line)', color: nfa.accept.includes(s)?'var(--primary)':'var(--text)' }}>
                        {s===nfa.start ? '→ ' : ''}{nfa.accept.includes(s) ? '*' : ''}{s}
                      </td>
                      {nfa.alphabet.map(a => (
                        <td key={a} style={{ padding:'6px 10px', borderBottom:'1px solid var(--line)', color:'var(--text2)', textAlign:'center' }}>
                          {(nfa.transitions[s]?.[a] || []).join(',') || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ marginTop:10, fontSize:10, color:'var(--text3)', fontFamily:'var(--mono)' }}>
                → = start state &nbsp; * = accept state
              </div>
            </Panel>
          </div>

          {/* Conversion */}
          <Panel>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14, flexWrap:'wrap', gap:8 }}>
              <div>
                <Label>DFA via Subset Construction</Label>
                <div style={{ fontSize:11, color:'var(--text3)', fontFamily:'var(--mono)' }}>
                  Each DFA state = set of NFA states reachable simultaneously
                </div>
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <Btn onClick={convert} variant="soft">▶ Convert NFA → DFA</Btn>
                {dfaResult && step < dfaResult.rows.length - 1 && (
                  <Btn onClick={() => setStep(s => s + 1)} variant="primary">Next state +1</Btn>
                )}
                {dfaResult && step >= dfaResult.rows.length - 1 && (
                  <Tag color="primary">Complete ✓</Tag>
                )}
              </div>
            </div>

            {!dfaResult && (
              <div style={{ textAlign:'center', padding:'3rem', color:'var(--text3)', fontFamily:'var(--mono)', fontSize:12, border:'1px dashed var(--line)', borderRadius:10 }}>
                Press "Convert NFA → DFA" to begin subset construction
              </div>
            )}

            {dfaResult && (
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontFamily:'var(--mono)', fontSize:11 }}>
                  <thead>
                    <tr style={{ background:'var(--bg3)' }}>
                      <th style={{ padding:'8px 12px', textAlign:'left', color:'var(--text3)', borderBottom:'1px solid var(--line2)', minWidth:160 }}>DFA State (NFA subset)</th>
                      {dfaResult.syms.map(a => <th key={a} style={{ padding:'8px 12px', color:'var(--primary)', borderBottom:'1px solid var(--line2)', minWidth:100 }}>δ( {a} )</th>)}
                      <th style={{ padding:'8px 12px', color:'var(--text3)', borderBottom:'1px solid var(--line2)' }}>ε-closure</th>
                      <th style={{ padding:'8px 12px', color:'var(--text3)', borderBottom:'1px solid var(--line2)' }}>Accept?</th>
                    </tr>
                  </thead>
                  <tbody>
                    <AnimatePresence>
                      {visibleRows.map((row, i) => (
                        <motion.tr key={row.state}
                          initial={{ opacity:0, backgroundColor:'rgba(168,193,180,0.2)' }}
                          animate={{ opacity:1, backgroundColor: i===step ? 'rgba(168,193,180,0.1)' : 'transparent' }}
                          transition={{ duration:0.4 }}>
                          <td style={{ padding:'8px 12px', borderBottom:'1px solid var(--line)', color:'var(--text)' }}>
                            {i===0?'→ ':''}{'{'+row.state+'}'}
                          </td>
                          {dfaResult.syms.map(a => (
                            <td key={a} style={{ padding:'8px 12px', borderBottom:'1px solid var(--line)', color:'var(--text2)', textAlign:'center' }}>
                              {'{'+row.trans[a]+'}'}
                            </td>
                          ))}
                          <td style={{ padding:'8px 12px', borderBottom:'1px solid var(--line)', color:'var(--text3)', fontSize:10 }}>
                            ε({'{'+row.nfaSet.join(',')+'}'}){row.nfaSet.length>0?'='+'{'+row.nfaSet.join(',')+'}':''}
                          </td>
                          <td style={{ padding:'8px 12px', borderBottom:'1px solid var(--line)', textAlign:'center' }}>
                            {row.isAccept ? <span style={{ color:'var(--primary)' }}>★ Yes</span> : <span style={{ color:'var(--text3)' }}>No</span>}
                          </td>
                        </motion.tr>
                      ))}
                    </AnimatePresence>
                  </tbody>
                </table>
                <div style={{ marginTop:8, fontSize:10, color:'var(--text3)', fontFamily:'var(--mono)' }}>
                  Discovered {visibleRows.length} / {dfaResult.rows.length} DFA states
                </div>
              </div>
            )}
          </Panel>

          {/* Test */}
          {dfaResult && (
            <Panel>
              <Label>Test String on Converted DFA</Label>
              <div style={{ display:'flex', gap:10, alignItems:'center', marginBottom:14, flexWrap:'wrap' }}>
                <input value={testStr} onChange={e=>setTestStr(e.target.value)}
                  placeholder="Enter string..."
                  style={{ padding:'9px 14px', fontSize:15, width:200, borderRadius:8 }}
                />
                <Btn onClick={runTest} variant="primary">Run on DFA →</Btn>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                  {(presetName === 'Ends with ab' ? ['ab','aab','bab','b','a','ba'] :
                    presetName === 'Contains "aa"' ? ['aa','baa','bba','b','ab','ba'] :
                    presetName === 'ε-NFA example' ? ['b','bb','ab','a','bba',''] :
                    ['b','ab','abb','a','aa','ba']
                  ).map(ex => (
                    <motion.button key={ex||'ε'} whileTap={{scale:0.95}} onClick={() => setTestStr(ex)}
                      style={{ background:'var(--bg3)', border:'1px solid var(--line)', color:'var(--text2)',
                        padding:'5px 10px', borderRadius:6, cursor:'pointer', fontSize:11, fontFamily:'var(--mono)' }}>
                      {ex || 'ε'}
                    </motion.button>
                  ))}
                </div>
              </div>
              {testResult && <ResultBanner ok={testResult.ok} msg={testResult.msg} />}
              {traceSteps.length > 0 && (
                <div style={{ marginTop:12, display:'flex', gap:6, flexWrap:'wrap', alignItems:'center' }}>
                  <span style={{ fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)' }}>Trace:</span>
                  {traceSteps.map((t,i) => (
                    <React.Fragment key={i}>
                      <span style={{ fontFamily:'var(--mono)', fontSize:10, color:'var(--soft)' }}>{'{'+t.from+'}'}</span>
                      <span style={{ fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)' }}>─[{t.sym}]→</span>
                      <span style={{ fontFamily:'var(--mono)', fontSize:10, color:'var(--primary)' }}>{'{'+t.to+'}'}</span>
                    </React.Fragment>
                  ))}
                </div>
              )}
            </Panel>
          )}
        </div>
      </div>
      <div style={{ height:'3rem' }}/>
    </main>
  )
}
