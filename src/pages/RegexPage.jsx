import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader, Panel, Btn, Tag, Label, ResultBanner, Mono } from '../components/UI'

const EXAMPLES = [
  { regex:'(a|b)*ab', desc:'Strings ending in "ab"' },
  { regex:'a*b+', desc:'Zero or more a followed by one or more b' },
  { regex:'(ab)*', desc:'Even-length strings alternating a,b' },
  { regex:'a(b|c)*d', desc:'Starts with a, ends with d' },
  { regex:'0(0|1)*1', desc:'Binary: starts with 0, ends with 1' },
  { regex:'(a|b)(a|b)(a|b)', desc:'All 3-char strings over {a,b}' },
]

function buildThompsonSteps(regex) {
  const steps = []
  const chars = [...new Set(regex.replace(/[*()|+?]/g,'').split(''))].filter(c=>c.trim())

  steps.push({
    phase: 'Parse',
    title: 'Tokenization',
    code: regex,
    detail: `Input regex "${regex}" → tokenize into: ${regex.split('').map(c=>`'${c}'`).join(', ')}`,
    visual: 'parse',
    tokens: regex.split(''),
  })

  chars.forEach(c => {
    steps.push({
      phase: 'Base',
      title: `NFA for '${c}'`,
      code: `q_i ──${c}──▶ q_f`,
      detail: `Base case: single symbol '${c}'. Two states — initial q_i and accept q_f. One transition labeled '${c}'.`,
      visual: 'base', symbol: c,
    })
  })

  if (regex.includes('|')) {
    steps.push({
      phase: 'Union',
      title: 'Union Construction  A | B',
      code: `q_new ──ε──▶ A_start\nq_new ──ε──▶ B_start\nA_end  ──ε──▶ q_acc\nB_end  ──ε──▶ q_acc`,
      detail: 'For A|B: Create new start q_new and new accept q_acc. Add ε-transitions from q_new to both A and B starts. Connect both ends to q_acc via ε.',
      visual: 'union',
    })
  }

  if (regex.includes('*') || regex.includes('+')) {
    steps.push({
      phase: 'Star',
      title: 'Kleene Star  A*',
      code: `q_new ──ε──▶ A_start\nq_new ──ε──▶ q_acc\nA_end  ──ε──▶ A_start  (loop)\nA_end  ──ε──▶ q_acc`,
      detail: 'For A*: New start and accept. ε from new_start to A and to new_accept. ε from A_end back to A_start (the loop) and to new_accept.',
      visual: 'star',
    })
  }

  steps.push({
    phase: 'Concat',
    title: 'Concatenation  AB',
    code: `A_end ──ε──▶ B_start`,
    detail: 'Concatenate sub-NFAs: the accept state of A becomes connected via ε to the start state of B. Simple but powerful.',
    visual: 'concat',
  })

  steps.push({
    phase: 'Final',
    title: 'Complete NFA',
    code: `L(NFA) = L(${regex})`,
    detail: `The final NFA accepts exactly the strings matched by "${regex}". Every string in the language traces at least one accepting path through the automaton.`,
    visual: 'final',
  })

  return steps
}

const PHASE_COLORS = {
  Parse: 'accent', Base: 'soft', Union: 'warm', Star: 'primary', Concat: 'soft', Final: 'primary',
}

