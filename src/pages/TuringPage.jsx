import React, { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader, Panel, Btn, Tag, Label } from '../components/UI'

const PRESETS = {
  'Binary Increment': {
    desc: 'Increments a binary number by 1. Scans to rightmost bit and carries leftward.',
    states: ['q0','q1','qA','qR'],
    alphabet: ['0','1'],
    blank: '_',
    start: 'q0', accept: 'qA', reject: 'qR',
    transitions: {
      q0: { '0':['q0','0','R'], '1':['q0','1','R'], '_':['q1','_','L'] },
      q1: { '0':['qA','1','R'], '1':['q1','0','L'], '_':['qA','1','R'] },
    },
    input: '1011',
    theory: 'Scans right to find end. Then carries: flips 1→0 leftward until 0 found (flip to 1, done) or exhausted (write 1 at front).',
    testCases: [
      { input: '0', expected: 'accepted', note: '0 → 1' },
      { input: '1', expected: 'accepted', note: '1 → 10' },
      { input: '1011', expected: 'accepted', note: '11 decimal → 12' },
      { input: '111', expected: 'accepted', note: '7 → 8 (1000)' },
    ],
  },
  'Palindrome Checker': {
    desc: 'Accepts palindromes over {a,b}. Marks outermost symbols, works inward.',
    states: ['q0','q1','q2','q3','q4','q5','qA','qR'],
    alphabet: ['a','b','X','Y'],
    blank: '_',
    start: 'q0', accept: 'qA', reject: 'qR',
    transitions: {
      q0: { a:['q1','X','R'], b:['q2','X','R'], X:['q0','X','R'], Y:['q0','Y','R'], _:['qA','_','R'] },
      q1: { a:['q1','a','R'], b:['q1','b','R'], Y:['q1','Y','R'], X:['qA','X','R'], _:['q3','_','L'] },
      q2: { a:['q2','a','R'], b:['q2','b','R'], Y:['q2','Y','R'], X:['qA','X','R'], _:['q4','_','L'] },
      q3: { a:['q5','Y','L'], b:['qR','b','L'], Y:['q3','Y','L'], X:['qA','X','R'], _:['qA','_','L'] },
      q4: { a:['qR','a','L'], b:['q5','Y','L'], Y:['q4','Y','L'], X:['qA','X','R'], _:['qA','_','L'] },
      q5: { a:['q5','a','L'], b:['q5','b','L'], Y:['q5','Y','L'], X:['q0','X','R'], _:['q0','_','R'] },
    },
    input: 'abba',
    theory: 'q0: mark left X (q1=saw a, q2=saw b). Scan right. q3/q4: match right symbol, mark Y. q5: scan back to X. Accept when all X/Y.',
    testCases: [
      { input: 'a',    expected: 'accepted', note: 'Single char = palindrome' },
      { input: 'aa',   expected: 'accepted', note: 'aa is palindrome' },
      { input: 'ab',   expected: 'rejected', note: 'ab is NOT palindrome' },
      { input: 'aba',  expected: 'accepted', note: 'aba is palindrome' },
      { input: 'abba', expected: 'accepted', note: 'abba is palindrome' },
      { input: 'abab', expected: 'rejected', note: 'abab is NOT palindrome' },
      { input: 'aab',  expected: 'rejected', note: 'aab is NOT palindrome' },
      { input: 'bb',   expected: 'accepted', note: 'bb is palindrome' },
    ],
  },
  'aⁿbⁿ Matcher': {
    desc: 'Accepts aⁿbⁿ (n≥1). Impossible for any DFA — requires counting with the tape.',
    states: ['q0','q1','q2','q3','qA','qR'],
    alphabet: ['a','b','X','Y'],
    blank: '_',
    start: 'q0', accept: 'qA', reject: 'qR',
    transitions: {
      q0: { a:['q1','X','R'], Y:['q3','Y','R'], X:['q0','X','R'], b:['qR','b','R'], _:['qR','_','R'] },
      q1: { a:['q1','a','R'], Y:['q1','Y','R'], b:['q2','Y','L'], _:['qR','_','L'], X:['qR','X','R'] },
      q2: { a:['q2','a','L'], Y:['q2','Y','L'], X:['q0','X','R'], b:['qR','b','L'] },
      q3: { Y:['q3','Y','R'], _:['qA','_','R'], a:['qR','a','R'], b:['qR','b','R'] },
    },
    input: 'aaabbb',
    theory: 'Each pass: mark one a→X, scan right to mark one b→Y, scan back. When all a marked, q3 verifies no unmatched b remain.',
    testCases: [
      { input: 'ab',     expected: 'accepted', note: 'n=1' },
      { input: 'aabb',   expected: 'accepted', note: 'n=2' },
      { input: 'aaabbb', expected: 'accepted', note: 'n=3' },
      { input: 'aab',    expected: 'rejected', note: '2 a\'s, 1 b' },
      { input: 'abb',    expected: 'rejected', note: '1 a, 2 b\'s' },
      { input: 'ba',     expected: 'rejected', note: 'Wrong order' },
      { input: 'b',      expected: 'rejected', note: 'Only b\'s' },
      { input: 'a',      expected: 'rejected', note: 'Only a\'s' },
    ],
  },
  'Even-Length Checker': {
    desc: 'Accepts strings over {a,b} with even length (including empty).',
    states: ['q0','q1','qA','qR'],
    alphabet: ['a','b'],
    blank: '_',
    start: 'q0', accept: 'qA', reject: 'qR',
    transitions: {
      q0: { a:['q1','a','R'], b:['q1','b','R'], _:['qA','_','R'] },
      q1: { a:['q0','a','R'], b:['q0','b','R'], _:['qR','_','R'] },
    },
    input: 'abab',
    theory: 'q0 = even count so far, q1 = odd count so far. Accept at blank only from q0.',
    testCases: [
      { input: '',     expected: 'accepted', note: 'Empty = length 0 (even)' },
      { input: 'ab',   expected: 'accepted', note: 'Length 2' },
      { input: 'abab', expected: 'accepted', note: 'Length 4' },
      { input: 'a',    expected: 'rejected', note: 'Length 1' },
      { input: 'aba',  expected: 'rejected', note: 'Length 3' },
      { input: 'ababa',expected: 'rejected', note: 'Length 5' },
    ],
  },
}

