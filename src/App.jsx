import React from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Nav from './components/Nav'
import ErrorBoundary from './components/ErrorBoundary'
import Home from './pages/Home'
import NFADFAPage from './pages/NFADFAPage'
import RegexPage from './pages/RegexPage'
import TuringPage from './pages/TuringPage'
import PowerPage from './pages/PowerPage'

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, y: -12, transition: { duration: 0.2 } },
}

export default function App() {
  const location = useLocation()
  return (
    <div style={{ minHeight: '100vh' }}>
      <Nav />
      <AnimatePresence mode="wait">
        <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit">
          <ErrorBoundary>
            <Routes location={location}>
              <Route path="/"       element={<Home />} />
              <Route path="/nfa"    element={<NFADFAPage />} />
              <Route path="/regex"  element={<RegexPage />} />
              <Route path="/tm"     element={<TuringPage />} />
              <Route path="/power"  element={<PowerPage />} />
            </Routes>
          </ErrorBoundary>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
