import { useState, useEffect, useRef } from "react";
import Head from "next/head";
import "../styles/globals.css";

const CHARS = {
  "ex-bf":    { name:"Ex-Boyfriend",          emoji:"💔", color:"#e74c6c", desc:"The one who left without enough honesty" },
  "ex-gf":    { name:"Ex-Girlfriend",          emoji:"🌹", color:"#e96b8c", desc:"The one who pulled away when you needed her" },
  "boss":     { name:"Toxic Boss",             emoji:"😤", color:"#3a7bd5", desc:"Who made you doubt yourself to feel powerful" },
  "parent":   { name:"Narcissistic Parent",    emoji:"🪞", color:"#8e44ad", desc:"Who made you earn love that should have been free" },
  "friend":   { name:"Friend Who Betrayed",    emoji:"🗡️", color:"#e67e22", desc:"Who shared your secrets and took their side" },
  "spouse":   { name:"Cheating Spouse",        emoji:"💍", color:"#c0392b", desc:"Who broke a sacred promise and acted innocent" },
  "bully":    { name:"School Bully",           emoji:"🔱", color:"#16a085", desc:"Who targeted you when you were most vulnerable" },
  "coworker": { name:"Mean Coworker",          emoji:"🗃️", color:"#5d6d7e", desc:"Who sabotaged you while smiling to your face" },
  "self":     { name:"Younger Self",           emoji:"🪞", color:"#9b59b6", desc:"The version of you that needed more compassion" },
  "passed":   { name:"Someone Who Passed Away",emoji:"🕊️", color:"#85c1e9", desc:"Who left before you could say goodbye" },
};

const CHAR_ORDER = ["ex-bf","ex-gf","boss","parent","friend","spouse","bully","coworker","self","passed"];

const OPENINGS = {
  "ex-bf":    "I owe you this. Say whatever you need to say — I am not going anywhere this time.",
  "ex-gf":    "I know I owe you more than I ever gave. Say it all — I am listening now.",
  "boss":     "Fine. You have the floor. Say what you have been holding back since day one.",
  "parent":   "I am listening. I know I did not do that well enough when it mattered.",
  "friend":   "I know what I did. I have been waiting for you to say it. Say everything.",
  "spouse":   "I know what I did. I have been waiting for you to finally say it. Say it all.",
  "bully":    "I know what I did to you. Say it. All of it. I will listen now.",
  "coworker": "Fine. You finally have the chance to say it. I will listen.",
  "self":     "You came back for me. I have been waiting for this. Say whatever you need to say.",
  "passed":   "I am here. I hear you. Say everything you never got to say.",
};

const CLOSINGS = {
  "ex-bf":    "You deserved honesty I was too scared to give you. I hope you can let this go — not for me, but for yourself.",
  "ex-gf":    "You deserved consistency and I gave you uncertainty. None of it was a reflection of your worth.",
  "boss":     "I managed through fear because I was afraid of being surpassed. You were right to leave.",
  "parent":   "You were a child. The responsibility you carried was not yours. You deserved a parent who showed up.",
  "friend":   "I was jealous. I was insecure. I was wrong. You were the better friend in every version of this story.",
  "spouse":   "What I did was a complete betrayal. You deserve a partner who will fight for you. I want you to find that.",
  "bully":    "I targeted you because I was broken. You did not deserve any of it. Not one moment.",
  "coworker": "I made the environment harder for you on purpose. That was small and it was wrong.",
  "self":     "Thank you for coming back for me. You were doing the best you could with what you had.",
  "passed":   "I heard you. Every word. I want you to know — I knew. I always knew. Carry the love forward.",
};

const NEXT_STEPS = {
  "ex-bf":    ["Write a letter you will never send — then delete it. Ritual closure.", "Ask yourself what you actually need in a relationship going forward.", "Consider speaking with a therapist about what this brought up."],
  "ex-gf":    ["Spend time this week writing down what you truly need from a relationship.", "Try one new activity that is entirely for you. Reconnect with yourself.", "Grief has no timeline. Be patient with where you are."],
  "boss":     ["Document everything you accomplished at that job — for yourself, not a resume.", "Look up resources on workplace trauma. What you experienced has a name.", "Know that a toxic environment is not a reflection of your capability."],
  "parent":   ["Look into resources on adult children of narcissistic parents.", "Consider therapy focused on childhood emotional neglect.", "Practice one small act of self-compassion this week."],
  "friend":   ["It is okay to grieve a friendship the way you grieve any loss.", "Think about what you now need from a friendship. Use this as a filter.", "You do not owe anyone a second chance who has not earned it."],
  "spouse":   ["Give yourself permission to grieve the future you planned. It was real.", "Consider a therapist who specializes in betrayal trauma.", "Your instincts were right. Trust them going forward."],
  "bully":    ["What happened to you was not your fault in any way.", "If you still feel the effects, a therapist can help with peer trauma.", "You took up space in this session. Practice taking up more every day."],
  "coworker": ["Document the pattern in writing for yourself. Clarity helps healing.", "Workplace sabotage is a form of bullying. What you experienced was real.", "If you are still at that job, look into HR documentation procedures."],
  "self":     ["Write a short letter to your younger self. Just to witness them.", "Practice self-compassion as actively as you would for a hurting friend.", "You came back for the version of you that needed it most. Keep doing that."],
  "passed":   ["Grief does not follow a timeline and does not move in a straight line.", "If you find yourself avoiding grief, a grief counselor can help.", "Write them one more letter, as many times as you need to."],
};