function tmStep(tape, head, state, tm) {
  if (state === tm.accept || state === tm.reject) return null
  const sym = tape[head] ?? tm.blank
  const trans = tm.transitions[state]?.[sym]
  if (!trans) return { tape, head, state: tm.reject, halted: true, read: sym, write: sym, dir: '-', prevState: state }
  const [nextState, write, dir] = trans
  const newTape = [...tape]
  while (newTape.length <= head) newTape.push(tm.blank)
  newTape[head] = write
  const newHead = dir === 'R' ? head + 1 : Math.max(0, head - 1)
  while (newTape.length <= newHead + 6) newTape.push(tm.blank)
  return { tape: newTape, head: newHead, state: nextState, halted: nextState === tm.accept || nextState === tm.reject, read: sym, write, dir, prevState: state }
}

function runTMFull(input, tm, maxSteps = 2000) {
  let tape = input.length > 0 ? input.split('').concat(Array(6).fill(tm.blank)) : Array(8).fill(tm.blank)
  let head = 0, state = tm.start
  for (let i = 0; i < maxSteps; i++) {
    const r = tmStep(tape, head, state, tm)
    if (!r) break
    tape = r.tape; head = r.head; state = r.state
    if (r.halted) break
  }
  return { accepted: state === tm.accept, rejected: state === tm.reject, state, tape }
}