const VisualNFA = ({ type, symbol }) => {
  if (type === 'base') return (
    <svg viewBox="0 0 300 80" style={{ width:'100%', maxWidth:300 }}>
      <defs><marker id="a2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3z" fill="var(--soft)"/></marker></defs>
      <circle cx={60} cy={40} r={22} fill="var(--bg3)" stroke="var(--soft)" strokeWidth="1.5"/>
      <text x={60} y={45} textAnchor="middle" fontSize="12" fill="var(--text)" fontFamily="var(--mono)">q_i</text>
      <path d="M20,40 L38,40" stroke="var(--soft)" strokeWidth="1.5" markerEnd="url(#a2)"/>
      <path d="M82,40 L200,40" stroke="var(--soft)" strokeWidth="1.5" markerEnd="url(#a2)"/>
      <text x={140} y={33} textAnchor="middle" fontSize="13" fill="var(--primary)" fontFamily="var(--mono)" fontWeight="600">{symbol}</text>
      <circle cx={222} cy={40} r={22} fill="var(--bg3)" stroke="var(--primary)" strokeWidth="1.5"/>
      <circle cx={222} cy={40} r={17} fill="none" stroke="var(--primary)" strokeWidth="1" opacity="0.5"/>
      <text x={222} y={45} textAnchor="middle" fontSize="12" fill="var(--text)" fontFamily="var(--mono)">q_f</text>
    </svg>
  )
  if (type === 'union') return (
    <svg viewBox="0 0 360 140" style={{ width:'100%', maxWidth:360 }}>
      <defs><marker id="a3" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3z" fill="var(--accent)"/></marker></defs>
      {/* new start */}
      <circle cx={50} cy={70} r={18} fill="var(--bg3)" stroke="var(--accent)" strokeWidth="1.5"/>
      <text x={50} y={74} textAnchor="middle" fontSize="10" fill="var(--text)" fontFamily="var(--mono)">q_n</text>
      {/* A box */}
      <rect x={120} y={20} width={70} height={36} rx={6} fill="rgba(26,240,212,0.1)" stroke="var(--soft)" strokeWidth="1"/>
      <text x={155} y={43} textAnchor="middle" fontSize="12" fill="var(--soft)" fontFamily="var(--mono)">NFA A</text>
      {/* B box */}
      <rect x={120} y={85} width={70} height={36} rx={6} fill="rgba(212,165,116,0.12)" stroke="var(--accent)" strokeWidth="1"/>
      <text x={155} y={108} textAnchor="middle" fontSize="12" fill="var(--accent)" fontFamily="var(--mono)">NFA B</text>
      {/* new accept */}
      <circle cx={310} cy={70} r={18} fill="var(--bg3)" stroke="var(--primary)" strokeWidth="1.5"/>
      <circle cx={310} cy={70} r={13} fill="none" stroke="var(--primary)" strokeWidth="1"/>
      <text x={310} y={74} textAnchor="middle" fontSize="10" fill="var(--text)" fontFamily="var(--mono)">q_a</text>
      {/* edges */}
      <path d="M68,62 L120,38" stroke="var(--accent)" strokeWidth="1.2" markerEnd="url(#a3)" opacity="0.7"/>
      <path d="M68,78 L120,103" stroke="var(--accent)" strokeWidth="1.2" markerEnd="url(#a3)" opacity="0.7"/>
      <path d="M190,38 L292,62" stroke="var(--primary)" strokeWidth="1.2" markerEnd="url(#a3)" opacity="0.7"/>
      <path d="M190,103 L292,78" stroke="var(--primary)" strokeWidth="1.2" markerEnd="url(#a3)" opacity="0.7"/>
      <text x={88} y={50} fontSize="10" fill="var(--accent)" fontFamily="var(--mono)">ε</text>
      <text x={88} y={98} fontSize="10" fill="var(--accent)" fontFamily="var(--mono)">ε</text>
      <text x={238} y={50} fontSize="10" fill="var(--primary)" fontFamily="var(--mono)">ε</text>
      <text x={238} y={98} fontSize="10" fill="var(--primary)" fontFamily="var(--mono)">ε</text>
    </svg>
  )
  if (type === 'star') return (
    <svg viewBox="0 0 360 130" style={{ width:'100%', maxWidth:360 }}>
      <defs><marker id="a4" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3z" fill="var(--warm)"/></marker></defs>
      <circle cx={50} cy={65} r={18} fill="var(--bg3)" stroke="var(--warm)" strokeWidth="1.5"/>
      <text x={50} y={69} textAnchor="middle" fontSize="10" fill="var(--text)" fontFamily="var(--mono)">q_n</text>
      <rect x={120} y={45} width={130} height={40} rx={6} fill="rgba(124,152,133,0.12)" stroke="var(--primary)" strokeWidth="1"/>
      <text x={185} y={70} textAnchor="middle" fontSize="12" fill="var(--primary)" fontFamily="var(--mono)">NFA A</text>
      <circle cx={310} cy={65} r={18} fill="var(--bg3)" stroke="var(--primary)" strokeWidth="1.5"/>
      <circle cx={310} cy={65} r={13} fill="none" stroke="var(--primary)" strokeWidth="1"/>
      <text x={310} y={69} textAnchor="middle" fontSize="10" fill="var(--text)" fontFamily="var(--mono)">q_a</text>
      {/* loop back */}
      <path d="M185,45 C185,10 185,10 185,45" stroke="var(--warm)" strokeWidth="1.2" markerEnd="url(#a4)" strokeDasharray="4,2" opacity="0.7"/>
      <text x={195} y={22} fontSize="10" fill="var(--warm)" fontFamily="var(--mono)">ε (loop)</text>
      {/* normal edges */}
      <path d="M68,65 L120,65" stroke="var(--warm)" strokeWidth="1.2" markerEnd="url(#a4)" opacity="0.7"/>
      <path d="M250,65 L292,65" stroke="var(--primary)" strokeWidth="1.2" markerEnd="url(#a4)" opacity="0.7"/>
      <path d="M68,72 L68,110 L292,110 L292,72" stroke="var(--warm)" strokeWidth="1" markerEnd="url(#a4)" strokeDasharray="3,2" opacity="0.5"/>
      <text x={70} y={55} fontSize="10" fill="var(--warm)" fontFamily="var(--mono)">ε</text>
      <text x={255} y={55} fontSize="10" fill="var(--primary)" fontFamily="var(--mono)">ε</text>
      <text x={170} y={125} fontSize="10" fill="var(--warm)" fontFamily="var(--mono)">ε (skip — zero matches)</text>
    </svg>
  )
  return null
}

