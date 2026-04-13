import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader, Panel, Btn, Tag, Label, ResultBanner } from '../components/UI'

const DEMOS = {
  'aⁿbⁿ': {
    title: 'aⁿbⁿ Language',
    formal: '{ aⁿbⁿ | n ≥ 1 }',
    type: 'Context-Free (not Regular)',
    desc: 'Strings with equal numbers of a\'s followed by b\'s. Requires counting — far beyond any finite automaton.',
    dfaVerdict: 'IMPOSSIBLE — No DFA exists for this language.',
    dfaReason: 'A DFA has a fixed finite number of states k. For input aⁿbⁿ with n > k, by the Pigeonhole Principle, some state must repeat while reading the a\'s. Pumping that portion breaks the equal-count property.',
    tmReason: 'The TM marks each a with X, scans right to mark matching b with Y, scans back. Repeats until all matched. Accept if tape is all X/Y, reject on mismatch.',
    check: s => {
      if (!s.match(/^a*b*$/)) return { ok:false, reason:`Not of form aⁿbⁿ — contains invalid characters or wrong order.` }
      const m = s.match(/^(a*)(b*)$/)
      const [,as,bs] = m
      const ok = as.length === bs.length && as.length > 0
      return { ok, reason: ok ? `✓ a=${as.length}, b=${bs.length}. Equal! TM accepts.` : `✗ a=${as.length} ≠ b=${bs.length}. TM rejects.` }
    },
    examples:['ab','aabb','aaabbb','aaaabbbb','aab','abb','b','aabbb'],
    pumping: {
      p: 3,
      w: 'aaabbb',
      split: 'w = a·aa·bbb where x=a, y=aa, z=bbb',
      pump: 'xy²z = a·aaaa·bbb = aaaaa·bbb — 5 a\'s but only 3 b\'s → NOT in L',
      conclusion: 'Pumping any y (within first p chars) always increases a\'s without b\'s → contradiction ∎',
    }
  },
  'aⁿbⁿcⁿ': {
    title: 'aⁿbⁿcⁿ Language',
    formal: '{ aⁿbⁿcⁿ | n ≥ 1 }',
    type: 'Context-Sensitive (not CFL)',
    desc: 'Three equal groups of a, b, c. Not even context-free — no PDA can handle this. Only a Turing Machine can.',
    dfaVerdict: 'IMPOSSIBLE — Not even context-free. DFA has no chance.',
    dfaReason: 'Proven non-context-free by the Pumping Lemma for CFLs. Any pumping string cannot simultaneously maintain equal counts of all three symbols.',
    tmReason: 'TM makes passes: each pass marks one a (→X), one b (→Y), one c (→Z). Accepts only when all three are exhausted simultaneously.',
    check: s => {
      if (!s.match(/^a*b*c*$/)) return { ok:false, reason:'Not of form aⁿbⁿcⁿ.' }
      const m = s.match(/^(a*)(b*)(c*)$/)
      const [,as,bs,cs] = m
      const ok = as.length===bs.length && bs.length===cs.length && as.length>0
      return { ok, reason: ok ? `✓ a=${as.length}, b=${bs.length}, c=${cs.length}. All equal! TM accepts.` : `✗ a=${as.length}, b=${bs.length}, c=${cs.length}. Not all equal. TM rejects.` }
    },
    examples:['abc','aabbcc','aaabbbccc','aabbc','abbc','ab'],
    pumping: {
      p: 3,
      w: 'aaabbbccc',
      split: 'Any split w=uvxyz with |vxy|≤p means vxy spans at most 2 of the 3 symbol groups',
      pump: 'Pumping v,y increases at most 2 symbol counts. The third stays fixed → unequal.',
      conclusion: 'Pumping Lemma for CFLs violated for every valid split → aⁿbⁿcⁿ is not context-free ∎',
    }
  },
  'Palindromes': {
    title: 'Palindrome Language',
    formal: '{ w | w = wᴿ, w ∈ {a,b}* }',
    type: 'Context-Free (not Regular)',
    desc: 'Strings that read the same forwards and backwards. Requires comparing first↔last, second↔second-to-last, etc.',
    dfaVerdict: 'IMPOSSIBLE — No DFA can verify palindromes of unbounded length.',
    dfaReason: 'DFA must "remember" the entire first half to compare with the second half. With only finite states, strings longer than k symbols cannot be handled.',
    tmReason: 'TM marks left symbol, scans to right end, matches right symbol. If mismatch → reject. Repeat inward. Accept when all matched.',
    check: s => {
      if (s.length === 0) return { ok:true, reason:'✓ Empty string is a palindrome by convention. TM accepts.' }
      const rev = s.split('').reverse().join('')
      const ok = s === rev
      return { ok, reason: ok ? `✓ "${s}" reversed = "${rev}". Match! TM accepts.` : `✗ "${s}" reversed = "${rev}". Mismatch at some position. TM rejects.` }
    },
    examples:['aba','abba','abcba','aabbaa','abc','ab','a'],
    pumping: {
      p: 4,
      w: 'aabbaa',
      split: 'w = a·a·bbaa, with |xy|≤p=4, y must be in first half',
      pump: 'xy²z = aaa·bbaa — pumping first half only, second half unchanged → no longer palindrome',
      conclusion: 'For any pump length p, we find a palindrome that cannot be pumped → not regular ∎',
    }
  },
}

