# AutomataLab — Theory of Computation Simulator

An interactive web application covering the **Chomsky Computation Hierarchy** — from Nondeterministic Finite Automata all the way to Turing Machines.

## Modules

| Module | Topic | Units Covered |
|--------|-------|---------------|
| NFA → DFA | Subset Construction + Minimization | Unit 1 & 2 |
| Regex → NFA | Thompson's Construction | Unit 2 |
| Turing Machine | Tape Simulator + Execution History | Unit 5 |
| Power Proof | Chomsky Hierarchy + Pumping Lemma | Units 1–5 |

## Tech Stack

- **React 18** + **Vite** — fast dev + build
- **Framer Motion** — page transitions, tape animations
- **React Router v6** — client-side routing (HashRouter for Vercel)
- **Lucide React** — icons

## Local Development

```bash
npm install
npm run dev
```


## Features

- **NFA → DFA**: Step-by-step subset construction with animated table, SVG automaton diagram, ε-closure computation, string testing with full trace
- **Regex → NFA**: Thompson's construction steps, visual NFA diagrams for base/union/star cases, live regex matching
- **Turing Machine**: Animated infinite tape, step/run/pause controls, customizable speed, 4 preloaded programs, instantaneous description display, full execution history
- **Power Proof**: Side-by-side DFA vs TM comparison for aⁿbⁿ, aⁿbⁿcⁿ, and palindromes; interactive Pumping Lemma proof; Chomsky hierarchy visualization
