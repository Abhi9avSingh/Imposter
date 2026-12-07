import { useState, useEffect, ReactNode } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { Btn, Modal, ease } from "./ui";
import { DB, ICON } from "./words";

type Screen = "home" | "setup" | "genre" | "cards" | "talk" | "vote" | "result";
type Game = { word: string; h1: string; h2: string; who: number[] };
const rnd = (n: number) => Math.floor(Math.random() * n);

export default function App() {
  const [screen, go] = useState<Screen>("home");
  const [names, setNames] = useState(["", "", "", ""]);
  const [imps, setImps] = useState(1);
  const [genre, setGenre] = useState("Food");
  const [secs, setSecs] = useState(120);
  const [game, setGame] = useState<Game | null>(null);
  const [modal, setModal] = useState<"how" | "set" | "quit" | null>(null);
  const [ask, setAsk] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [seen, setSeen] = useState<number[]>([]);
  const [left, setLeft] = useState(0);
  const [run, setRun] = useState(true);
  const [voter, setVoter] = useState(0);
  const [ready, setReady] = useState(false);
  const [sel, setSel] = useState<number[]>([]);
  const [votes, setVotes] = useState<number[]>([]);
  const [confirm, setConfirm] = useState(false);
  const [step, setStep] = useState(0);
  const n = names.length;
  const name = (i: number) => names[i].trim() || `Player ${i + 1}`;

  useEffect(() => { scrollTo(0, 0); }, [screen]);
  useEffect(() => {
    if (screen !== "talk" || !run || left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [screen, run, left]);
  useEffect(() => {
    if (screen !== "result") return;
    setStep(0);
    const t = [1, 2, 3].map(i => setTimeout(() => setStep(i), i * 1300));
    return () => t.forEach(clearTimeout);
  }, [screen]);

  const start = () => {
    const [word, h1, h2] = DB[genre][rnd(DB[genre].length)].split("|");
    const who = new Set<number>();
    while (who.size < imps) who.add(rnd(n));
    setGame({ word, h1, h2, who: [...who] });
    setSeen([]); setOpen(null); setAsk(null); go("cards");
  };
  const count = (d: number) => {
    const c = Math.min(12, Math.max(3, n + d));
    setNames(Array.from({ length: c }, (_, i) => names[i] || ""));
    setImps(Math.min(imps, Math.floor((c - 1) / 2)));
  };
  const submit = () => {
    const v = [...votes];
    sel.forEach(i => v[i]++);
    setVotes(v); setConfirm(false); setSel([]); setReady(false);
    if (voter + 1 < n) setVoter(voter + 1); else go("result");
  };
  const stepper = (label: string, val: number, change: (d: number) => void, lo: number, hi: number) => (
    <div className="row between"><span>{label}</span><div className="row">
      <Btn aria-label={`Fewer ${label}`} disabled={val <= lo} onClick={() => change(-1)}>−</Btn>
      <b className="big" style={{ minWidth: 50 }}>{val}</b>
      <Btn aria-label={`More ${label}`} disabled={val >= hi} onClick={() => change(1)}>+</Btn>
    </div></div>
  );

  let view: ReactNode = null;
  if (screen === "home") view = <>
    <div className="row between" style={{ width: "100%" }}><span className="gem" /><Btn aria-label="Settings" onClick={() => setModal("set")}>⚙</Btn></div>
    <motion.h1 initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease }} style={{ marginTop: "10vh" }}>Imposter<br />Finder</motion.h1>
    <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.5, duration: 0.8, ease }} style={{ height: 3, width: 140, background: "var(--r)", boxShadow: "0 0 18px var(--r)" }} />
    <p>ONE WORD. ONE <em>IMPOSTER</em>. TRUST NO ONE.</p>
    <Btn className="white" style={{ width: "min(100%,300px)", minHeight: 60 }} onClick={() => go("setup")}>START GAME</Btn>
    <Btn className="link" onClick={() => setModal("how")}>How to play</Btn>
  </>;
  if (screen === "setup") view = <>
    <h2>Build your crew</h2>
    <div className="glass">{stepper("Players", n, count, 3, 12)}{stepper("Imposters", imps, d => setImps(imps + d), 1, Math.floor((n - 1) / 2))}</div>
    <div className="grid">{names.map((v, i) => <input key={i} aria-label={`Name of player ${i + 1}`} placeholder={`Player ${i + 1}`} maxLength={16} value={v} onChange={e => setNames(names.map((x, j) => j === i ? e.target.value : x))} />)}</div>
    <div className="row"><Btn onClick={() => go("home")}>Back</Btn><Btn className="white" onClick={() => go("genre")}>Choose genre</Btn></div>
  </>;
  if (screen === "genre") view = <>
    <h2>Pick a genre</h2>
    <div className="grid">{Object.keys(DB).map(g => <Btn key={g} className={`pick ${g === genre ? "on" : ""}`} aria-pressed={g === genre} onClick={() => setGenre(g)}><div style={{ fontSize: 30 }}>{ICON[g]}</div>{g}</Btn>)}</div>
    <div className="row"><Btn onClick={() => go("setup")}>Back</Btn><Btn className="red" onClick={start}>Deal cards</Btn></div>
  </>;
  if (screen === "cards" && game) {
    const imp = open !== null && game.who.includes(open);
    view = <>
      <h2>Take your card</h2><p className="muted">{seen.length} of {n} players have looked.</p>
      <div className="grid">{names.map((_, i) => <motion.button type="button" key={i} className="card" disabled={seen.includes(i)} initial={{ opacity: 0, y: 28 }} animate={{ opacity: seen.includes(i) ? 0.35 : 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.5, ease }} whileHover={{ y: -8, rotateX: 6, rotateY: -6, transition: { duration: 0.3 } }} onClick={() => setAsk(i)}><span className="gem" /><b>{i + 1}</b><span>{name(i)}</span><small>{seen.includes(i) ? "Seen" : "Tap to reveal"}</small></motion.button>)}</div>
      {seen.length === n && <Btn className="red" onClick={() => { setLeft(secs); setRun(true); go("talk"); }}>Start discussion</Btn>}
      {ask !== null && <Modal close={() => setAsk(null)}><h2>Pass to {name(ask)}</h2><p>Make sure nobody else can see the screen.</p><Btn className="white" autoFocus onClick={() => { setOpen(ask); setAsk(null); }}>I am {name(ask)}</Btn><Btn className="link" onClick={() => setAsk(null)}>Cancel</Btn></Modal>}
      {open !== null && <Modal>
        <div style={{ perspective: 1100, width: "100%" }}>
          <motion.div key={open} className="flip" style={{ margin: "auto" }} initial={{ rotateY: 0 }} animate={{ rotateY: 180 }} transition={{ duration: 0.9, delay: 0.2, ease }}>
            <div className="face glass" aria-hidden="true"><span className="gem" /><b className="big">{open + 1}</b></div>
            <div className={`face back glass ${imp ? "imp" : "safe"}`}>{imp
              ? <><h2>You are the <em>imposter</em></h2><p>GENRE: {genre.toUpperCase()}</p><p>HINT 01: {game.h1}</p><p>HINT 02: {game.h2}</p></>
              : <><h2>You are safe</h2><p className="muted">YOUR SECRET WORD</p><div className="big">{game.word}</div></>}</div>
          </motion.div>
        </div>
        <Btn className="white" onClick={() => { setSeen([...seen, open]); setOpen(null); }}>Hide and pass</Btn>
      </Modal>}
    </>;
  }
  if (screen === "talk") view = <>
    <h2>Discussion time</h2>
    <svg viewBox="0 0 120 120" width="260" role="timer" aria-label={`${left} seconds left`}>
      <circle cx="60" cy="60" r="52" fill="#151515" stroke="#ffffff30" strokeWidth="6" />
      <circle cx="60" cy="60" r="52" fill="none" stroke={left <= 10 ? "#e50914" : "#fff"} strokeWidth="6" pathLength={100} strokeDasharray="100" strokeDashoffset={100 - 100 * left / secs} transform="rotate(-90 60 60)" style={{ transition: "stroke-dashoffset 1s linear" }} />
      <text x="60" y="68" textAnchor="middle" fill="#fff" fontSize="24">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</text>
    </svg>
    <div className="glass"><p>{n} players, {imps} {imps > 1 ? "imposters" : "imposter"}.</p><p className="muted">Take turns giving one clue. Prove you know the word without giving it away.</p></div>
    <div className="row"><Btn disabled={!left} onClick={() => setRun(!run)}>{run ? "Pause" : "Resume"}</Btn><Btn className="red" onClick={() => { setVoter(0); setVotes(Array(n).fill(0)); setSel([]); setReady(false); go("vote"); }}>Vote now</Btn></div>
  </>;
  if (screen === "vote") view = <>
    <h2>Who is the <em>imposter</em>?</h2><p>{name(voter)}, pick {imps} {imps > 1 ? "suspects" : "suspect"}.</p>
    {!ready ? <div className="glass"><p>Pass the device to {name(voter)}.</p><br /><Btn className="white" onClick={() => setReady(true)}>I'm ready</Btn></div> : <>
      <div className="grid">{names.map((_, i) => i !== voter && <Btn key={i} className={`pick ${sel.includes(i) ? "on" : ""}`} aria-pressed={sel.includes(i)} onClick={() => setSel(sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i].slice(-imps))}>{name(i)}</Btn>)}</div>
      <Btn className="red" disabled={sel.length !== imps} onClick={() => setConfirm(true)}>Cast vote</Btn>
    </>}
    {confirm && <Modal close={() => setConfirm(false)}><h2>Lock your vote?</h2><p>{sel.map(name).join(", ")}</p><Btn className="red" autoFocus onClick={submit}>Confirm vote</Btn><Btn onClick={() => setConfirm(false)}>Change</Btn></Modal>}
  </>;
  if (screen === "result" && game) {
    // Crew wins only if the top voted are all imposters, with no tie at the cut-off
    const order = names.map((_, i) => i).sort((a, b) => votes[b] - votes[a]);
    const crew = order.slice(0, imps).every(i => game.who.includes(i)) && votes[order[imps - 1]] > votes[order[imps]];
    view = <>
      <h2>Who was the <em>imposter</em>?</h2>
      {step >= 1 && <motion.div className="glass imp" initial={{ rotateY: 90 }} animate={{ rotateY: 0 }} transition={{ duration: 0.9, ease }}><div className="big">{game.who.map(name).join(" & ")}</div></motion.div>}
      {step >= 2 && <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}><p className="muted">The secret word was</p><div className="big">{game.word}</div></motion.div>}
      {step >= 3 && <>
        <motion.div className={`glass ${crew ? "safe" : "imp"}`} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, ease }}><h2>{crew ? "Crew wins" : "Imposters win"}</h2>{order.map(i => <div key={i} className="row between"><span>{name(i)}</span><span>Votes: {votes[i]}</span></div>)}</motion.div>
        <div className="row"><Btn className="red" onClick={start}>Play again</Btn><Btn onClick={() => go("home")}>Home</Btn></div>
        {crew && Array.from({ length: 24 }, (_, i) => <motion.i key={i} className="shard" style={{ left: `${i * 4.1}%`, background: i % 2 ? "#fff" : "#e50914" }} initial={{ y: 0, opacity: 1 }} animate={{ y: "100vh", rotate: 360, opacity: 0 }} transition={{ duration: 2.8, delay: (i % 6) * 0.15 }} />)}
      </>}
    </>;
  }

  return <MotionConfig reducedMotion="user"><main>
    <AnimatePresence mode="wait"><motion.section key={screen} className="screen" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.38, ease }}>{view}</motion.section></AnimatePresence>
    {["cards", "talk", "vote"].includes(screen) && <div className="row"><Btn className="link" onClick={() => setModal("quit")}>Quit round</Btn></div>}
    {modal && <Modal close={() => setModal(null)}>
      {modal === "how" && <><h2>How to play</h2><p>Everyone but the imposter gets the same secret word. Imposters get only the genre and two hints.</p><p>Give clues, discuss, then vote in secret. The crew wins only if the most-voted players are exactly the imposters. A tie lets the imposters escape.</p></>}
      {modal === "set" && <><h2>Settings</h2><p>Discussion time</p><div className="row">{[60, 120, 180, 300].map(s => <Btn key={s} className={s === secs ? "red" : ""} aria-pressed={s === secs} onClick={() => setSecs(s)}>{s / 60} min</Btn>)}</div></>}
      {modal === "quit" && <><h2>Quit this round?</h2><Btn className="red" onClick={() => { setModal(null); go("home"); }}>Quit</Btn></>}
      <Btn onClick={() => setModal(null)}>Close</Btn>
    </Modal>}
  </main></MotionConfig>;
}