const HierarchyBar = () => {
  const levels = [
    { name:'Finite\nAutomata', abbr:'FA', color:'#1af0d4', w:'20%', lang:'Regular' },
    { name:'Pushdown\nAutomata', abbr:'PDA', color:'#9b7aff', w:'20%', lang:'Context-Free' },
    { name:'Linear\nBounded TM', abbr:'LBA', color:'#ff7b3a', w:'20%', lang:'Context-Sens.' },
    { name:'Turing\nMachine', abbr:'TM', color:'#c8f135', w:'40%', lang:'Recursively Enum.' },
  ]
  return (
    <div style={{ marginBottom:20 }}>
      <Label style={{ color: 'rgb(5 0 0)' }}>Chomsky Hierarchy — Increasing Computational Power →</Label>
      <div style={{ display:'flex', height:80, borderRadius:12, overflow:'hidden', border:'1px solid var(--line)' }}>
        {levels.map((l,i) => (
          <div key={l.abbr} style={{
            flex: l.name.includes('Turing') ? '0 0 40%' : '0 0 20%',
            background: `${l.color}12`,
            borderRight: i<levels.length-1 ? `1px solid ${l.color}30` : 'none',
            padding:'8px 12px', display:'flex', flexDirection:'column', justifyContent:'center',
          }}>
            <div style={{ fontFamily:'var(--display)', fontSize:11, fontWeight:700, color:'black', lineHeight:1.2 }}>{l.abbr}</div>
            <div style={{ fontFamily:'var(--mono)', fontSize:9, color:'var(--text)', marginTop:2 }}>{l.lang}</div>
          </div>
        ))}
      </div>
      <div style={{ display:'flex', marginTop:4 }}>
        {levels.map((l,i) => (
          <div key={l.abbr} style={{ flex: l.name.includes('Turing') ? '0 0 40%' : '0 0 20%', fontSize:10, fontFamily:'var(--mono)', color:'var(--text2)', paddingLeft:4 }}>
            ⊂ {levels[i+1]?.abbr || '∅'}&nbsp;
          </div>
        ))}
      </div>
    </div>
  )
}