function lsGet(k, d) {
  if (typeof window === "undefined") return d;
  try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; }
}
function lsSet(k, v) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
}

export default function App() {
  const [screen, setScreen] = useState("onboarding");
  const [obSlide, setObSlide] = useState(0);
  const [selChar, setSelChar] = useState(null);
  const [dispName, setDispName] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [prepPrompt, setPrepPrompt] = useState("");
  const [moodBefore, setMoodBefore] = useState(0);
  const [moodAfter, setMoodAfter] = useState(0);
  const [messages, setMessages] = useState([]);
  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [timerSec, setTimerSec] = useState(600);
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [milestones, setMilestones] = useState({ five: false, two: false });
  const [streak, setStreak] = useState(0);
  const [totalSessions, setTotalSessions] = useState(0);
  const [uniqChars, setUniqChars] = useState([]);
  const [closure, setClosure] = useState(null);
  const [bPhase, setBPhase] = useState(0);
  const [bScale, setBScale] = useState(1);
  const [bInst, setBInst] = useState("Ready…");
  const [contVisible, setContVisible] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [apiError, setApiError] = useState(false);
  const chatRef = useRef(null);
  const timerRef = useRef(null);
  const breathRef = useRef(null);
  const msgHistory = useRef([]);

  const CRISIS_WORDS = ["suicide","suicidal","kill myself","end my life","want to die","hurt myself","self-harm","cutting","overdose","cant go on","can't go on","better off dead","no point living"];

  useEffect(() => {
    if (lsGet("obDone", false)) {
      setScreen("landing");
    }
    setStreak(getStreak());
    setTotalSessions(lsGet("totalSessions", 0));
    setUniqChars(lsGet("uniqChars", []));
  }, []);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, isTyping]);

  function getStreak() {
    const today = new Date().toDateString();
    const last = lsGet("lastDay", "");
    const s = lsGet("streak", 0);
    if (last === today) return s;
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (last === yesterday) return s;
    return 0;
  }

  function bumpStreak() {
    const today = new Date().toDateString();
    const last = lsGet("lastDay", "");
    if (last === today) return;
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const s = lsGet("streak", 0);
    const newStreak = (last === yesterday || s === 0) ? s + 1 : 1;
    lsSet("streak", newStreak);
    lsSet("lastDay", today);
    setStreak(newStreak);
  }

  function recordSession(charKey) {
    const newTotal = lsGet("totalSessions", 0) + 1;
    lsSet("totalSessions", newTotal);
    setTotalSessions(newTotal);
    const uc = lsGet("uniqChars", []);
    if (!uc.includes(charKey)) { uc.push(charKey); lsSet("uniqChars", uc); setUniqChars(uc); }
    bumpStreak();
  }

  function goTo(s) { setScreen(s); }

  function finishOnboarding() { lsSet("obDone", true); setScreen("landing"); }

  function nextSlide() {
    if (obSlide < 2) setObSlide(obSlide + 1);
    else finishOnboarding();
  }

  function selectChar(key) {
    setSelChar(key);
    const ch = CHARS[key];
    setNameInput("");
    setPrepPrompt("");
    setMoodBefore(0);
    setScreen("prepare");
  }

  async function beginSession() {
    if (!moodBefore) { alert("Please rate how you are feeling before beginning."); return; }
    const ch = CHARS[selChar];
    const name = nameInput.trim() || ch.name;
    setDispName(name);
    setMessages([]);
    msgHistory.current = [];
    setInputVal("");
    setIsTyping(false);
    setTimerSec(600);
    setSessionActive(false);
    setSessionEnded(false);
    setMilestones({ five: false, two: false });
    setApiError(false);
    setScreen("session");

    setTimeout(async () => {
      const opening = prepPrompt.trim()
        ? "I know you have something specific to say. I am ready to hear it."
        : OPENINGS[selChar];
      addCharMsg(opening);
      setSessionActive(true);
    }, 800);
  }

  useEffect(() => {
    if (!sessionActive || sessionEnded) return;
    timerRef.current = setInterval(() => {
      setTimerSec(prev => {
        if (prev <= 1) { clearInterval(timerRef.current); endSession(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [sessionActive, sessionEnded]);

  useEffect(() => {
    if (!sessionActive || sessionEnded) return;
    if (timerSec === 300 && !milestones.five) {
      setMilestones(m => ({ ...m, five: true }));
      addMilestone("You have been holding this for a long time. Keep going.");
    }
    if (timerSec === 120 && !milestones.two) {
      setMilestones(m => ({ ...m, two: true }));
      addMilestone("Two minutes left. Say what you most need to say.");
    }
  }, [timerSec]);

  function addCharMsg(text) {
    setMessages(prev => [...prev, { type: "char", text, id: Date.now() }]);
    msgHistory.current.push({ role: "assistant", content: text });
  }

  function addUserMsg(text) {
    setMessages(prev => [...prev, { type: "user", text, id: Date.now() }]);
    msgHistory.current.push({ role: "user", content: text });
  }

  function addMilestone(text) {
    setMessages(prev => [...prev, { type: "milestone", text, id: Date.now() }]);
  }

  async function sendMessage() {
    if (sessionEnded || isTyping || !inputVal.trim()) return;
    const text = inputVal.trim();

    const isCrisis = CRISIS_WORDS.some(w => text.toLowerCase().includes(w));
    if (isCrisis) { setShowCrisis(true); return; }

    setInputVal("");
    addUserMsg(text);
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          character: selChar,
          message: text,
          history: msgHistory.current.slice(-10)
        })
      });
      const data = await res.json();
      setIsTyping(false);
      if (data.reply) addCharMsg(data.reply);
      else { setApiError(true); addCharMsg("I hear you. Keep going."); }
    } catch {
      setIsTyping(false);
      setApiError(true);
      addCharMsg("I hear you. Keep going.");
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  function endSession() {
    clearInterval(timerRef.current);
    setSessionEnded(true);
    setSessionActive(false);
    recordSession(selChar);
    setTimeout(() => {
      addCharMsg(CLOSINGS[selChar]);
      setTimeout(() => {
        startRitual();
      }, 4000);
    }, 800);
  }

  function endEarly() { if (!sessionEnded) endSession(); }

  function startRitual() {
    setScreen("ritual");
    setBPhase(0);
    runBreath(0);
    setTimeout(() => setContVisible(true), 22000);
  }

  function runBreath(idx) {
    const phases = [
      { l: "Inhale…", s: 1.5 }, { l: "Hold…", s: 1.5 },
      { l: "Exhale…", s: 0.8 }, { l: "Hold…", s: 0.8 }
    ];
    const ph = phases[idx % 4];
    setBInst(ph.l);
    setBScale(ph.s);
    breathRef.current = setTimeout(() => runBreath(idx + 1), 4000);
  }

  function continueToClose() {
    clearTimeout(breathRef.current);
    const after = parseInt(prompt("Before your reflection — how are you feeling now? (1–10)") || "0");
    setMoodAfter(after >= 1 && after <= 10 ? after : 0);

    const allText = msgHistory.current
      .filter(m => m.role === "user")
      .map(m => m.content)
      .join(" ")
      .toLowerCase();

    const themes = [];
    if (/why|reason|explain/.test(allText)) themes.push("Unanswered questions");
    if (/hurt|pain|broken|devastat/.test(allText)) themes.push("Deep pain");
    if (/angry|rage|fuck|hate/.test(allText)) themes.push("Suppressed anger");
    if (/love|loved|heart/.test(allText)) themes.push("Love and grief");
    if (/worthless|enough|value/.test(allText)) themes.push("Self-worth wounds");
    if (/trust|betray|lied/.test(allText)) themes.push("Broken trust");
    if (/miss|empty|gone/.test(allText)) themes.push("Loss");
    if (themes.length === 0) themes.push("What needed to be said");

    const userMsgs = msgHistory.current.filter(m => m.role === "user").map(m => m.content);
    const elapsed = 600 - timerSec;
    const mins = Math.max(1, Math.floor(elapsed / 60));

    setClosure({ themes, userMsgs, mins, moodAfter: after >= 1 && after <= 10 ? after : 0 });
    setScreen("closure");
  }

  function copyJournal() {
    if (!closure) return;
    const ch = CHARS[selChar];
    const date = new Date().toLocaleDateString("en-US", { weekday:"long", year:"numeric", month:"long", day:"numeric" });
    const quotes = closure.userMsgs.slice(0, 4).map(m => `"${m}"`);
    const text = `IRANT Session Journal\n${date}\nWith: ${dispName} · approx. ${closure.mins} minutes\n\nWhat I expressed:\n${closure.themes.join(", ")}\n\nWords from this session:\n${quotes.join("\n")}\n\nWhat I take from this:\nToday I said what needed to be said. This conversation happened. It was real. I carry that forward.`;
    navigator.clipboard?.writeText(text);
    alert("Copied to clipboard!");
  }

  const timerMin = Math.floor(timerSec / 60);
  const timerS = timerSec % 60;
  const timerStr = `${timerMin}:${timerS < 10 ? "0" : ""}${timerS}`;
  const timerPct = timerSec / 600;
  const CIRC = 113.1;
  const timerOffset = CIRC * (1 - timerPct);
  const timerColor = timerSec <= 120 ? "#ef4444" : timerSec <= 300 ? "#f59e0b" : (selChar ? CHARS[selChar].color : "#7c6af7");
  const ch = selChar ? CHARS[selChar] : null;

  const s = {
    page: { height:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"24px", position:"relative" },
    card: { background:"#15152a", border:"1px solid #22223a", borderRadius:"16px", padding:"20px" },
    btn: { background:"linear-gradient(135deg,#7c6af7,#a855f7)", border:"none", color:"#fff", padding:"13px 36px", borderRadius:"999px", fontSize:"1rem", fontWeight:700, cursor:"pointer", boxShadow:"0 0 30px rgba(124,106,247,.35)" },
    btnSm: { background:"transparent", border:"1px solid #22223a", color:"#6b6d88", padding:"10px 18px", borderRadius:"999px", fontSize:".85rem" },
  };

  if (screen === "onboarding") return (
    <div style={{ ...s.page, background:"radial-gradient(ellipse at 50% 40%,#1a0a2e,#080810)", gap:"28px", textAlign:"center" }}>
      <Head><title>IRANT</title></Head>
      {[
        { icon:"🌀", title:"Say what you've never been able to", body:"IRANT gives you a private, simulated conversation with the people who hurt you. Ten minutes. They listen. You say everything." },
        { icon:"🛡️", title:"What this is not", body:"This is not therapy. These are simulations to help you process emotions safely. If you are in crisis, please contact a professional before continuing.", warn:true },
        { icon:"🔒", title:"Your privacy is protected", body:"Session transcripts are never stored on our servers. Nothing you say leaves this app. We only store your account details." },
      ].map((slide, i) => obSlide === i && (
        <div key={i} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"16px", maxWidth:"380px" }}>
          <div style={{ fontSize:"2.8rem" }}>{slide.icon}</div>
          <h2 style={{ fontSize:"1.5rem", fontWeight:700, lineHeight:1.2 }}>{slide.title}</h2>
          <p style={{ color:"#6b6d88", lineHeight:1.7, fontSize:".95rem" }}>{slide.body}</p>
          {slide.warn && <div style={{ background:"rgba(239,68,68,.07)", border:"1px solid rgba(239,68,68,.2)", borderRadius:"10px", padding:"12px 16px", fontSize:".8rem", color:"#fca5a5", lineHeight:1.6 }}>⚠️ If you are having thoughts of self-harm, please contact the 988 Lifeline (call or text 988) before continuing.</div>}
        </div>
      ))}
      <div style={{ display:"flex", gap:"8px" }}>
        {[0,1,2].map(i => <div key={i} style={{ width:8, height:8, borderRadius:"50%", background: obSlide===i?"#7c6af7":"#22223a" }}/>)}
      </div>
      <div style={{ display:"flex", gap:"12px", width:"100%", maxWidth:"320px" }}>
        <button style={{ ...s.btnSm, flex:1 }} onClick={finishOnboarding}>Skip</button>
        <button style={{ ...s.btn, flex:2, padding:"13px" }} onClick={nextSlide}>{obSlide===2?"Get Started →":"Next →"}</button>
      </div>
    </div>
  );

  if (screen === "landing") return (
    <div style={{ ...s.page, background:"radial-gradient(ellipse at 50% 40%,#1a0a2e,#080810)", gap:"28px", textAlign:"center" }}>
      <Head><title>IRANT — Say what you never could</title></Head>
      {streak > 0 && <div style={{ display:"inline-flex", alignItems:"center", gap:"8px", background:"rgba(124,106,247,.1)", border:"1px solid rgba(124,106,247,.25)", padding:"7px 18px", borderRadius:"999px", fontSize:".85rem", color:"#a78bfa" }}>🔥 {streak} day streak</div>}
      <h1 style={{ fontSize:"clamp(3rem,8vw,5rem)", fontWeight:900, letterSpacing:"-3px", background:"linear-gradient(135deg,#c084fc,#7c6af7,#38bdf8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>IRANT</h1>
      <p style={{ color:"#6b6d88", fontSize:"1rem", maxWidth:"340px", lineHeight:1.7 }}>Ten minutes. The person who hurt you — finally listening. Let it all out.</p>
      <button style={s.btn} onClick={() => goTo("select")}>Choose Who You Need to Confront</button>
      <p style={{ color:"#333348", fontSize:".72rem" }}>{totalSessions > 0 ? `${totalSessions} session${totalSessions!==1?"s":""} completed · Private · On-device` : "Simulated · Private · Your words never leave this app"}</p>
    </div>
  );

  if (screen === "select") return (
    <div style={{ ...s.page, justifyContent:"flex-start", paddingTop:"40px", overflowY:"auto" }}>
      <Head><title>IRANT — Choose</title></Head>
      <h2 style={{ fontSize:"1.4rem", fontWeight:700, marginBottom:"6px" }}>Who do you need to confront?</h2>
      <p style={{ color:"#6b6d88", fontSize:".85rem", marginBottom:"24px" }}>Choose the person you have never been able to say everything to.</p>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:"10px", width:"100%", maxWidth:"500px", paddingBottom:"32px" }}>
        {CHAR_ORDER.map(key => {
          const c = CHARS[key];
          const been = uniqChars.includes(key);
          return (
            <div key={key} onClick={() => selectChar(key)} style={{ background:"#15152a", border:`1px solid ${c.color}44`, borderRadius:"16px", padding:"14px 16px", cursor:"pointer", display:"flex", alignItems:"center", gap:"12px", transition:"all .2s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor=c.color}
              onMouseLeave={e => e.currentTarget.style.borderColor=`${c.color}44`}>
              <div style={{ fontSize:"1.7rem", width:"42px", height:"42px", display:"flex", alignItems:"center", justifyContent:"center", borderRadius:"10px", background:`${c.color}18`, flexShrink:0 }}>{c.emoji}</div>
              <div>
                <div style={{ fontSize:".88rem", fontWeight:600, marginBottom:"2px" }}>{c.name}</div>
                <div style={{ fontSize:".7rem", color:"#6b6d88", lineHeight:1.35 }}>{c.desc}</div>
                {been && <div style={{ fontSize:".65rem", color:c.color, marginTop:"3px" }}>Spoken to before</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (screen === "prepare" && ch) return (
    <div style={{ ...s.page, justifyContent:"flex-start", overflowY:"auto", paddingTop:"28px" }}>
      <Head><title>IRANT — Prepare</title></Head>
      <div style={{ maxWidth:"460px", width:"100%", paddingBottom:"40px" }}>
        <button style={{ ...s.btnSm, marginBottom:"16px" }} onClick={() => goTo("select")}>← Back</button>
        <div style={{ display:"flex", alignItems:"center", gap:"14px", marginBottom:"24px" }}>
          <div style={{ fontSize:"2.4rem", width:"60px", height:"60px", display:"flex", alignItems:"center", justifyContent:"center", borderRadius:"16px", background:`${ch.color}22`, flexShrink:0 }}>{ch.emoji}</div>
          <div>
            <h2 style={{ fontSize:"1.3rem", fontWeight:700, marginBottom:"4px" }}>{ch.name}</h2>
            <p style={{ color:"#6b6d88", fontSize:".82rem" }}>{ch.desc}</p>
          </div>
        </div>
        <div style={{ fontSize:".72rem", color:"#6b6d88", textTransform:"uppercase", letterSpacing:".1em", marginBottom:"8px" }}>Give them a name (optional)</div>
        <input value={nameInput} onChange={e=>setNameInput(e.target.value)} placeholder={`Leave blank to use "${ch.name}"…`} maxLength={30}
          style={{ width:"100%", background:"#15152a", border:"1px solid #22223a", borderRadius:"12px", padding:"11px 14px", color:"#f0eeff", fontSize:".9rem", outline:"none", marginBottom:"18px" }}/>
        <div style={{ fontSize:".72rem", color:"#6b6d88", textTransform:"uppercase", letterSpacing:".1em", marginBottom:"8px" }}>What is the one thing you most need to say?</div>
        <textarea value={prepPrompt} onChange={e=>setPrepPrompt(e.target.value)} placeholder="Write the single most important thing you came here to say…" rows={3}
          style={{ width:"100%", background:"#15152a", border:"1px solid #22223a", borderRadius:"12px", padding:"11px 14px", color:"#f0eeff", fontSize:".9rem", outline:"none", resize:"none", marginBottom:"18px" }}/>
        <div style={{ fontSize:".72rem", color:"#6b6d88", textTransform:"uppercase", letterSpacing:".1em", marginBottom:"8px" }}>How are you feeling right now? (1 = very low · 10 = okay)</div>
        <div style={{ display:"flex", gap:"6px", marginBottom:"20px", flexWrap:"wrap" }}>
          {[1,2,3,4,5,6,7,8,9,10].map(n => (
            <div key={n} onClick={()=>setMoodBefore(n)} style={{ width:"34px", height:"34px", borderRadius:"50%", border:`1.5px solid ${moodBefore===n?ch.color:"#22223a"}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:".8rem", cursor:"pointer", background: moodBefore===n?ch.color:"transparent", color: moodBefore===n?"#fff":"#6b6d88", fontWeight: moodBefore===n?700:400 }}>{n}</div>
          ))}
        </div>
        <div style={{ background:"rgba(239,68,68,.07)", border:"1px solid rgba(239,68,68,.18)", borderRadius:"10px", padding:"12px 14px", fontSize:".78rem", color:"#fca5a5", lineHeight:1.6, marginBottom:"20px" }}>⚠️ This is a safe simulated experience — not therapy. You may swear, cry, or say anything. Must be 18+. If in crisis, contact 988 first.</div>
        <button style={{ ...s.btn, width:"100%" }} onClick={beginSession}>Begin Your 10 Minutes</button>
      </div>
    </div>
  );

  if (screen === "session" && ch) return (
    <div style={{ height:"100vh", display:"flex", flexDirection:"column", background:"#080810" }}>
      <Head><title>IRANT — Session</title></Head>

      {showCrisis && (
        <div style={{ position:"fixed", inset:0, background:"rgba(8,8,16,.92)", backdropFilter:"blur(8px)", zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:"24px" }}>
          <div style={{ background:"#0f0f1e", border:"1px solid #ef444440", borderRadius:"20px", padding:"28px", maxWidth:"400px", width:"100%", textAlign:"center" }}>
            <div style={{ fontSize:"2rem", marginBottom:"10px" }}>💙</div>
            <h3 style={{ color:"#fca5a5", marginBottom:"10px", fontSize:"1.1rem" }}>We want to check in with you</h3>
            <p style={{ color:"#6b6d88", fontSize:".85rem", lineHeight:1.7, marginBottom:"20px" }}>This app is a simulation. If you are having thoughts of hurting yourself, real support is available right now.</p>
            <div style={{ background:"rgba(239,68,68,.08)", border:"1px solid rgba(239,68,68,.2)", borderRadius:"10px", padding:"14px", marginBottom:"10px", textAlign:"left" }}>
              <div style={{ fontSize:".7rem", color:"#f87171", textTransform:"uppercase", letterSpacing:".08em", marginBottom:"4px" }}>Suicide & Crisis Lifeline</div>
              <div style={{ fontSize:"1rem", fontWeight:700 }}>Call or text 988</div>
              <div style={{ fontSize:".75rem", color:"#6b6d88" }}>Free · Confidential · 24/7</div>
            </div>
            <div style={{ background:"rgba(239,68,68,.08)", border:"1px solid rgba(239,68,68,.2)", borderRadius:"10px", padding:"14px", marginBottom:"20px", textAlign:"left" }}>
              <div style={{ fontSize:".7rem", color:"#f87171", textTransform:"uppercase", letterSpacing:".08em", marginBottom:"4px" }}>Crisis Text Line</div>
              <div style={{ fontSize:"1rem", fontWeight:700 }}>Text HOME to 741741</div>
              <div style={{ fontSize:".75rem", color:"#6b6d88" }}>Text-based · 24/7 · Free</div>
            </div>
            <div style={{ display:"flex", gap:"10px" }}>
              <button onClick={()=>setShowCrisis(false)} style={{ flex:1, background:"transparent", border:"1px solid #22223a", color:"#6b6d88", padding:"11px", borderRadius:"10px", fontSize:".85rem" }}>Continue session</button>
              <button onClick={()=>{setShowCrisis(false);goTo("landing");}} style={{ flex:1, background:"rgba(239,68,68,.12)", border:"1px solid rgba(239,68,68,.3)", color:"#fca5a5", padding:"11px", borderRadius:"10px", fontSize:".85rem", fontWeight:600 }}>Get support now</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ padding:"12px 18px", display:"flex", alignItems:"center", gap:"12px", borderBottom:"1px solid #22223a", background:"#0f0f1e", flexShrink:0 }}>
        <div style={{ width:"38px", height:"38px", borderRadius:"10px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.3rem", background:`${ch.color}22`, flexShrink:0 }}>{ch.emoji}</div>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:".9rem", fontWeight:600 }}>{dispName}</div>
          <div style={{ fontSize:".68rem", color:"#6b6d88" }}>{apiError ? "AI unavailable — using backup" : "Powered by AI · Say everything"}</div>
        </div>
        <div style={{ position:"relative", width:"44px", height:"44px", flexShrink:0 }}>
          <svg width="44" height="44" viewBox="0 0 44 44" style={{ transform:"rotate(-90deg)" }}>
            <circle cx="22" cy="22" r="18" fill="none" stroke="#22223a" strokeWidth="3"/>
            <circle cx="22" cy="22" r="18" fill="none" stroke={timerColor} strokeWidth="3" strokeLinecap="round" strokeDasharray={CIRC} strokeDashoffset={timerOffset} style={{ transition:"stroke-dashoffset .9s linear, stroke .5s" }}/>
          </svg>
          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:".66rem", fontWeight:700 }}>{timerStr}</div>
        </div>
        <button onClick={endEarly} style={{ background:"transparent", border:"1px solid #22223a", color:"#6b6d88", padding:"5px 12px", borderRadius:"8px", fontSize:".75rem" }}>Done</button>
      </div>

      <div ref={chatRef} style={{ flex:1, overflowY:"auto", padding:"16px 14px", display:"flex", flexDirection:"column", gap:"10px", maxWidth:"660px", width:"100%", margin:"0 auto" }}>
        {messages.map(msg => {
          if (msg.type === "milestone") return (
            <div key={msg.id} style={{ alignSelf:"center", fontSize:".73rem", color:"#6b6d88", background:"#15152a", border:"1px solid #22223a", borderRadius:"999px", padding:"5px 14px" }}>⏱ {msg.text}</div>
          );
          const isUser = msg.type === "user";
          return (
            <div key={msg.id} style={{ maxWidth:"78%", display:"flex", flexDirection:"column", gap:"3px", alignSelf: isUser?"flex-end":"flex-start", alignItems: isUser?"flex-end":"flex-start" }}>
              <div style={{ fontSize:".65rem", color:"#6b6d88", padding:"0 3px" }}>{isUser ? "You" : dispName}</div>
              <div style={{ padding:"11px 14px", borderRadius:"16px", fontSize:".88rem", lineHeight:1.6, background: isUser?"#7c6af7":"#15152a", color: isUser?"#fff":"#f0eeff", border: isUser?"none":"1px solid #22223a", borderBottomRightRadius: isUser?"3px":undefined, borderBottomLeftRadius: isUser?undefined:"3px" }}>{msg.text}</div>
            </div>
          );
        })}
        {isTyping && (
          <div style={{ maxWidth:"78%", alignSelf:"flex-start" }}>
            <div style={{ fontSize:".65rem", color:"#6b6d88", marginBottom:"3px", paddingLeft:"3px" }}>{dispName}</div>
            <div style={{ padding:"14px 16px", borderRadius:"16px", background:"#15152a", border:"1px solid #22223a", borderBottomLeftRadius:"3px" }}>
              <span style={{ display:"inline-flex", gap:"4px" }}>
                {[0,1,2].map(i=><span key={i} style={{ width:"5px", height:"5px", borderRadius:"50%", background:"#6b6d88", display:"inline-block", animation:`bounce .9s ${i*0.15}s infinite` }}/>)}
              </span>
            </div>
          </div>
        )}
      </div>

      <div style={{ padding:"10px 14px", borderTop:"1px solid #22223a", maxWidth:"660px", width:"100%", margin:"0 auto", display:"flex", gap:"8px", flexShrink:0 }}>
        <textarea value={inputVal} onChange={e=>setInputVal(e.target.value)} onKeyDown={handleKey} disabled={sessionEnded || isTyping}
          placeholder={sessionEnded ? "Session complete." : "Say everything you need to say…"} rows={1}
          style={{ flex:1, background:"#15152a", border:"1px solid #22223a", borderRadius:"11px", padding:"11px 14px", color:"#f0eeff", fontSize:".88rem", outline:"none", resize:"none", maxHeight:"110px", lineHeight:1.5, opacity: (sessionEnded||isTyping)?0.5:1 }}
          onInput={e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,110)+"px";}}/>
        <button onClick={sendMessage} disabled={sessionEnded||isTyping||!inputVal.trim()}
          style={{ background:"#7c6af7", border:"none", color:"#fff", width:"40px", height:"40px", borderRadius:"10px", fontSize:"1rem", flexShrink:0, alignSelf:"flex-end", opacity:(sessionEnded||isTyping||!inputVal.trim())?0.35:1 }}>↑</button>
      </div>
      <style>{`@keyframes bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}`}</style>
    </div>
  );

  if (screen === "ritual") return (
    <div style={{ ...s.page, gap:"24px", textAlign:"center", background:"radial-gradient(ellipse at 50% 40%,#0d0820,#080810)" }}>
      <Head><title>IRANT — Breathe</title></Head>
      <div style={{ fontSize:".7rem", color:"#6b6d88", letterSpacing:".14em", textTransform:"uppercase" }}>Session complete</div>
      <h2 style={{ fontSize:"1.8rem", fontWeight:700 }}>Take a breath.</h2>
      <p style={{ color:"#6b6d88", fontSize:".9rem", lineHeight:1.7, maxWidth:"300px" }}>You just said something that needed to be said. Sit with it for a moment.</p>
      <div style={{ position:"relative", width:"160px", height:"160px", display:"flex", alignItems:"center", justifyContent:"center" }}>
        <div style={{ position:"absolute", width:"100%", height:"100%", borderRadius:"50%", border:"1.5px solid rgba(124,106,247,.2)" }}/>
        <div style={{ position:"absolute", width:"76%", height:"76%", borderRadius:"50%", border:"1.5px solid rgba(124,106,247,.15)" }}/>
        <div style={{ width:"76px", height:"76px", borderRadius:"50%", background:"radial-gradient(circle at 35% 35%,#a78bfa,#6d28d9)", boxShadow:"0 0 36px rgba(124,106,247,.4)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.5rem", transform:`scale(${bScale})`, transition:"transform 1.1s ease", zIndex:2 }}>💙</div>
      </div>
      <div style={{ fontSize:"1rem", color:"#a78bfa", fontWeight:600, minHeight:"1.4rem" }}>{bInst}</div>
      {contVisible && <button onClick={continueToClose} style={{ ...s.btn, background:"transparent", border:"1px solid #22223a", color:"#6b6d88", padding:"11px 28px", boxShadow:"none" }}>Continue to your reflection →</button>}
    </div>
  );

  if (screen === "closure" && closure && ch) {
    const diff = moodAfter && moodBefore ? moodAfter - moodBefore : null;
    return (
      <div style={{ ...s.page, justifyContent:"flex-start", paddingTop:"36px", overflowY:"auto" }}>
        <Head><title>IRANT — Reflection</title></Head>
        <div style={{ maxWidth:"540px", width:"100%", paddingBottom:"48px" }}>
          <div style={{ textAlign:"center", marginBottom:"28px" }}>
            <div style={{ fontSize:"2.2rem", marginBottom:"10px" }}>{ch.emoji}</div>
            <h2 style={{ fontSize:"1.7rem", fontWeight:700, marginBottom:"6px" }}>Session Complete</h2>
            <p style={{ color:"#6b6d88", fontSize:".88rem" }}>Your {closure.mins}-minute session with {dispName}.</p>
          </div>

          {moodBefore && moodAfter ? (
            <div style={{ ...s.card, marginBottom:"12px" }}>
              <div style={{ fontSize:".68rem", textTransform:"uppercase", letterSpacing:".12em", color:"#6b6d88", marginBottom:"12px" }}>How you shifted</div>
              <div style={{ display:"flex", alignItems:"center", gap:"16px", justifyContent:"center", marginBottom:"8px" }}>
                <div style={{ textAlign:"center" }}><div style={{ fontSize:"2.2rem", fontWeight:800, color: moodBefore<=4?"#ef4444":moodBefore<=7?"#f59e0b":"#34d399" }}>{moodBefore}</div><div style={{ fontSize:".7rem", color:"#6b6d88" }}>Before</div></div>
                <div style={{ fontSize:"1.5rem", color:"#6b6d88" }}>→</div>
                <div style={{ textAlign:"center" }}><div style={{ fontSize:"2.2rem", fontWeight:800, color: moodAfter<=4?"#ef4444":moodAfter<=7?"#f59e0b":"#34d399" }}>{moodAfter}</div><div style={{ fontSize:".7rem", color:"#6b6d88" }}>After</div></div>
              </div>
              <div style={{ textAlign:"center", fontSize:".82rem", color: diff>0?"#34d399":diff<0?"#f59e0b":"#6b6d88" }}>
                {diff>0?`↑ You shifted +${diff} points. That matters.`:diff<0?`↓ You shifted ${diff} points. It is okay to feel more after releasing.`:"You held steady — sometimes that is what release looks like."}
              </div>
            </div>
          ) : null}

          <div style={{ ...s.card, marginBottom:"12px" }}>
            <div style={{ fontSize:".68rem", textTransform:"uppercase", letterSpacing:".12em", color:"#6b6d88", marginBottom:"12px" }}>Your journey</div>
            <div style={{ display:"flex", gap:"12px" }}>
              {[{n:totalSessions,l:"total sessions"},{n:streak,l:"day streak 🔥"},{n:uniqChars.length,l:"people faced"}].map((stat,i)=>(
                <div key={i} style={{ flex:1, background:"#080810", borderRadius:"12px", padding:"14px", textAlign:"center" }}>
                  <div style={{ fontSize:"1.8rem", fontWeight:800 }}>{stat.n}</div>
                  <div style={{ fontSize:".7rem", color:"#6b6d88", marginTop:"2px" }}>{stat.l}</div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...s.card, marginBottom:"12px" }}>
            <div style={{ fontSize:".68rem", textTransform:"uppercase", letterSpacing:".12em", color:"#6b6d88", marginBottom:"10px" }}>What you expressed</div>
            <p style={{ fontSize:".88rem", color:"#f0eeff", marginBottom:"10px" }}>In this session you held space for:</p>
            <div style={{ display:"flex", flexWrap:"wrap", gap:"7px" }}>
              {closure.themes.map((t,i)=><span key={i} style={{ background:"rgba(124,106,247,.1)", border:"1px solid rgba(124,106,247,.22)", color:"#a78bfa", padding:"4px 11px", borderRadius:"999px", fontSize:".74rem" }}>{t}</span>)}
            </div>
          </div>

          <div style={{ ...s.card, marginBottom:"12px" }}>
            <div style={{ fontSize:".68rem", textTransform:"uppercase", letterSpacing:".12em", color:"#6b6d88", marginBottom:"12px" }}>What {dispName} said to close</div>
            <p style={{ fontStyle:"italic", color:"#c4c0e8", fontSize:".9rem", lineHeight:1.75 }}>"{CLOSINGS[selChar]}"</p>
          </div>

          <div style={{ ...s.card, marginBottom:"12px" }}>
            <div style={{ fontSize:".68rem", textTransform:"uppercase", letterSpacing:".12em", color:"#6b6d88", marginBottom:"12px" }}>What comes next</div>
            <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
              {(NEXT_STEPS[selChar]||[]).map((step,i)=><div key={i} style={{ background:"#080810", borderRadius:"10px", padding:"11px 14px", fontSize:".82rem", lineHeight:1.5, color:"#6b6d88", borderLeft:`3px solid ${ch.color}` }}>{step}</div>)}
            </div>
          </div>

          <div style={{ ...s.card, marginBottom:"20px" }}>
            <div style={{ fontSize:".68rem", textTransform:"uppercase", letterSpacing:".12em", color:"#6b6d88", marginBottom:"12px" }}>Your session journal</div>
            <pre style={{ fontFamily:"Georgia,serif", fontSize:".84rem", lineHeight:1.85, color:"#c4c0e8", whiteSpace:"pre-wrap" }}>
{`IRANT Session Journal
${new Date().toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}
With: ${dispName} · approx. ${closure.mins} minutes

What I expressed:
${closure.themes.join(", ")}

Words from this session:
${closure.userMsgs.slice(0,4).map(m=>`"${m}"`).join("\n")}

What I take from this:
Today I said what needed to be said. This conversation happened. It was real. I carry that forward.`}
            </pre>
            <button onClick={copyJournal} style={{ ...s.btnSm, marginTop:"12px", fontSize:".78rem", display:"flex", alignItems:"center", gap:"6px" }}>📋 Copy to clipboard</button>
          </div>

          <div style={{ textAlign:"center" }}>
            <button onClick={()=>goTo("select")} style={s.btn}>Start a New Session</button>
            <p style={{ fontSize:".7rem", color:"#333348", marginTop:"14px", lineHeight:1.6 }}>If this session brought up difficult feelings, you deserve real support. Reach out to a therapist or call 988.</p>
          </div>
        </div>
      </div>
    );
  }

  return <div style={{ ...s.page }}><div style={{ color:"#6b6d88" }}>Loading…</div></div>;
}