export default function TuringPage() {
  const [presetName, setPresetName] = useState('Binary Increment')
  const tm = PRESETS[presetName]

  const tapeRef   = useRef([])
  const headRef   = useRef(0)
  const stateRef  = useRef('')
  const statusRef = useRef('idle')
  const historyRef = useRef([])
  const stepCountRef = useRef(0)
  const intervalRef  = useRef(null)
  const tmRef = useRef(tm)
  tmRef.current = tm

  const [display, setDisplay] = useState({ tape:[], head:0, state:'', status:'idle', history:[], stepCount:0 })
  const [customInput, setCustomInput] = useState('')
  const [speed, setSpeed] = useState(400)
  const [testResults, setTestResults] = useState([])
  const [showTests, setShowTests] = useState(false)

  const syncDisplay = useCallback(() => {
    setDisplay({ tape:[...tapeRef.current], head:headRef.current, state:stateRef.current, status:statusRef.current, history:[...historyRef.current], stepCount:stepCountRef.current })
  }, [])

  const initTape = useCallback((input) => {
    clearInterval(intervalRef.current); intervalRef.current = null
    const t = input.length > 0 ? input.split('').concat(Array(8).fill(tmRef.current.blank)) : Array(10).fill(tmRef.current.blank)
    tapeRef.current = t; headRef.current = 0; stateRef.current = tmRef.current.start
    statusRef.current = 'idle'; historyRef.current = []; stepCountRef.current = 0
    syncDisplay()
  }, [syncDisplay])

  useEffect(() => { initTape(tm.input); setCustomInput(tm.input); setShowTests(false); setTestResults([]) }, [tm])
  useEffect(() => () => clearInterval(intervalRef.current), [])

  const doStep = useCallback(() => {
    const currentTm = tmRef.current
    if (stateRef.current === currentTm.accept || stateRef.current === currentTm.reject || statusRef.current === 'halted') {
      clearInterval(intervalRef.current); return
    }
    stepCountRef.current++
    if (stepCountRef.current > 1000) { statusRef.current = 'halted'; clearInterval(intervalRef.current); syncDisplay(); return }
    const result = tmStep(tapeRef.current, headRef.current, stateRef.current, currentTm)
    if (!result) { statusRef.current = 'halted'; clearInterval(intervalRef.current); syncDisplay(); return }
    historyRef.current = [...historyRef.current.slice(-49), { step:stepCountRef.current, state:result.prevState, head:headRef.current, read:result.read, write:result.write, dir:result.dir, next:result.state }]
    tapeRef.current = result.tape; headRef.current = result.head; stateRef.current = result.state
    if (result.state === currentTm.accept) { statusRef.current = 'accepted'; clearInterval(intervalRef.current) }
    else if (result.state === currentTm.reject) { statusRef.current = 'rejected'; clearInterval(intervalRef.current) }
    syncDisplay()
  }, [syncDisplay])

  const run = useCallback(() => {
    if (['accepted','rejected','halted'].includes(statusRef.current)) return
    clearInterval(intervalRef.current); statusRef.current = 'running'; syncDisplay()
    intervalRef.current = setInterval(doStep, speed)
  }, [doStep, speed, syncDisplay])

  const pause = useCallback(() => { clearInterval(intervalRef.current); statusRef.current = 'paused'; syncDisplay() }, [syncDisplay])
  const reset = useCallback(() => { clearInterval(intervalRef.current); initTape(customInput !== undefined ? customInput : tm.input) }, [customInput, tm, initTape])

  const runTests = useCallback(() => {
    if (!tm.testCases) return
    const results = tm.testCases.map(tc => {
      const r = runTMFull(tc.input, tm, 2000)
      const pass = tc.expected === 'accepted' ? r.accepted : r.rejected
      return { ...tc, actual: r.accepted ? 'accepted' : 'rejected', pass }
    })
    setTestResults(results); setShowTests(true)
  }, [tm])

  const { tape, head, state, status, history, stepCount } = display
  const WINDOW = 22, winStart = Math.max(0, head - 8)
  const winTape = tape.slice(winStart, winStart + WINDOW), visHead = head - winStart
  const isTerminal = ['accepted','rejected','halted'].includes(status)
  const SC = { accepted:'var(--primary)', rejected:'var(--gentle)', running:'var(--soft)', paused:'var(--warm)', halted:'var(--warm)', idle:'var(--text3)' }
  const SL = { accepted:'ACCEPTED ✓', rejected:'REJECTED ✗', running:'RUNNING…', paused:'PAUSED', halted:'HALTED (limit)', idle:'READY' }

  return (
    <main style={{ padding:'0 clamp(1.5rem,5vw,4rem)', maxWidth:1100, margin:'0 auto' }}>
      <PageHeader tag="Turing Machine" tagColor="primary" unit="Unit 5" title={<>Tape<br/>Simulator</>}
        subtitle="A Turing Machine reads and writes symbols on an infinite tape, moving left or right based on the current state and symbol. It is the most powerful model of computation ever conceived." />

      <div style={{ display:'grid', gridTemplateColumns:'260px 1fr', gap:20, marginBottom:20 }}>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <Panel>
            <Label>Preset Programs</Label>
            {Object.keys(PRESETS).map(name => (
              <motion.button key={name} whileTap={{scale:0.97}} onClick={() => setPresetName(name)}
                style={{ display:'block', width:'100%', textAlign:'left', padding:'10px 12px', borderRadius:8, cursor:'pointer', marginBottom:6,
                  background: presetName===name ? 'rgba(124,152,133,0.15)' : 'var(--bg3)', border: presetName===name ? '1px solid rgba(124,152,133,0.3)' : '1px solid var(--line)',
                  color: presetName===name ? 'var(--primary)' : 'var(--text2)', fontFamily:'var(--mono)', fontSize:11, transition:'all 0.15s' }}>{name}</motion.button>
            ))}
          </Panel>
          <Panel>
            <Label>TM Definition</Label>
            <div style={{ fontFamily:'var(--mono)', fontSize:10, lineHeight:2.1, color:'var(--text2)' }}>
              <div><span style={{color:'var(--primary)'}}>Q</span> = {'{'+tm.states.join(', ')+'}'}</div>
              <div><span style={{color:'var(--primary)'}}>Σ</span> = {'{'+tm.alphabet.join(', ')+'}'}</div>
              <div><span style={{color:'var(--primary)'}}>q₀</span> = {tm.start}</div>
              <div><span style={{color:'var(--primary)'}}>qₐ</span> = <span style={{color:'var(--primary)'}}>{tm.accept}</span></div>
              <div><span style={{color:'var(--primary)'}}>qᵣ</span> = <span style={{color:'var(--gentle)'}}>{tm.reject}</span></div>
              <div><span style={{color:'var(--primary)'}}>⊔</span> = blank</div>
            </div>
            <div style={{ marginTop:12, fontSize:11, color:'var(--text3)', lineHeight:1.7 }}>{tm.theory}</div>
          </Panel>
        </div>

        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <Panel accent="rgba(124,152,133,0.3)">
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16, flexWrap:'wrap', gap:8 }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ fontFamily:'var(--mono)', fontSize:12, color:'var(--text3)' }}>State:</div>
                <motion.div key={state} initial={{scale:0.85,opacity:0}} animate={{scale:1,opacity:1}}
                  style={{ fontFamily:'var(--mono)', fontSize:14, fontWeight:600, color:status==='accepted'?'var(--primary)':status==='rejected'?'var(--gentle)':'var(--soft)',
                    padding:'4px 12px', background:'var(--bg)', borderRadius:6, border:'1px solid var(--line2)' }}>{state}</motion.div>
                <div style={{ fontFamily:'var(--mono)', fontSize:10, color:SC[status] }}>{SL[status]}</div>
              </div>
              <div style={{ fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)' }}>Head: {head} | Steps: {stepCount}</div>
            </div>

            <div style={{ overflowX:'auto', marginBottom:20 }}>
              <div style={{ display:'flex', gap:0, minWidth:'max-content', padding:'8px 0' }}>
                {winTape.map((sym, i) => {
                  const isHead = i === visHead
                  return (
                    <motion.div key={winStart+i} animate={{ background: isHead ? 'rgba(124,152,133,0.2)' : 'var(--bg3)' }} transition={{ duration:0.15 }}
                      style={{ width:44, height:52, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
                        border: isHead ? '1.5px solid rgba(124,152,133,0.6)' : '1px solid var(--line)', borderRadius: isHead ? 8 : 4,
                        position:'relative', boxShadow: isHead ? '0 0 16px rgba(124,152,133,0.3)' : 'none', flexShrink:0 }}>
                      <span style={{ fontFamily:'var(--mono)', fontSize:18, fontWeight:700, color: isHead?'var(--primary)':sym===tm.blank?'var(--text3)':'var(--text)' }}>
                        {sym === tm.blank ? '⊔' : sym}
                      </span>
                      <span style={{ fontFamily:'var(--mono)', fontSize:8, color:'var(--text3)', position:'absolute', bottom:2 }}>{winStart+i}</span>
                      {isHead && <div style={{ position:'absolute', top:-18, fontSize:13, color:'var(--primary)' }}>▼</div>}
                    </motion.div>
                  )
                })}
              </div>
            </div>

            <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap', marginBottom:14 }}>
              <Btn onClick={doStep} disabled={isTerminal||status==='running'} variant="ghost">Step →</Btn>
              {status!=='running' ? <Btn onClick={run} disabled={isTerminal} variant="primary">▶ Run</Btn> : <Btn onClick={pause} variant="warm">⏸ Pause</Btn>}
              <Btn onClick={reset} variant="gentle">↺ Reset</Btn>
              <Btn onClick={runTests} variant="soft">✓ Run All Tests</Btn>
              <div style={{ display:'flex', alignItems:'center', gap:8, marginLeft:'auto' }}>
                <span style={{ fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)' }}>Speed</span>
                <input type="range" min={50} max={900} step={50} value={1000-speed}
                  onChange={e => { const ns=1000-parseInt(e.target.value); setSpeed(ns); if(status==='running'){clearInterval(intervalRef.current);intervalRef.current=setInterval(doStep,ns)} }}
                  style={{ width:80 }} />
                <span style={{ fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)' }}>{Math.round(1000/speed*10)/10}x</span>
              </div>
            </div>

            <div style={{ display:'flex', gap:8, alignItems:'center' }}>
              <span style={{ fontFamily:'var(--mono)', fontSize:11, color:'var(--text3)', whiteSpace:'nowrap' }}>Custom input:</span>
              <input value={customInput} onChange={e=>setCustomInput(e.target.value)}
                style={{ flex:1, padding:'6px 12px', fontSize:14, fontFamily:'var(--mono)', borderRadius:6 }} placeholder={tm.input} />
              <Btn onClick={() => initTape(customInput)} variant="ghost">Load</Btn>
            </div>
          </Panel>

          {showTests && testResults.length > 0 && (
            <Panel>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
                <Label>Test Results — {testResults.filter(r=>r.pass).length}/{testResults.length} passed</Label>
                <button onClick={()=>setShowTests(false)} style={{ background:'none', border:'none', color:'var(--text3)', cursor:'pointer', fontSize:16 }}>✕</button>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))', gap:8 }}>
                {testResults.map((r,i) => (
                  <div key={i} style={{ padding:'8px 12px', borderRadius:8,
                    background:r.pass?'rgba(124,152,133,0.1)':'rgba(244,200,179,0.1)',
                    border:`1px solid ${r.pass?'rgba(124,152,133,0.3)':'rgba(244,200,179,0.25)'}`, fontFamily:'var(--mono)', fontSize:11 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                      <span style={{ color:r.pass?'var(--primary)':'var(--gentle)', fontWeight:600 }}>{r.pass?'✓':'✗'} "{r.input||'ε'}"</span>
                      <span style={{ color:r.actual==='accepted'?'var(--primary)':'var(--gentle)' }}>{r.actual}</span>
                    </div>
                    <div style={{ color:'var(--text3)', fontSize:10 }}>{r.note}</div>
                    {!r.pass && <div style={{ color:'var(--warm)', fontSize:10, marginTop:2 }}>Expected: {r.expected}</div>}
                  </div>
                ))}
              </div>
            </Panel>
          )}

          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
            <Panel style={{ maxHeight:300, overflowY:'auto' }}>
              <Label>Transition Function δ</Label>
              <table style={{ width:'100%', borderCollapse:'collapse', fontFamily:'var(--mono)', fontSize:10 }}>
                <thead><tr>{['State','Read','Write','Move','Next'].map(h=><th key={h} style={{ padding:'5px 8px', color:'var(--text3)', borderBottom:'1px solid var(--line)', textAlign:'left', fontWeight:500 }}>{h}</th>)}</tr></thead>
                <tbody>
                  {Object.entries(tm.transitions).flatMap(([st,syms])=>
                    Object.entries(syms).map(([sym,[next,write,dir]])=>{
                      const isActive=st===state&&sym===(tape[head]??tm.blank)
                      return (<motion.tr key={`${st}-${sym}`} animate={{background:isActive?'rgba(124,152,133,0.15)':'transparent'}} style={{borderBottom:'1px solid var(--line)'}}>
                        <td style={{padding:'5px 8px',color:isActive?'var(--primary)':'var(--text)'}}>{st}</td>
                        <td style={{padding:'5px 8px',color:'var(--soft)'}}>{sym}</td>
                        <td style={{padding:'5px 8px',color:'var(--warm)'}}>{write}</td>
                        <td style={{padding:'5px 8px',color:'var(--accent)'}}>{dir}</td>
                        <td style={{padding:'5px 8px',color:next===tm.accept?'var(--primary)':next===tm.reject?'var(--gentle)':'var(--text2)'}}>{next}</td>
                      </motion.tr>)
                    })
                  )}
                </tbody>
              </table>
            </Panel>

            <Panel style={{ maxHeight:300, overflowY:'auto' }}>
              <Label>Execution History ({history.length} steps)</Label>
              {history.length===0 && <div style={{fontSize:11,color:'var(--text3)',fontFamily:'var(--mono)'}}>No steps yet. Press Step or Run.</div>}
              <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                {[...history].reverse().map(h=>(
                  <div key={h.step} style={{fontSize:10,fontFamily:'var(--mono)',padding:'5px 8px',background:'var(--bg3)',borderRadius:4,display:'flex',gap:6,flexWrap:'wrap'}}>
                    <span style={{color:'var(--text3)'}}>#{h.step}</span>
                    <span style={{color:'var(--text)'}}>{h.state}</span>
                    <span style={{color:'var(--text3)'}}>read</span><span style={{color:'var(--soft)'}}>{h.read}</span>
                    <span style={{color:'var(--text3)'}}>→w</span><span style={{color:'var(--warm)'}}>{h.write}</span>
                    <span style={{color:'var(--accent)'}}>{h.dir}</span>
                    <span style={{color:'var(--text3)'}}>→</span>
                    <span style={{color:h.next===tm.accept?'var(--primary)':h.next===tm.reject?'var(--gentle)':'var(--text)'}}>{h.next}</span>
                  </div>
                ))}
              </div>
            </Panel>
          </div>

          {history.length > 0 && (
            <Panel>
              <Label>Instantaneous Description (ID)</Label>
              <div style={{ fontFamily:'var(--mono)', fontSize:13, color:'var(--text2)', padding:'10px', background:'var(--bg)', borderRadius:8, border:'1px solid var(--line)' }}>
                <span style={{color:'var(--text3)'}}>⊢ </span>
                <span style={{color:'var(--text)'}}>{tape.slice(0,head).map(s=>s===tm.blank?'⊔':s).join('')}</span>
                <span style={{background:'rgba(124,152,133,0.3)',color:'var(--primary)',padding:'1px 5px',borderRadius:4,border:'1px solid rgba(124,152,133,0.4)',margin:'0 1px'}}>{state}</span>
                <span style={{color:'var(--text)'}}>{tape.slice(head).map(s=>s===tm.blank?'⊔':s).join('').replace(/⊔+$/,'')||'⊔'}</span>
              </div>
              <div style={{marginTop:8,fontSize:11,color:'var(--text3)',fontFamily:'var(--mono)'}}>Format: (tape before head) [state] (tape from head) | ⊔ = blank</div>
            </Panel>
          )}
        </div>
      </div>
      <div style={{height:'3rem'}}/>
    </main>
  )
}