export default function PowerPage() {
  const [demoKey, setDemoKey] = useState('aⁿbⁿ')
  const [input, setInput] = useState('aaabbb')
  const [dfaRes, setDfaRes] = useState(null)
  const [tmRes, setTmRes] = useState(null)
  const [showPumping, setShowPumping] = useState(false)

  const demo = DEMOS[demoKey]

  const runComparison = () => {
    setDfaRes({ ok:false, reason: demo.dfaReason })
    setTmRes(demo.check(input))
    setShowPumping(false)
  }

  const switchDemo = (key) => {
    setDemoKey(key)
    setDfaRes(null)
    setTmRes(null)
    setShowPumping(false)
    setInput(DEMOS[key].examples[2])
  }

  return (
    <main style={{ padding:'0 clamp(1.5rem,5vw,4rem)', maxWidth:1100, margin:'0 auto' }}>
      <PageHeader
        tag="Power Proof" tagColor="warm" unit="Units 1–5"
        title={<>Where Automata<br/>Fail</>}
        subtitle="Finite automata cannot count. They cannot compare. They cannot remember unbounded information. These interactive demonstrations show exactly where DFAs hit their limits — and where Turing Machines take over."
      />

      <HierarchyBar />

      {/* Demo selector */}
      <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap' }}>
        {Object.keys(DEMOS).map(key => (
          <motion.button key={key} whileTap={{scale:0.97}}
            onClick={() => switchDemo(key)}
            style={{
              padding:'10px 20px', borderRadius:10, cursor:'pointer',
              background: demoKey===key ? 'rgba(232,180,160,0.15)' : 'var(--bg2)',
              border: demoKey===key ? '1px solid rgba(232,180,160,0.3)' : '1px solid var(--line)',
              color: demoKey===key ? 'var(--warm)' : 'var(--text2)',
              fontFamily:'var(--display)', fontSize:13, fontWeight:600, transition:'all 0.15s',
            }}>{key}</motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={demoKey} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:0.25}}>
          {/* Info card */}
          <Panel style={{ marginBottom:16 }}>
            <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12, flexWrap:'wrap' }}>
              <div>
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                  <Tag color="warm">{demo.type}</Tag>
                  <span style={{ fontFamily:'var(--mono)', fontSize:13, color:'var(--primary)' }}>{demo.formal}</span>
                </div>
                <div style={{ fontFamily:'var(--display)', fontSize:20, fontWeight:700, marginBottom:8 }}>{demo.title}</div>
                <p style={{ fontSize:13, color:'#FFFFFF', lineHeight:1.75, maxWidth:600 }}>{demo.desc}</p>
              </div>
            </div>
            <div style={{ marginTop:14, padding:'10px 14px', background:'rgba(232,180,160,0.1)', borderRadius:8, border:'1px solid rgba(232,180,160,0.25)', fontFamily:'var(--mono)', fontSize:11, color:'var(--warm)' }}>
              ⚠ DFA Verdict: {demo.dfaVerdict}
            </div>
          </Panel>

          {/* Input + Run */}
          <Panel style={{ marginBottom:16 }}>
            <Label>Test Input String</Label>
            <div style={{ display:'flex', gap:10, alignItems:'center', marginBottom:12, flexWrap:'wrap' }}>
              <input value={input} onChange={e=>setInput(e.target.value)}
                style={{ padding:'10px 16px', fontSize:16, fontFamily:'var(--mono)', width:220, borderRadius:8, letterSpacing:'0.08em' }}
                placeholder="Enter string..."
              />
              <Btn onClick={runComparison} variant="warm">Run Comparison →</Btn>
            </div>
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              {demo.examples.map(ex => (
                <motion.button key={ex} whileTap={{scale:0.95}} onClick={()=>setInput(ex)}
                  style={{ background:'var(--bg3)', border:'1px solid var(--line)', color:'var(--text2)',
                    padding:'5px 12px', borderRadius:6, cursor:'pointer', fontSize:12, fontFamily:'var(--mono)' }}>
                  {ex}
                </motion.button>
              ))}
            </div>
          </Panel>

          {/* Results */}
          {(dfaRes || tmRes) && (
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
              <Panel accent="rgba(168,193,180,0.3)">
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                  <Tag color="soft">DFA / NFA</Tag>
                  <span style={{ fontFamily:'var(--display)', fontSize:14, fontWeight:600 }}>Finite Automaton</span>
                </div>
                <div style={{ padding:'20px', background:'rgba(244,200,179,0.1)', borderRadius:10, border:'1px solid rgba(244,200,179,0.25)', marginBottom:12 }}>
                  <div style={{ fontSize:32, marginBottom:8 }}>✗</div>
                  <div style={{ fontFamily:'var(--mono)', fontSize:11, color:'var(--gentle)', lineHeight:1.7 }}>
                    {dfaRes?.reason}
                  </div>
                </div>
                <div style={{ fontSize:11, color:'#FFFFFF', lineHeight:1.7, fontFamily:'var(--mono)' }}>
                  Memory: <span style={{ color:'var(--gentle)' }}>FINITE</span> — only the current state
                </div>
              </Panel>

              <Panel accent="rgba(124,152,133,0.3)">
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:14 }}>
                  <Tag color="primary">Turing Machine</Tag>
                  <span style={{ fontFamily:'var(--display)', fontSize:14, fontWeight:600 }}>Universal Computer</span>
                </div>
                <div style={{ padding:'20px', background: tmRes?.ok ? 'rgba(168,193,180,0.1)' : 'rgba(244,200,179,0.1)', borderRadius:10, border:`1px solid ${tmRes?.ok ? 'rgba(168,193,180,0.25)' : 'rgba(244,200,179,0.25)'}`, marginBottom:12 }}>
                  <div style={{ fontSize:32, marginBottom:8 }}>{tmRes?.ok ? '✓' : '✗'}</div>
                  <div style={{ fontFamily:'var(--mono)', fontSize:11, color: tmRes?.ok ? 'var(--soft)' : 'var(--gentle)', lineHeight:1.7 }}>
                    {tmRes?.reason}
                  </div>
                </div>
                <div style={{ fontSize:11, color:'#FFFFFF', lineHeight:1.7, fontFamily:'var(--mono)' }}>
                  Memory: <span style={{ color:'var(--primary)' }}>UNBOUNDED</span> — infinite tape
                </div>
                <div style={{ marginTop:10, fontSize:11, color:'#FFFFFF', lineHeight:1.7 }}>
                  Strategy: {demo.tmReason}
                </div>
              </Panel>
            </div>
          )}

          {/* Pumping Lemma */}
          <Panel>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom: showPumping ? 16 : 0 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <Tag color="accent">Pumping Lemma</Tag>
                <span style={{ fontFamily:'var(--display)', fontSize:15, fontWeight:600 }}>Formal Non-Regularity Proof</span>
              </div>
              <Btn onClick={()=>setShowPumping(s=>!s)} variant="ghost">
                {showPumping ? 'Hide ↑' : 'Show Proof ↓'}
              </Btn>
            </div>

            <AnimatePresence>
              {showPumping && (
                <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:'auto'}} exit={{opacity:0,height:0}} transition={{duration:0.3}}>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                    <div>
                      <Label>Pumping Lemma Statement</Label>
                      <div style={{ fontFamily:'var(--mono)', fontSize:11, lineHeight:2.2, padding:'14px', background:'var(--bg)', borderRadius:8, border:'1px solid var(--line)', color:'var(--text)' }}>
                        <div style={{ color:'var(--accent)', fontWeight:600, marginBottom:8 }}>∀ regular L, ∃ p (pumping length):</div>
                        <div>∀ w ∈ L with |w| ≥ p,</div>
                        <div>∃ decomposition w = xyz where:</div>
                        <div style={{ paddingLeft:16, color:'var(--soft)' }}>• |xy| ≤ p</div>
                        <div style={{ paddingLeft:16, color:'var(--soft)' }}>• |y| ≥ 1</div>
                        <div style={{ paddingLeft:16, color:'var(--soft)' }}>• ∀ i ≥ 0: xyⁱz ∈ L</div>
                        <div style={{ marginTop:12, color:'var(--text)' }}>
                          To prove NOT regular: show the above fails for ALL splits.
                        </div>
                      </div>
                    </div>
                    <div>
                      <Label>Proof for {demo.title}</Label>
                      <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                        {[
                          { label:'Assume', text:`Assume L = ${demo.formal} is regular with pump length p = ${demo.pumping.p}.` },
                          { label:'Choose w', text:`Choose w = ${demo.pumping.w} ∈ L. Note |w| ≥ p.` },
                          { label:'Split', text: demo.pumping.split },
                          { label:'Pump', text: demo.pumping.pump },
                          { label:'Contradiction', text: demo.pumping.conclusion },
                        ].map((item, i) => (
                          <div key={i} style={{ padding:'10px 12px', background:'var(--bg3)', borderRadius:8, borderLeft:`3px solid ${['var(--accent)','var(--soft)','var(--warm)','var(--gentle)','var(--primary)'][i]}` }}>
                            <div style={{ fontFamily:'var(--mono)', fontSize:9, color:'var(--text)', marginBottom:4, letterSpacing:'0.1em' }}>{item.label.toUpperCase()}</div>
                            <div style={{ fontSize:12, color:'var(--text)', lineHeight:1.6 }}>{item.text}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Panel>
        </motion.div>
      </AnimatePresence>
      <div style={{height:'3rem'}}/>
    </main>
  )
}