export default function RegexPage() {
  const [regex, setRegex] = useState('(a|b)*ab')
  const [steps, setSteps] = useState([])
  const [activeStep, setActiveStep] = useState(0)
  const [testStr, setTestStr] = useState('aab')
  const [result, setResult] = useState(null)
  const [built, setBuilt] = useState(false)

  const build = () => {
    const s = buildThompsonSteps(regex)
    setSteps(s)
    setActiveStep(0)
    setBuilt(true)
    setResult(null)
  }

  // Safe regex construction with input validation
  const buildSafeRegex = (userRegex) => {
    // Validate regex input
    if (!userRegex || typeof userRegex !== 'string') {
      throw new Error('Invalid regex input')
    }
    
    // Length limit to prevent ReDoS attacks
    if (userRegex.length > 100) {
      throw new Error('Regex too long (max 100 characters)')
    }
    
    // Whitelist allowed characters for regex (including valid operators)
    const allowedChars = /^[a-zA-Z0-9()*+?|[\]{}._-]+$/
    if (!allowedChars.test(userRegex)) {
      throw new Error('Invalid characters in regex')
    }
    
    // Only escape truly dangerous characters that could cause injection
    // Preserve valid regex operators: *, +, ?, |, (), [], {}
    const sanitized = userRegex.replace(/[.^$\\]/g, '\\$&')
    return new RegExp('^(?:' + sanitized + ')$')
  }

  const testMatch = () => {
    try {
      const r = buildSafeRegex(regex)
      const ok = r.test(testStr)
      setResult({ ok, msg: ok ? `✓ "${testStr}" is in L(${regex})` : `✗ "${testStr}" is NOT in L(${regex})` })
    } catch(e) {
      setResult({ ok:false, msg:'Invalid regex: ' + e.message })
    }
  }

  const cur = steps[activeStep]

  return (
    <main style={{ padding:'0 clamp(1.5rem,5vw,4rem)', maxWidth:1100, margin:'0 auto' }}>
      <PageHeader
        tag="Regex → NFA" tagColor="accent" unit="Unit 2"
        title={<>Thompson's<br/>Construction</>}
        subtitle="Thompson's algorithm converts any regular expression into an ε-NFA using three recursive rules: base case (single symbol), union (|), concatenation, and Kleene star (*). The result is provably equivalent to the original regex."
      />

      <div style={{ display:'grid', gridTemplateColumns:'1fr 340px', gap:20, marginBottom:20 }}>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          {/* Input */}
          <Panel>
            <Label>Regular Expression Input</Label>
            <div style={{ display:'flex', gap:10, marginBottom:12, flexWrap:'wrap' }}>
              <input value={regex} onChange={e=>setRegex(e.target.value)}
                style={{ flex:1, minWidth:200, padding:'11px 16px', fontSize:18, letterSpacing:'0.05em', color:'var(--primary)', borderRadius:8 }}
                placeholder="Enter regex..."
              />
              <Btn onClick={build} variant="primary">Build NFA →</Btn>
            </div>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {EXAMPLES.map(ex => (
                <motion.button key={ex.regex} whileTap={{scale:0.95}} onClick={()=>setRegex(ex.regex)}
                  title={ex.desc}
                  style={{ background:'var(--bg3)', border:'1px solid var(--line)', color:'var(--text2)',
                    padding:'5px 12px', borderRadius:6, cursor:'pointer', fontSize:12, fontFamily:'var(--mono)' }}>
                  {ex.regex}
                </motion.button>
              ))}
            </div>
          </Panel>

          {/* Steps */}
          {built && steps.length > 0 && (
            <Panel>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
                <Label>Construction Steps ({activeStep+1}/{steps.length})</Label>
                <div style={{ display:'flex', gap:6 }}>
                  <Btn onClick={()=>setActiveStep(s=>Math.max(0,s-1))} disabled={activeStep===0} variant="ghost">← Prev</Btn>
                  <Btn onClick={()=>setActiveStep(s=>Math.min(steps.length-1,s+1))} disabled={activeStep===steps.length-1} variant="violet">Next →</Btn>
                </div>
              </div>

              {/* Step dots */}
              <div style={{ display:'flex', gap:6, marginBottom:16, flexWrap:'wrap' }}>
                {steps.map((s,i) => (
                  <motion.button key={i} onClick={()=>setActiveStep(i)} whileTap={{scale:0.9}}
                    style={{ width:8, height:8, borderRadius:4, border:'none', cursor:'pointer',
                      background: i===activeStep ? 'var(--primary)' : i<activeStep ? 'var(--text3)' : 'var(--bg4)' }}
                  />
                ))}
              </div>

              <AnimatePresence mode="wait">
                {cur && (
                  <motion.div key={activeStep} initial={{opacity:0,x:12}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-12}} transition={{duration:0.25}}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:14 }}>
                      <Tag color={PHASE_COLORS[cur.phase] || 'soft'}>{cur.phase}</Tag>
                      <span style={{ fontFamily:'var(--display)', fontSize:18, fontWeight:700, color:'var(--text)' }}>{cur.title}</span>
                    </div>
                    <p style={{ fontSize:13, color:'var(--text2)', lineHeight:1.75, marginBottom:14 }}>{cur.detail}</p>
                    <div style={{ fontFamily:'var(--mono)', fontSize:12, padding:'14px 16px', background:'var(--bg)', borderRadius:8, border:'1px solid var(--line)', color:'var(--primary)', whiteSpace:'pre', marginBottom:14 }}>{cur.code}</div>
                    {cur.visual && cur.visual !== 'parse' && cur.visual !== 'concat' && cur.visual !== 'final' && (
                      <div style={{ marginTop:12 }}>
                        <VisualNFA type={cur.visual} symbol={cur.symbol}/>
                      </div>
                    )}
                    {cur.visual === 'parse' && cur.tokens && (
                      <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginTop:8 }}>
                        {cur.tokens.map((t,i) => (
                          <div key={i} style={{ fontFamily:'var(--mono)', fontSize:14, padding:'6px 10px',
                            borderRadius:6, background:'var(--bg3)', color: '()|*+?'.includes(t)?'var(--warm)':'var(--soft)',
                            border:'1px solid var(--line)' }}>{t}</div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </Panel>
          )}

          {/* Test */}
          <Panel>
            <Label>Test String Matching</Label>
            <div style={{ display:'flex', gap:10, alignItems:'center', marginBottom:12, flexWrap:'wrap' }}>
              <input value={testStr} onChange={e=>setTestStr(e.target.value)}
                style={{ padding:'9px 14px', fontSize:15, width:200, borderRadius:8 }}
                placeholder="Test string..."
              />
              <Btn onClick={testMatch} variant="violet">Match</Btn>
            </div>
            {result && <ResultBanner ok={result.ok} msg={result.msg}/>}
            <div style={{ marginTop:12, display:'flex', gap:6, flexWrap:'wrap' }}>
              {['aab','ab','b','aaab','ba','abab',''].map(ex=>(
                <motion.button key={ex||'ε'} whileTap={{scale:0.95}} onClick={()=>setTestStr(ex)}
                  style={{ background:'var(--bg3)', border:'1px solid var(--line)', color:'var(--text2)',
                    padding:'4px 10px', borderRadius:6, cursor:'pointer', fontSize:11, fontFamily:'var(--mono)' }}>
                  {ex||'ε'}
                </motion.button>
              ))}
            </div>
          </Panel>
        </div>

        {/* Reference sidebar */}
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <Panel accent="rgba(155,122,255,0.3)">
            <Label>Thompson's Construction Rules</Label>
            {[
              { op:'ε', name:'Empty', rule:'Two states, one ε-transition. Accepts only empty string.', color:'var(--text2)' },
              { op:'a', name:'Symbol', rule:'Two states, one transition on symbol a.', color:'var(--soft)' },
              { op:'A|B', name:'Union', rule:'New start + accept. ε to both. Both ends ε to new accept.', color:'var(--warm)' },
              { op:'AB', name:'Concat', rule:'A_accept → ε → B_start. Sequential composition.', color:'var(--accent)' },
              { op:'A*', name:'Star', rule:'New start+accept. Loop from A_end to A_start. ε-skip path.', color:'var(--primary)' },
            ].map(item => (
              <div key={item.op} style={{ marginBottom:12, padding:'10px 12px', background:'var(--bg3)', borderRadius:8 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:6 }}>
                  <span style={{ fontFamily:'var(--mono)', fontSize:16, color:item.color, fontWeight:600, minWidth:36 }}>{item.op}</span>
                  <span style={{ fontSize:12, fontWeight:600, color:'var(--text)' }}>{item.name}</span>
                </div>
                <div style={{ fontSize:11, color:'var(--text2)', lineHeight:1.6 }}>{item.rule}</div>
              </div>
            ))}
          </Panel>

          <Panel>
            <Label>Operator Precedence</Label>
            <div style={{ fontFamily:'var(--mono)', fontSize:11, color:'var(--text2)', lineHeight:2 }}>
              <div><span style={{ color:'var(--primary)' }}>1st (highest)</span> — Kleene star *</div>
              <div><span style={{ color:'var(--soft)' }}>2nd</span> — Concatenation ·</div>
              <div><span style={{ color:'var(--warm)' }}>3rd (lowest)</span> — Union |</div>
              <div style={{ marginTop:8, color:'var(--text3)', fontSize:10 }}>Parentheses override precedence</div>
            </div>
          </Panel>

          <Panel>
            <Label>Key Theorem</Label>
            <div style={{ fontSize:12, color:'var(--text2)', lineHeight:1.75 }}>
              For every regular expression R, Thompson's construction produces an ε-NFA N such that:
            </div>
            <div style={{ fontFamily:'var(--mono)', fontSize:12, color:'var(--primary)', marginTop:10, padding:'10px', background:'var(--bg)', borderRadius:8, border:'1px solid var(--line)', lineHeight:2 }}>
              L(N) = L(R)
            </div>
            <div style={{ fontSize:11, color:'var(--text3)', marginTop:8, lineHeight:1.6 }}>
              The NFA has exactly 2 × |R| states (one start + one accept per sub-expression).
            </div>
          </Panel>
        </div>
      </div>
      <div style={{height:'3rem'}}/>
    </main>
  )
}
