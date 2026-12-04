"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const THRESHOLD = 110;
const wait = ms => new Promise(r => setTimeout(r, ms));

function Card({ p, drag, fly, handlers }) {
  const x = fly ? fly * 700 : drag.x;
  const style = { transform: `translate(${x}px,${fly ? -40 : drag.y * 0.3}px) rotate(${x / 18}deg)`,
    transition: drag.on ? "none" : "transform .28s ease-out", backgroundImage: `url(${p.photo})` };
  const like = Math.min(Math.max(x / THRESHOLD, 0), 1), nope = Math.min(Math.max(-x / THRESHOLD, 0), 1);
  return (
    <div className="card" style={style} {...handlers}>
      <div className="stamp like" style={{ opacity: like }}>LIKE</div>
      <div className="stamp nope" style={{ opacity: nope }}>PASS</div>
      <div className="info"><h2>{p.name}, {p.age}</h2><p>{p.place} — {p.bio}</p>
        <div className="tags">{p.interests.map(i => <span key={i}>{i}</span>)}</div></div>
    </div>);
}

function Discover() {
  const [feed, setFeed] = useState(null);
  const [view, setView] = useState("swipe");
  const [matches, setMatches] = useState([]);
  const [match, setMatch] = useState(null);
  const [drag, setDrag] = useState({ x: 0, y: 0, on: false });
  const [fly, setFly] = useState(0);
  const busy = useRef(false), start = useRef(null);

  const load = useCallback(async () => {
    setFeed((await (await fetch("/feed")).json()).profiles);
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (view === "matches") fetch("/matches").then(r => r.json()).then(d => setMatches(d.matches)); }, [view]);

  const decide = useCallback(async dir => {
    if (busy.current || !feed?.length) return;
    busy.current = true;
    const p = feed[0];
    setFly(dir);
    const [res] = await Promise.all([
      fetch("/swipe", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileId: p.id, action: dir > 0 ? "like" : "pass" }) }).then(r => r.json()),
      wait(280)]);
    setFeed(f => f.filter(x => x.id !== p.id));
    setFly(0); setDrag({ x: 0, y: 0, on: false });
    if (res.match) setMatch(res.profile);
    busy.current = false;
  }, [feed]);

  useEffect(() => {
    const k = e => { if (e.key === "ArrowRight") decide(1); if (e.key === "ArrowLeft") decide(-1); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [decide]);

  const handlers = {
    onPointerDown: e => { if (busy.current) return; e.currentTarget.setPointerCapture(e.pointerId); start.current = { x: e.clientX, y: e.clientY }; setDrag({ x: 0, y: 0, on: true }); },
    onPointerMove: e => { if (start.current) setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y, on: true }); },
    onPointerUp: () => { if (!start.current) return; start.current = null;
      if (Math.abs(drag.x) > THRESHOLD) decide(drag.x > 0 ? 1 : -1); else setDrag({ x: 0, y: 0, on: false }); },
    onPointerCancel: () => { start.current = null; setDrag({ x: 0, y: 0, on: false }); },
  };

  return (
    <div className="screen">
      <div className="top"><h1>{view === "swipe" ? "Discover" : "Matches"}</h1>
        <button className="link" onClick={() => setView(view === "swipe" ? "matches" : "swipe")}>{view === "swipe" ? "Matches" : "Back to swiping"}</button></div>

      {view === "matches" ? (matches.length === 0
        ? <div className="empty"><h2>No matches yet</h2><p>A match appears only when you both like each other.</p></div>
        : <div className="grid">{matches.map(m => <div key={m.id} className="m" style={{ backgroundImage: `url(${m.photo})` }}><div>{m.name}, {m.age}</div></div>)}</div>)
      : feed === null ? <div className="center">Loading…</div>
      : feed.length === 0 ? (
        <div className="empty"><h2>You’ve seen everyone for now</h2><p>New people will show up here. Check your matches while you wait.</p>
          <button className="btn" onClick={() => setView("matches")}>View matches</button>
          <button className="link" onClick={async () => { await fetch("/api/reset", { method: "POST" }); load(); }}>Reset demo</button></div>
      ) : (<>
        <div className="stack">
          {feed[1] && <div className="card back" style={{ backgroundImage: `url(${feed[1].photo})` }} />}
          <Card key={feed[0].id} p={feed[0]} drag={drag} fly={fly} handlers={handlers} />
        </div>
        <div className="actions">
          <button className="round pass" aria-label="Pass" onClick={() => decide(-1)}>✕</button>
          <button className="round like" aria-label="Like" onClick={() => decide(1)}>♥</button>
        </div></>)}

      {match && <div className="overlay" role="dialog" aria-label="It's a match">
        <h1>It’s a match!</h1><div className="av" style={{ backgroundImage: `url(${match.photo})` }} />
        <p>You and {match.name} liked each other.</p>
        <button className="btn" onClick={() => setMatch(null)}>Keep swiping</button>
        <button className="link" style={{ color: "#fff" }} onClick={() => { setMatch(null); setView("matches"); }}>See matches</button></div>}
    </div>);
}

export default function App() {
  const [tab, setTab] = useState("discover");
  return (<div className="app">
    {tab === "home" ? <div className="screen" /> : <Discover />}
    <nav className="tabs"><button className={tab === "home" ? "on" : ""} onClick={() => setTab("home")}>Home</button>
      <button className={tab === "discover" ? "on" : ""} onClick={() => setTab("discover")}>Discover</button></nav>
  </div>);
}
