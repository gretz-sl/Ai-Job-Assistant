import React, { useState, useEffect, useRef, useCallback } from "react";

// ─── DESIGN TOKENS — warm editorial, nothing like cold blue SaaS ──────────────
const T = {
  bg:          "#F5F0E8",        // warm cream parchment
  surface:     "#FDFAF4",        // near white warm
  surfaceAlt:  "#EDE8DC",        // deeper cream
  ink:         "#1A1612",        // rich almost-black
  inkLight:    "#3D3530",        // brown-black
  inkMuted:    "#8A7E74",        // warm grey
  border:      "#D8D0C4",        // warm beige border
  borderDark:  "#B8AC9C",        // darker beige
  accent:      "#C84B1F",        // terracotta/rust
  accentLight: "#E8693D",        // lighter rust
  accentGlow:  "rgba(200,75,31,0.12)",
  sage:        "#4A7C59",        // forest green
  sageLight:   "rgba(74,124,89,0.12)",
  indigo:      "#3D5A9E",        // deep blue
  gold:        "#B8860B",        // dark gold
  goldLight:   "rgba(184,134,11,0.12)",
  danger:      "#C0392B",
  success:     "#27AE60",
  warn:        "#D68910",
};

// ─── GLOBAL STYLES ────────────────────────────────────────────────────────────
const injectGlobal = () => {
  const id = "hq-styles";
  if (document.getElementById(id)) return;
  const s = document.createElement("style");
  s.id = id;
  s.textContent = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400;1,600&family=IBM+Plex+Sans:wght@300;400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    html,body,#root{height:100%;}
    body{background:${T.bg};color:${T.ink};font-family:'IBM Plex Sans',sans-serif;-webkit-font-smoothing:antialiased;}
    ::-webkit-scrollbar{width:5px;}
    ::-webkit-scrollbar-track{background:${T.surfaceAlt};}
    ::-webkit-scrollbar-thumb{background:${T.borderDark};border-radius:3px;}
    @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    @keyframes spin{to{transform:rotate(360deg)}}
    @keyframes shimmer{0%{background-position:-400% 0}100%{background-position:400% 0}}
    @keyframes dialFill{from{stroke-dashoffset:283}to{stroke-dashoffset:var(--target)}}
    @keyframes tickerIn{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
    .fade-up{animation:fadeUp .4s cubic-bezier(.16,1,.3,1) both;}
    .spinner{width:16px;height:16px;border:2px solid ${T.border};border-top-color:${T.accent};border-radius:50%;animation:spin .7s linear infinite;display:inline-block;flex-shrink:0;}
    textarea{resize:vertical;font-family:'IBM Plex Mono',monospace;}
    button:focus-visible{outline:2px solid ${T.accent};outline-offset:2px;}
  `;
  document.head.appendChild(s);
};

// ─── DATA ─────────────────────────────────────────────────────────────────────
const PLANS = {
  free:    { id:"free",    name:"Starter",  price:0,   color:T.inkMuted, tag:"Start here",     features:["1 CV rewrite/mo","1 Cover letter/mo","1 ATS score check","No interview prep"] },
  pro:     { id:"pro",     name:"Career+",  price:24,  color:T.accent,   tag:"Most popular",   features:["Unlimited CV rewrites","Unlimited cover letters","Tone persona engine","Rejection analyser","Salary coach","PDF export","Priority support"] },
  exec:    { id:"exec",    name:"Executive",price:65,  color:T.gold,     tag:"For leaders",    features:["Everything in Career+","Executive tone profiles","Board-level CV templates","1:1 coaching session/mo","API access","White-label export"] },
};

const SAMPLE_CV = `ALEX JOHNSON
alex@example.com | 07700 900 123 | linkedin.com/in/alexjohnson | London, UK

PERSONAL STATEMENT
Senior Software Engineer with 7 years' experience building scalable web applications in fast-paced environments. Strong background in React/TypeScript, cloud infrastructure, and technical leadership.

EXPERIENCE
Senior Software Engineer – Meridian Group, London (Jan 2022–Present)
• Led microservices architecture handling 2M+ daily transactions, improving uptime to 99.97%
• Reduced deployment time by 60% via CI/CD pipeline redesign using GitHub Actions and Docker
• Mentored a team of 5 junior engineers; two subsequently promoted to mid-level roles

Software Engineer – TechBridge Ltd, Manchester (Sep 2019–Dec 2021)
• Built React/TypeScript frontend serving 50K monthly active users with a 94% satisfaction score
• Implemented RESTful APIs using Node.js and PostgreSQL, cutting average response time by 35%

EDUCATION
BSc Computer Science (2:1) – University of Edinburgh (2019)

SKILLS
JavaScript · TypeScript · React · Node.js · PostgreSQL · AWS · Docker · Agile/Scrum

REFERENCES  Available on request`;

const SAMPLE_JD = `Senior Frontend Engineer – TechVision UK (London / Hybrid)

About the Role:
We're looking for a Senior Frontend Engineer to join our growing product team in London. You'll work closely with product and design to build world-class user experiences.

Requirements:
• 4+ years' experience with React and TypeScript
• Strong understanding of state management (Redux, Zustand)
• Experience optimising web performance and Core Web Vitals
• Familiarity with CI/CD pipelines and containerisation (Docker/Kubernetes)
• Excellent communication and stakeholder management skills
• Right to work in the UK

Nice to Have:
• Experience integrating AI/ML APIs
• Open source contributions
• GraphQL experience

Package:
• Salary: £90,000–£120,000 DOE
• 25 days holiday + bank holidays
• Private healthcare (Bupa)
• Equity/share options
• Hybrid working (2 days London office)`;


// ─── REGION CONFIG ────────────────────────────────────────────────────────────
const REGIONS = {
  uk: {
    code:        "uk",
    flag:        "🇬🇧",
    label:       "United Kingdom",
    short:       "UK",
    currency:    "£",
    currencyCode:"GBP",
    docWord:     "CV",
    docPlural:   "CVs",
    salaryLow:   "£60,000",
    salaryMid:   "£85,000",
    salaryHigh:  "£115,000",
    salaryOffer: "£95,000",
    salaryRange: "£90,000–£120,000 DOE",
    phone:       "07700 900 123",
    location:    "London, UK",
    company1:    "Meridian Group, London",
    company2:    "TechBridge Ltd, Manchester",
    uni:         "University of Edinburgh",
    degree:      "BSc Computer Science (2:1)",
    leave:       "25 days holiday + bank holidays",
    healthcare:  "Private healthcare (Bupa)",
    rightToWork: "Right to work in the UK",
    jobBoards:   "LinkedIn, Reed, Totaljobs, Glassdoor",
    dateFormat:  "DD/MM/YYYY",
    spelling:    "uk",
    planPrices:  { free:0, pro:24, exec:65 },
    domain:      "hireiq.co.uk",
    tagline:     "The UK's AI career intelligence platform",
    heroDesc:    "HireIQ doesn't just rewrite your CV — it analyses your voice, scores your fit in real time, coaches your negotiation, and turns rejections into data.",
    interviewNote: "Competency-based · STAR method · widely used in UK interviews",
    sampleJD: `Senior Frontend Engineer – TechVision UK (London / Hybrid)

About the Role:
We're looking for a Senior Frontend Engineer to join our growing product team in London. You'll work closely with product and design to build world-class user experiences.

Requirements:
• 4+ years' experience with React and TypeScript
• Strong understanding of state management (Redux, Zustand)
• Experience optimising web performance and Core Web Vitals
• Familiarity with CI/CD pipelines and containerisation (Docker/Kubernetes)
• Excellent communication and stakeholder management skills
• Right to work in the UK

Nice to Have:
• Experience integrating AI/ML APIs
• Open source contributions
• GraphQL experience

Package:
• Salary: £90,000–£120,000 DOE
• 25 days holiday + bank holidays
• Private healthcare (Bupa)
• Equity/share options
• Hybrid working (2 days London office)`,
    sampleCV: `ALEX JOHNSON
alex@example.com | 07700 900 123 | linkedin.com/in/alexjohnson | London, UK

PERSONAL STATEMENT
Senior Software Engineer with 7 years' experience building scalable web applications. Strong background in React/TypeScript, cloud infrastructure, and technical leadership.

EXPERIENCE
Senior Software Engineer – Meridian Group, London (Jan 2022–Present)
• Led microservices architecture handling 2M+ daily transactions, improving uptime to 99.97%
• Reduced deployment time by 60% via CI/CD pipeline redesign using GitHub Actions and Docker
• Mentored a team of 5 junior engineers; two subsequently promoted to mid-level roles

Software Engineer – TechBridge Ltd, Manchester (Sep 2019–Dec 2021)
• Built React/TypeScript frontend serving 50K monthly active users with a 94% satisfaction score
• Implemented RESTful APIs using Node.js and PostgreSQL, cutting average response time by 35%

EDUCATION
BSc Computer Science (2:1) – University of Edinburgh (2019)

SKILLS
JavaScript · TypeScript · React · Node.js · PostgreSQL · AWS · Docker · Agile/Scrum

REFERENCES  Available on request`,
    sampleRejection: `Hi Alex,

Thank you for taking the time to interview with us for the Senior Frontend Engineer role here at TechVision UK. After careful consideration, we have decided to move forward with another candidate whose experience more closely aligns with our current requirements.

We were impressed with your background and encourage you to apply for future roles.

Kind regards,
The TechVision UK Talent Team`,
  },
  us: {
    code:        "us",
    flag:        "🇺🇸",
    label:       "United States",
    short:       "US",
    currency:    "$",
    currencyCode:"USD",
    docWord:     "Resume",
    docPlural:   "Resumes",
    salaryLow:   "$95,000",
    salaryMid:   "$130,000",
    salaryHigh:  "$175,000",
    salaryOffer: "$150,000",
    salaryRange: "$140,000–$180,000 DOE",
    phone:       "(555) 234-5678",
    location:    "San Francisco, CA",
    company1:    "Meridian Technologies, San Francisco",
    company2:    "TechBridge Inc, Austin, TX",
    uni:         "UC Berkeley",
    degree:      "B.S. Computer Science",
    leave:       "Unlimited PTO",
    healthcare:  "Full medical, dental & vision",
    rightToWork: "Authorized to work in the US",
    jobBoards:   "LinkedIn, Indeed, Glassdoor, Dice",
    dateFormat:  "MM/DD/YYYY",
    spelling:    "us",
    planPrices:  { free:0, pro:29, exec:79 },
    domain:      "hireiq.com",
    tagline:     "America's AI career intelligence platform",
    heroDesc:    "HireIQ doesn't just rewrite your resume — it analyzes your voice, scores your fit in real time, coaches your negotiation, and turns rejections into data.",
    interviewNote: "Behavioral · STAR method · culture-fit questions common in US interviews",
    sampleJD: `Senior Frontend Engineer – TechVision AI (San Francisco / Remote)

About the Role:
We're looking for a passionate Senior Frontend Engineer to join our growing team. You'll partner closely with product and design to ship world-class user experiences.

Requirements:
• 4+ years of React and TypeScript experience
• Strong understanding of state management (Redux, Zustand)
• Experience optimizing web performance and Core Web Vitals
• Familiarity with CI/CD pipelines and containerization (Docker/Kubernetes)
• Excellent communication and cross-functional collaboration skills
• Authorized to work in the US

Nice to Have:
• Experience with AI/ML product integrations
• Open source contributions
• GraphQL experience

Compensation:
• Salary: $140,000–$180,000 DOE
• Unlimited PTO
• Full medical, dental & vision
• Equity / stock options
• Remote-first culture`,
    sampleCV: `ALEX JOHNSON
alex@example.com | (555) 234-5678 | linkedin.com/in/alexjohnson | San Francisco, CA

SUMMARY
Senior Software Engineer with 7 years of experience building scalable web applications. Proven track record in React/TypeScript, cloud infrastructure, and technical leadership.

EXPERIENCE
Senior Software Engineer – Meridian Technologies, San Francisco (Jan 2022–Present)
• Architected microservices platform handling 2M+ daily transactions, achieving 99.97% uptime
• Cut deployment time by 60% by redesigning CI/CD pipelines with GitHub Actions and Docker
• Mentored team of 5 engineers; 2 promoted to senior roles within 18 months

Software Engineer – TechBridge Inc, Austin, TX (Sep 2019–Dec 2021)
• Built React/TypeScript frontend serving 50K monthly active users, achieving 94% satisfaction
• Implemented RESTful APIs with Node.js and PostgreSQL, reducing avg response time by 35%

EDUCATION
B.S. Computer Science – UC Berkeley (2019)

SKILLS
JavaScript · TypeScript · React · Node.js · PostgreSQL · AWS · Docker · Agile

REFERENCES  Available upon request`,
    sampleRejection: `Hi Alex,

Thank you for interviewing for the Senior Frontend Engineer role at TechVision AI. After careful consideration, we've decided to move forward with another candidate whose background more closely aligns with our current needs.

We appreciate your time and interest in TechVision AI, and we encourage you to apply for future openings.

Best,
The TechVision AI Talent Team`,
  },
};

// Region context
const RegionContext = React.createContext(REGIONS.uk);
const useRegion = () => React.useContext(RegionContext);

const PERSONAS = [
  { id:"ambitious", label:"Ambitious",   icon:"⚡", desc:"Bold, achievement-driven, metric-heavy" },
  { id:"measured",  label:"Measured",    icon:"🎯", desc:"Precise, calm, evidence-based" },
  { id:"creative",  label:"Creative",    icon:"🎨", desc:"Storytelling-led, distinctive voice" },
  { id:"executive", label:"Executive",   icon:"🏛️", desc:"Strategic, C-suite gravitas" },
];

const MOCK_USERS = [
  { id:1, name:"Alex Johnson",  email:"alex@example.com",  plan:"pro",  joined:"Jan 15",  cvs:4,  letters:12, status:"active" },
  { id:2, name:"Maria Garcia",  email:"maria@example.com", plan:"exec", joined:"Feb 03",  cvs:8,  letters:31, status:"active" },
  { id:3, name:"James Lee",     email:"james@example.com", plan:"free", joined:"Mar 10",  cvs:1,  letters:2,  status:"active" },
  { id:4, name:"Sara Patel",    email:"sara@example.com",  plan:"pro",  joined:"Mar 22",  cvs:6,  letters:18, status:"suspended" },
  { id:5, name:"Tom Wright",    email:"tom@example.com",   plan:"free", joined:"Apr 01",  cvs:0,  letters:0,  status:"active" },
];

// ─── UTILS ────────────────────────────────────────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function callClaude(prompt, system = "") {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: system || "You are an expert career coach and professional CV writer. Be concise, practical, and insightful.",
      messages: [{ role: "user", content: prompt }],
    }),
  });
  const data = await res.json();
  return data.content?.map(b => b.text || "").join("") || "Unable to generate response.";
}

// score CV vs JD — simple keyword overlap heuristic
function scoreMatch(cv, jd) {
  if (!cv || !jd) return 0;
  const jdWords = new Set(jd.toLowerCase().match(/\b\w{4,}\b/g) || []);
  const cvWords  = (cv.toLowerCase().match(/\b\w{4,}\b/g) || []);
  const hits = cvWords.filter(w => jdWords.has(w)).length;
  const raw = Math.min(100, Math.round((hits / Math.max(jdWords.size, 1)) * 180));
  return Math.max(12, raw);
}

// ─── PRIMITIVE COMPONENTS ─────────────────────────────────────────────────────

function Logo({ size = 26 }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, userSelect:"none" }}>
      <div style={{
        width:size, height:size, borderRadius:6,
        background:T.accent,
        display:"flex", alignItems:"center", justifyContent:"center",
        fontFamily:"'Playfair Display',serif", fontWeight:900, color:"#fff", fontSize:size*0.55,
        letterSpacing:"-1px",
      }}>H</div>
      <span style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:size*0.65, color:T.ink, letterSpacing:"-0.03em" }}>
        HireIQ UK
      </span>
    </div>
  );
}

function Tag({ children, colour = T.accent }) {
  return (
    <span style={{
      display:"inline-block", padding:"3px 10px", borderRadius:100,
      fontSize:11, fontWeight:600, letterSpacing:"0.04em", textTransform:"uppercase",
      background:`${colour}18`, colour, border:`1px solid ${colour}33`,
    }}>{children}</span>
  );
}

function Btn({ children, onClick, variant="primary", size="md", loading, disabled, full, style={} }) {
  const sizes = { sm:"7px 14px", md:"10px 22px", lg:"14px 32px" };
  const fontSizes = { sm:12, md:14, lg:16 };
  const base = {
    display:"inline-flex", alignItems:"center", justifyContent:"center", gap:8,
    borderRadius:8, cursor: disabled||loading ? "not-allowed" : "pointer",
    fontFamily:"'IBM Plex Sans',sans-serif", fontWeight:500,
    fontSize: fontSizes[size], transition:"all .18s",
    opacity: disabled||loading ? 0.55 : 1, padding: sizes[size],
    ...(full ? { width:"100%" } : {}),
    ...style,
  };
  const variants = {
    primary:   { background:T.accent, color:"#fff", border:`1px solid ${T.accent}`, boxShadow:`0 2px 12px ${T.accentGlow}` },
    secondary: { background:T.surface, color:T.ink, border:`1px solid ${T.border}` },
    ghost:     { background:"transparent", color:T.inkMuted, border:`1px solid ${T.border}` },
    sage:      { background:T.sage, color:"#fff", border:`1px solid ${T.sage}` },
    danger:    { background:"transparent", color:T.danger, border:`1px solid ${T.danger}44` },
    outline:   { background:"transparent", color:T.accent, border:`1.5px solid ${T.accent}` },
  };
  return (
    <button onClick={!disabled && !loading ? onClick : undefined} style={{ ...base, ...variants[variant] }}>
      {loading ? <span className="spinner" /> : children}
    </button>
  );
}

function Card({ children, style={}, hover }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={hover ? () => setHovered(true) : undefined}
      onMouseLeave={hover ? () => setHovered(false) : undefined}
      style={{
        background:T.surface, border:`1px solid ${T.border}`, borderRadius:14, padding:24,
        transition:"box-shadow .2s, transform .2s",
        ...(hover && hovered ? { boxShadow:`0 8px 32px rgba(0,0,0,0.08)`, transform:"translateY(-2px)" } : {}),
        ...style,
      }}
    >{children}</div>
  );
}

function Input({ label, value, onChange, placeholder, type="text", style={} }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
      {label && <label style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em" }}>{label}</label>}
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{
          background:T.surfaceAlt, border:`1.5px solid ${focused ? T.accent : T.border}`, borderRadius:9,
          padding:"10px 14px", color:T.ink, fontSize:14, outline:"none",
          fontFamily:"'IBM Plex Sans',sans-serif", transition:"border .15s", ...style,
        }}
      />
    </div>
  );
}

function Textarea({ label, value, onChange, placeholder, rows=6 }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
      {label && <label style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em" }}>{label}</label>}
      <textarea
        value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} rows={rows}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{
          background:T.surfaceAlt, border:`1.5px solid ${focused ? T.accent : T.border}`, borderRadius:9,
          padding:"10px 14px", color:T.ink, fontSize:13, outline:"none",
          fontFamily:"'IBM Plex Mono',monospace", lineHeight:1.7, transition:"border .15s",
        }}
      />
    </div>
  );
}

function Modal({ open, onClose, title, children, width=520 }) {
  if (!open) return null;
  return (
    <div onClick={onClose} style={{
      position:"fixed", inset:0, background:"rgba(26,22,18,0.55)", backdropFilter:"blur(4px)",
      display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:20,
    }}>
      <div onClick={e => e.stopPropagation()} className="fade-up" style={{
        background:T.surface, border:`1px solid ${T.border}`, borderRadius:18,
        padding:32, width:"100%", maxWidth:width, maxHeight:"90vh", overflowY:"auto",
        boxShadow:"0 24px 64px rgba(0,0,0,0.15)",
      }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
          <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:22, fontWeight:700, color:T.ink }}>{title}</h2>
          <button onClick={onClose} style={{ background:"none", border:"none", color:T.inkMuted, cursor:"pointer", fontSize:22, lineHeight:1 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── MATCH DIAL ───────────────────────────────────────────────────────────────
function MatchDial({ score }) {
  const r = 45, circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const colour = score >= 75 ? T.sage : score >= 50 ? T.warn : T.danger;
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
      <svg width={110} height={110} viewBox="0 0 110 110">
        <circle cx={55} cy={55} r={r} fill="none" stroke={T.surfaceAlt} strokeWidth={9} />
        <circle cx={55} cy={55} r={r} fill="none" stroke={colour} strokeWidth={9}
          strokeLinecap="round" strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 55 55)"
          style={{ transition:"stroke-dashoffset 0.8s cubic-bezier(.4,0,.2,1), stroke 0.4s" }}
        />
        <text x={55} y={55} textAnchor="middle" dominantBaseline="central"
          style={{ fontFamily:"'Playfair Display',serif", fontSize:22, fontWeight:700, fill:colour }}>
          {score}
        </text>
      </svg>
      <div style={{ fontSize:12, color:T.inkMuted, fontWeight:500 }}>Match Score</div>
    </div>
  );
}

// ─── AI OUTPUT BOX ────────────────────────────────────────────────────────────
function AIOutput({ content, loading, label }) {
  if (!loading && !content) return null;
  return (
    <div style={{
      marginTop:20, background:T.surfaceAlt, border:`1px solid ${T.border}`,
      borderRadius:12, padding:20, animation:"fadeUp .3s ease",
    }}>
      {label && (
        <div style={{ fontSize:11, color:T.accent, fontWeight:600, marginBottom:12,
          textTransform:"uppercase", letterSpacing:"0.07em", display:"flex", alignItems:"center", gap:6 }}>
          <span style={{ width:6, height:6, borderRadius:"50%", background:T.accent, display:"inline-block" }} />
          {label}
        </div>
      )}
      {loading ? (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {[90,78,85,65,80,55].map((w,i) => (
            <div key={i} style={{
              height:11, borderRadius:6, width:`${w}%`,
              background:`linear-gradient(90deg, ${T.border} 25%, ${T.borderDark} 50%, ${T.border} 75%)`,
              backgroundSize:"400% 100%", animation:"shimmer 1.8s ease infinite",
              animationDelay:`${i*0.1}s`,
            }} />
          ))}
        </div>
      ) : (
        <div style={{ fontSize:13.5, lineHeight:1.85, color:T.inkLight, whiteSpace:"pre-wrap",
          fontFamily:"'IBM Plex Sans',sans-serif" }}>
          {content}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, sub, icon, colour=T.accent }) {
  return (
    <Card>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ fontSize:12, color:T.inkMuted, marginBottom:10, fontWeight:500, textTransform:"uppercase", letterSpacing:"0.05em" }}>{label}</div>
          <div style={{ fontFamily:"'Playfair Display',serif", fontSize:34, fontWeight:700, color:colour, lineHeight:1 }}>{value}</div>
          {sub && <div style={{ fontSize:12, color:T.inkMuted, marginTop:6 }}>{sub}</div>}
        </div>
        <div style={{ fontSize:24, background:`${colour}14`, width:44, height:44, borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center" }}>{icon}</div>
      </div>
    </Card>
  );
}

// ─── LANDING PAGE ─────────────────────────────────────────────────────────────

// ─── REGION PICKER ────────────────────────────────────────────────────────────
function RegionPicker({ onSelect }) {
  return (
    <div style={{
      position:"fixed", inset:0, background:"rgba(26,22,18,0.7)", backdropFilter:"blur(6px)",
      display:"flex", alignItems:"center", justifyContent:"center", zIndex:2000, padding:20,
    }}>
      <div className="fade-up" style={{
        background:T.surface, border:`1px solid ${T.border}`, borderRadius:22,
        padding:40, maxWidth:440, width:"100%", textAlign:"center",
        boxShadow:"0 32px 80px rgba(0,0,0,0.18)",
      }}>
        <Logo size={28} />
        <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:26, fontWeight:900, color:T.ink, marginTop:20, marginBottom:8 }}>
          Where are you based?
        </h2>
        <p style={{ color:T.inkMuted, fontSize:14, marginBottom:32, lineHeight:1.6 }}>
          We'll tailor currency, spelling, salary ranges,<br />and job market advice to your location.
        </p>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
          {Object.values(REGIONS).map(r => (
            <button key={r.code} onClick={() => onSelect(r.code)} style={{
              padding:"22px 16px", borderRadius:14, border:`2px solid ${T.border}`,
              background:T.surfaceAlt, cursor:"pointer", transition:"all .18s",
              fontFamily:"'IBM Plex Sans',sans-serif", textAlign:"center",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = T.accent; e.currentTarget.style.background = `${T.accent}08`; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = T.surfaceAlt; e.currentTarget.style.transform = ""; }}
            >
              <div style={{ fontSize:38, marginBottom:10 }}>{r.flag}</div>
              <div style={{ fontWeight:700, fontSize:16, color:T.ink, marginBottom:3 }}>{r.label}</div>
              <div style={{ fontSize:12, color:T.inkMuted }}>{r.currency} · {r.docWord}s · {r.short} job boards</div>
            </button>
          ))}
        </div>
        <p style={{ fontSize:11, color:T.inkMuted, marginTop:20 }}>You can switch region anytime from the top nav.</p>
      </div>
    </div>
  );
}

// ─── REGION TOGGLE (used in nav bars) ─────────────────────────────────────────
function RegionToggle({ region, onChange }) {
  const other = region === "uk" ? REGIONS.us : REGIONS.uk;
  return (
    <button onClick={() => onChange(other.code)} style={{
      display:"flex", alignItems:"center", gap:6, padding:"6px 12px",
      borderRadius:8, border:`1.5px solid ${T.border}`, background:"transparent",
      cursor:"pointer", fontFamily:"'IBM Plex Sans',sans-serif", fontSize:12,
      fontWeight:600, color:T.inkMuted, transition:"all .15s",
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor=T.accent; e.currentTarget.style.color=T.accent; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor=T.border; e.currentTarget.style.color=T.inkMuted; }}
      title={`Switch to ${other.label}`}
    >
      <span style={{ fontSize:16 }}>{REGIONS[region].flag}</span>
      <span>{REGIONS[region].short}</span>
      <span style={{ fontSize:10, opacity:0.5 }}>⇄</span>
      <span style={{ fontSize:16 }}>{other.flag}</span>
    </button>
  );
}

function LandingPage({ onLogin, onRegister, region, onRegionChange }) {
  const R = REGIONS[region] || REGIONS.uk;
  return (
    <div style={{ background:T.bg, minHeight:"100vh" }}>
      {/* NAV */}
      <nav style={{
        padding:"18px 48px", display:"flex", alignItems:"center", justifyContent:"space-between",
        borderBottom:`1px solid ${T.border}`, background:T.surface,
        position:"sticky", top:0, zIndex:100,
      }}>
        <Logo />
        <div style={{ display:"flex", gap:10, alignItems:"center" }}>
          <RegionToggle region={region} onChange={onRegionChange} />
          <Btn variant="ghost" size="sm" onClick={onLogin}>Sign In</Btn>
          <Btn variant="primary" size="sm" onClick={onRegister}>Start Free →</Btn>
        </div>
      </nav>

      {/* HERO */}
      <section style={{ maxWidth:1000, margin:"0 auto", padding:"90px 48px 60px", display:"grid", gridTemplateColumns:"1fr 420px", gap:60, alignItems:"center" }}>
        <div>
          <Tag colour={T.sage}>✦ {R.flag} {R.tagline}</Tag>
          <h1 style={{
            fontFamily:"'Playfair Display',serif", fontSize:"clamp(42px,5vw,68px)",
            fontWeight:900, lineHeight:1.05, marginTop:20, marginBottom:24, color:T.ink,
          }}>
            Your career,<br />
            <span style={{ color:T.accent, fontStyle:"italic" }}>precisely</span><br />
            engineered.
          </h1>
          <p style={{ fontSize:17, color:T.inkLight, lineHeight:1.75, maxWidth:460, marginBottom:36 }}>
            {R.heroDesc}
          </p>
          <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
            <Btn onClick={onRegister} size="lg">Get started free →</Btn>
            <Btn variant="ghost" size="lg" onClick={onLogin}>Sign in</Btn>
          </div>
          <div style={{ marginTop:18, fontSize:13, color:T.inkMuted }}>No card required · Free plan available · Cancel anytime</div>
        </div>

        {/* Live preview card */}
        <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:18, padding:28, boxShadow:"0 16px 48px rgba(0,0,0,0.08)" }}>
          <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:18 }}>Live Match Preview</div>
          <div style={{ display:"flex", justifyContent:"center", marginBottom:20 }}>
            <MatchDial score={82} />
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {[
              { label:"TypeScript", match:true },
              { label:"React / State management", match:true },
              { label:"GraphQL", match:false },
              { label:"CI/CD pipelines", match:true },
            ].map((kw, i) => (
              <div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 12px", borderRadius:8, background:T.surfaceAlt, fontSize:13 }}>
                <span style={{ color:T.inkLight }}>{kw.label}</span>
                <span style={{ color: kw.match ? T.sage : T.danger, fontSize:16 }}>{kw.match ? "✓" : "✗"}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop:16, padding:"10px 14px", background:`${T.sage}12`, border:`1px solid ${T.sage}33`, borderRadius:8, fontSize:12, color:T.sage }}>
            💡 Add "GraphQL" to lift your score to 91
          </div>
        </div>
      </section>

      {/* WHAT MAKES US DIFFERENT */}
      <section style={{ background:T.ink, padding:"80px 48px", margin:"0" }}>
        <div style={{ maxWidth:1000, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:52 }}>
            <div style={{ fontFamily:"'Playfair Display',serif", fontSize:13, color:T.accent, marginBottom:14, letterSpacing:"0.1em", textTransform:"uppercase" }}>What sets us apart</div>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:40, fontWeight:900, color:"#F5F0E8", lineHeight:1.1 }}>
              Features you won't<br /><span style={{ fontStyle:"italic", color:T.accentLight }}>find anywhere else</span>
            </h2>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(260px,1fr))", gap:20 }}>
            {[
              { icon:"⚡", title:"Live Match Dial", tag:"Unique", color:T.accent,
                desc:"See your CV-to-job-description match score update in real time as you type. Not after — during." },
              { icon:"🎭", title:"Tone Persona Engine", tag:"Exclusive", color:"#8B5CF6",
                desc:"Pick Ambitious, Measured, Creative, or Executive. Every word in your output shifts to match your chosen professional voice." },
              { icon:"💬", title:"Rejection Analyser", tag:"New", color:T.sage,
                desc:"Paste a rejection email. AI deconstructs why you were passed over and gives you a specific action plan — not platitudes." },
              { icon:"💰", title:"Salary Negotiation Coach", tag:"Unique", color:T.gold,
                desc:"Simulate real negotiation conversations with an AI counterpart before the call. Know exactly what to say at every pushback." },
              { icon:"📄", title:"CV Optimiser", tag:"Core", color:T.indigo,
                desc:"ATS-optimised CV rewriting with keyword injection, quantified achievements, and recruiter-tested formatting." },
              { icon:"🎯", title:"Interview Simulator", tag:"Core", color:T.accentLight,
                desc:"Role-specific questions with AI coaching feedback on your practice answers, in real time." },
            ].map((f,i) => (
              <div key={i} style={{
                background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)",
                borderRadius:14, padding:24, transition:"background .2s",
              }}
                onMouseEnter={e => e.currentTarget.style.background="rgba(255,255,255,0.07)"}
                onMouseLeave={e => e.currentTarget.style.background="rgba(255,255,255,0.04)"}
              >
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:14 }}>
                  <span style={{ fontSize:28 }}>{f.icon}</span>
                  <Tag colour={f.colour}>{f.tag}</Tag>
                </div>
                <h3 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:18, color:"#F5F0E8", marginBottom:10 }}>{f.title}</h3>
                <p style={{ fontSize:13.5, color:"rgba(245,240,232,0.6)", lineHeight:1.65 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section style={{ maxWidth:1000, margin:"0 auto", padding:"80px 48px" }}>
        <div style={{ textAlign:"center", marginBottom:52 }}>
          <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:40, fontWeight:900, color:T.ink }}>Honest, simple pricing</h2>
          <p style={{ color:T.inkMuted, marginTop:10, fontSize:16 }}>No hidden fees. No "contact us for pricing."</p>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20 }}>
          {Object.values(PLANS).map(plan => (
            <div key={plan.id} style={{
              background: plan.id==="pro" ? T.ink : T.surface,
              border:`2px solid ${plan.id==="pro" ? T.accent : T.border}`,
              borderRadius:16, padding:28, position:"relative",
              boxShadow: plan.id==="pro" ? "0 16px 48px rgba(0,0,0,0.12)" : "none",
            }}>
              {plan.id==="pro" && (
                <div style={{ position:"absolute", top:-13, left:"50%", transform:"translateX(-50%)",
                  background:T.accent, color:"#fff", padding:"4px 16px", borderRadius:100, fontSize:11, fontWeight:700, whiteSpace:"nowrap" }}>
                  ★ Most Popular
                </div>
              )}
              <Tag colour={plan.colour}>{plan.tag}</Tag>
              <div style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:22, color: plan.id==="pro" ? "#F5F0E8" : T.ink, marginTop:14 }}>{plan.name}</div>
              <div style={{ margin:"16px 0 24px" }}>
                <span style={{ fontFamily:"'Playfair Display',serif", fontSize:44, fontWeight:900, color: plan.id==="pro" ? "#F5F0E8" : T.ink }}>{R.currency}{R.planPrices[plan.id]}</span>
                {plan.price > 0 && <span style={{ fontSize:14, color: plan.id==="pro" ? "rgba(245,240,232,0.5)" : T.inkMuted }}>/mo</span>}
              </div>
              <ul style={{ listStyle:"none", display:"flex", flexDirection:"column", gap:9, marginBottom:28 }}>
                {plan.features.map((f,i) => (
                  <li key={i} style={{ fontSize:13.5, color: plan.id==="pro" ? "rgba(245,240,232,0.75)" : T.inkLight, display:"flex", gap:9, alignItems:"flex-start" }}>
                    <span style={{ color: plan.id==="pro" ? T.accentLight : T.sage, flexShrink:0, marginTop:1 }}>✓</span>{f}
                  </li>
                ))}
              </ul>
              <Btn variant={plan.id==="pro" ? "primary" : "outline"} full onClick={onRegister}>
                {plan.price===0 ? "Start free" : `Get ${plan.name}`}
              </Btn>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background:T.surfaceAlt, borderTop:`1px solid ${T.border}`, padding:"32px 48px", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:12 }}>
        <Logo size={20} />
        <span style={{ fontSize:13, color:T.inkMuted }}>© 2026 HireIQ UK · All rights reserved · Registered in England & Wales</span>
        <span style={{ fontSize:13, color:T.inkMuted }}>Privacy · Terms · Support</span>
      </footer>
    </div>
  );
}

// ─── AUTH MODAL ───────────────────────────────────────────────────────────────
function AuthModal({ mode, onClose, onAuth }) {
  const [form, setForm] = useState({ name:"", email:"", password:"", plan:"free" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handle = async () => {
    if (!form.email || !form.password) { setError("Please fill all fields"); return; }
    if (mode==="register" && !form.name) { setError("Name is required"); return; }
    setLoading(true); setError("");
    await sleep(700);
    setLoading(false);
    onAuth({ id:Date.now(), name:form.name||"Demo User", email:form.email, plan:form.plan, isAdmin:form.email.includes("admin") });
  };

  return (
    <Modal open onClose={onClose} title={mode==="login" ? "Welcome back" : "Create your account"}>
      <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
        {error && (
          <div style={{ background:`${T.danger}12`, border:`1px solid ${T.danger}44`, borderRadius:8, padding:"10px 14px", fontSize:13, color:T.danger }}>{error}</div>
        )}
        {mode==="register" && <Input label="Full Name" value={form.name} onChange={v=>setForm(p=>({...p,name:v}))} placeholder="Jane Smith" />}
        <Input label="Email" value={form.email} onChange={v=>setForm(p=>({...p,email:v}))} placeholder="you@example.com" type="email" />
        <Input label="Password" value={form.password} onChange={v=>setForm(p=>({...p,password:v}))} placeholder="••••••••" type="password" />
        {mode==="register" && (
          <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
            <label style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em" }}>Plan</label>
            <select value={form.plan} onChange={e=>setForm(p=>({...p,plan:e.target.value}))} style={{
              background:T.surfaceAlt, border:`1.5px solid ${T.border}`, borderRadius:9,
              padding:"10px 14px", color:T.ink, fontSize:14, fontFamily:"'IBM Plex Sans',sans-serif",
            }}>
              {Object.values(PLANS).map(p=><option key={p.id} value={p.id}>{p.name} — ${p.price}/mo</option>)}
            </select>
          </div>
        )}
        <Btn onClick={handle} loading={loading} full style={{ marginTop:4 }}>
          {mode==="login" ? "Sign In" : "Create Account"}
        </Btn>
        <div style={{ textAlign:"center", fontSize:13, color:T.inkMuted }}>
          <span style={{ color:T.accent, cursor:"pointer", fontWeight:500 }}
            onClick={()=>onAuth({id:99,name:"Admin",email:"admin@hireiq.co.uk",plan:"exec",isAdmin:true})}>
            → Demo: enter as admin
          </span>
        </div>
      </div>
    </Modal>
  );
}

// ─── DASHBOARD SHELL ─────────────────────────────────────────────────────────
function Shell({ user, onLogout, children, page, setPage, region, onRegionChange }) {
  const [collapsed, setCollapsed] = useState(false);
  const W = collapsed ? 56 : 210;

  const Rn = REGIONS[region] || REGIONS.uk;
  const nav = [
    { id:"home",      icon:"⬛", label:"Overview" },
    { id:"cv",        icon:"📄", label:`${Rn.docWord} Optimiser` },
    { id:"cover",     icon:"✍️", label:"Cover Letter" },
    { id:"interview", icon:"🎯", label:"Interview Prep" },
    { id:"rejection", icon:"💬", label:"Rejection Lab" },
    { id:"salary",    icon:"💰", label:"Salary Coach" },
    { id:"library",   icon:"📚", label:`${Rn.docWord} Library` },
    { id:"history",   icon:"📁", label:"History" },
    { id:"billing",   icon:"💳", label:"Billing" },
    ...(user.isAdmin ? [{ id:"admin", icon:"⚙️", label:"Admin" }] : []),
  ];

  return (
    <div style={{ display:"flex", height:"100vh", overflow:"hidden", background:T.bg }}>
      {/* Sidebar */}
      <aside style={{
        width:W, background:T.surface, borderRight:`1px solid ${T.border}`,
        display:"flex", flexDirection:"column", flexShrink:0, overflowY:"auto",
        transition:"width .22s cubic-bezier(.4,0,.2,1)", overflowX:"hidden",
      }}>
        {/* Logo + toggle */}
        <div style={{
          padding: collapsed ? "14px 0" : "14px 12px",
          borderBottom:`1px solid ${T.border}`,
          display:"flex", alignItems:"center",
          justifyContent: collapsed ? "center" : "space-between",
          flexShrink:0,
        }}>
          {!collapsed && <Logo size={20} />}
          <div style={{ display:"flex", gap:6, alignItems:"center" }}>
            {!collapsed && <RegionToggle region={region} onChange={onRegionChange} />}
          <button
            onClick={()=>setCollapsed(c=>!c)}
            title={collapsed ? "Expand" : "Collapse"}
            style={{
              background:"none", border:`1px solid ${T.border}`, borderRadius:7,
              width:28, height:28, cursor:"pointer", display:"flex",
              alignItems:"center", justifyContent:"center",
              color:T.inkMuted, fontSize:16, flexShrink:0, lineHeight:1,
              transition:"background .15s",
            }}
            onMouseEnter={e=>e.currentTarget.style.background=T.surfaceAlt}
            onMouseLeave={e=>e.currentTarget.style.background="none"}
          >{collapsed ? "›" : "‹"}</button>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:"8px 5px", display:"flex", flexDirection:"column", gap:2 }}>
          {nav.map(item => (
            <button
              key={item.id}
              onClick={()=>setPage(item.id)}
              title={collapsed ? item.label : undefined}
              style={{
                display:"flex", alignItems:"center",
                gap: collapsed ? 0 : 10,
                padding: collapsed ? "11px 0" : "9px 10px",
                justifyContent: collapsed ? "center" : "flex-start",
                borderRadius:9, border:"none", cursor:"pointer", width:"100%",
                background: page===item.id ? `${T.accent}15` : "transparent",
                color: page===item.id ? T.accent : T.inkMuted,
                fontFamily:"'IBM Plex Sans',sans-serif", fontSize:13.5,
                fontWeight: page===item.id ? 600 : 400, transition:"all .12s",
                borderLeft: collapsed ? "none" : `2px solid ${page===item.id ? T.accent : "transparent"}`,
                outline:"none",
              }}
            >
              <span style={{ fontSize:17, flexShrink:0 }}>{item.icon}</span>
              {!collapsed && (
                <span style={{ whiteSpace:"nowrap", overflow:"hidden" }}>{item.label}</span>
              )}
            </button>
          ))}
        </nav>

        {/* User footer */}
        <div style={{
          padding: collapsed ? "10px 5px" : "12px 12px",
          borderTop:`1px solid ${T.border}`, flexShrink:0,
        }}>
          {collapsed ? (
            <button onClick={onLogout} title="Sign Out" style={{
              background:"none", border:`1px solid ${T.border}`, borderRadius:7,
              width:36, height:36, cursor:"pointer", display:"flex",
              alignItems:"center", justifyContent:"center", fontSize:16,
              margin:"0 auto", color:T.inkMuted,
            }}>↩</button>
          ) : (
            <>
              <div style={{ fontSize:13, color:T.ink, fontWeight:600, marginBottom:3,
                whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{user.name}</div>
              <div style={{ marginBottom:10 }}>
                <Tag colour={PLANS[user.plan]?.colour||T.inkMuted}>{PLANS[user.plan]?.name}</Tag>
              </div>
              <Btn variant="ghost" size="sm" onClick={onLogout} full>Sign Out</Btn>
            </>
          )}
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex:1, overflowY:"auto", padding:"36px 40px", minWidth:0 }}>
        <div className="fade-up">{children}</div>
      </main>
    </div>
  );
}

// ─── OVERVIEW ─────────────────────────────────────────────────────────────────
function Overview({ user, setPage, region = 'uk' }) {
  const R = REGIONS[region] || REGIONS.uk;
  return (
    <div>
      <div style={{ marginBottom:32 }}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:32, fontWeight:900, color:T.ink }}>
          Good morning, {user.name.split(" ")[0]}
        </h1>
        <p style={{ color:T.inkMuted, marginTop:6, fontSize:15 }}>Your career intelligence dashboard</p>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:28 }}>
        <StatCard label={`${R.docPlural} Optimised`} value="7"   sub="+2 this week"       icon="📄" colour={T.accent} />
        <StatCard label="Cover Letters" value="12"  sub="+5 this week"       icon="✍️" colour={T.sage} />
        <StatCard label="Best ATS Score" value="91%" sub="↑ 14% improvement" icon="⚡" colour={T.indigo} />
        <StatCard label="Rejections Decoded" value="4" sub="2 turned to offers" icon="💬" colour={T.gold} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        <Card>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:18, marginBottom:18, color:T.ink }}>Quick Actions</h3>
          {[
            { icon:"📄", label:"Optimise my CV",           sub:"Match to a job description",      page:"cv",        color:T.accent },
            { icon:"✍️", label:"Write a cover letter",      sub:"Choose your tone persona",        page:"cover",     color:T.sage },
            { icon:"💬", label:"Decode a rejection",        sub:"Turn a no into your next yes",    page:"rejection", color:T.gold },
            { icon:"💰", label:"Prep salary negotiation",   sub:"Simulate the conversation",       page:"salary",    color:T.indigo },
          ].map(a=>(
            <button key={a.page} onClick={()=>setPage(a.page)} style={{
              display:"flex", alignItems:"center", gap:14, padding:"13px 14px", width:"100%",
              background:T.surfaceAlt, border:`1px solid ${T.border}`, borderRadius:10,
              cursor:"pointer", textAlign:"left", marginBottom:8, transition:"borderColor .15s",
            }}
              onMouseEnter={e=>e.currentTarget.style.borderColor=a.colour}
              onMouseLeave={e=>e.currentTarget.style.borderColor=T.border}
            >
              <span style={{ fontSize:20, width:28, textAlign:"center" }}>{a.icon}</span>
              <div>
                <div style={{ fontSize:14, fontWeight:600, color:T.ink }}>{a.label}</div>
                <div style={{ fontSize:12, color:T.inkMuted, marginTop:1 }}>{a.sub}</div>
              </div>
              <span style={{ marginLeft:"auto", color:T.inkMuted, fontSize:16 }}>→</span>
            </button>
          ))}
        </Card>

        <Card>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:18, marginBottom:18, color:T.ink }}>Your Plan</h3>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:18, padding:"14px 16px", background:`${PLANS[user.plan]?.colour||T.accent}10`, borderRadius:10, border:`1px solid ${PLANS[user.plan]?.colour||T.accent}30` }}>
            <span style={{ fontSize:28 }}>{user.plan==="exec"?"🏛️":user.plan==="pro"?"⚡":"🌱"}</span>
            <div>
              <div style={{ fontWeight:700, color:T.ink }}>{PLANS[user.plan]?.name} Plan</div>
              <div style={{ fontSize:13, color:T.inkMuted }}>${PLANS[user.plan]?.price}/month</div>
            </div>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:7, marginBottom:20 }}>
            {PLANS[user.plan]?.features.map((f,i)=>(
              <div key={i} style={{ fontSize:13, color:T.inkLight, display:"flex", gap:8 }}><span style={{ color:T.sage }}>✓</span>{f}</div>
            ))}
          </div>
          {user.plan!=="exec" && <Btn variant="primary" full size="sm" onClick={()=>setPage("billing")}>Upgrade Plan →</Btn>}
        </Card>
      </div>
    </div>
  );
}


// ─── JD INPUT (URL fetch or paste) ───────────────────────────────────────────
function JDInput({ value, onChange }) {
  const [mode, setMode]       = useState(value && !value.startsWith("http") ? "paste" : "url");
  const [url, setUrl]         = useState("");
  const [fetching, setFetching] = useState(false);
  const [fetchDone, setFetchDone] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [jobTitle, setJobTitle] = useState("");

  const fetchJob = async () => {
    if (!url.trim()) return;
    setFetching(true); setFetchError(""); setFetchDone(false); setJobTitle(""); onChange("");
    try {
      // Use Claude to fetch and parse the job page via web search tool
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: "You are a job description parser. When given a job listing URL, use web search to fetch its content and extract the full job description. Return ONLY the job description text, cleanly formatted. Start with the job title on the first line, then company, then location, then the full description. Do not add any commentary.",
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          messages: [{ role: "user", content: `Please fetch and extract the full job description from this URL: ${url}` }],
        }),
      });
      const data = await res.json();
      const text = data.content?.filter(b => b.type === "text").map(b => b.text).join("") || "";
      if (text.length > 100) {
        onChange(text);
        // Extract job title (first line)
        const firstLine = text.split("\n")[0].trim();
        setJobTitle(firstLine);
        setFetchDone(true);
      } else {
        setFetchError("Couldn't extract the job description. Try pasting it instead.");
      }
    } catch (e) {
      setFetchError("Failed to fetch. Check the URL or paste the description instead.");
    }
    setFetching(false);
  };

  const reset = () => {
    setUrl(""); setFetchDone(false); setFetchError(""); setJobTitle(""); onChange("");
  };

  return (
    <div>
      {/* Mode toggle */}
      <div style={{ display:"flex", gap:6, marginBottom:14 }}>
        {[
          { id:"url",   label:"🔗 Drop a Job Link" },
          { id:"paste", label:"✏️ Paste Text" },
        ].map(m => (
          <button key={m.id} onClick={() => { setMode(m.id); reset(); }} style={{
            padding:"6px 14px", borderRadius:7, fontSize:12, fontWeight:600,
            cursor:"pointer", fontFamily:"'IBM Plex Sans',sans-serif",
            border:`1.5px solid ${mode===m.id ? T.accent : T.border}`,
            background: mode===m.id ? `${T.accent}12` : "transparent",
            color: mode===m.id ? T.accent : T.inkMuted,
          }}>{m.label}</button>
        ))}
      </div>

      {mode === "url" ? (
        <>
          {fetchDone ? (
            /* Success state */
            <div style={{
              border:`2px solid ${T.sage}`, borderRadius:12, padding:"18px 20px",
              background:`${T.sage}08`, display:"flex", flexDirection:"column", gap:10,
            }}>
              <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                <span style={{ fontSize:22 }}>✅</span>
                <div>
                  <div style={{ fontSize:13, fontWeight:600, color:T.sage }}>Job fetched successfully</div>
                  {jobTitle && <div style={{ fontSize:12, color:T.inkMuted, marginTop:2 }}>{jobTitle}</div>}
                </div>
                <Btn variant="ghost" size="sm" style={{ marginLeft:"auto" }} onClick={reset}>↩ New URL</Btn>
              </div>
              {/* Compact preview */}
              <div style={{
                background:T.surface, borderRadius:8, padding:"10px 12px",
                fontSize:11, fontFamily:"'IBM Plex Mono',monospace", color:T.inkLight,
                lineHeight:1.6, maxHeight:100, overflowY:"auto", border:`1px solid ${T.border}`,
              }}>{value.slice(0, 350)}…</div>
            </div>
          ) : (
            /* URL input state */
            <div style={{
              border:`2px dashed ${fetching ? T.accent : T.border}`,
              borderRadius:12, padding:"24px 20px", background:T.surfaceAlt,
              transition:"all .2s",
            }}>
              {fetching ? (
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:12, textAlign:"center" }}>
                  <span className="spinner" style={{ width:26, height:26, borderWidth:3 }} />
                  <div style={{ fontSize:14, fontWeight:600, color:T.accent }}>Fetching job description…</div>
                  <div style={{ display:"flex", flexDirection:"column", gap:5, width:"100%", maxWidth:260 }}>
                    {["Visiting job listing page","Extracting role details","Parsing requirements & skills","Building job profile"].map((step, i) => (
                      <div key={i} style={{ display:"flex", alignItems:"center", gap:8, fontSize:12, color:T.inkMuted, animation:`fadeUp .3s ease ${i*0.12}s both` }}>
                        <span style={{ width:5, height:5, borderRadius:"50%", background:T.accent, flexShrink:0, animation:"pulse 1s infinite" }} />
                        {step}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ fontSize:13, fontWeight:600, color:T.ink, marginBottom:4, textAlign:"center" }}>🔗 Paste a job listing URL</div>
                  <div style={{ fontSize:12, color:T.inkMuted, marginBottom:14, textAlign:"center" }}>Works with LinkedIn, Indeed, {region === 'uk' ? 'Reed, Totaljobs, ' : 'Dice, ZipRecruiter, '}Glassdoor, company career pages</div>
                  <div style={{ display:"flex", gap:8 }}>
                    <input
                      value={url}
                      onChange={e => setUrl(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && fetchJob()}
                      placeholder="https://www.linkedin.com/jobs/view/..."
                      style={{
                        flex:1, background:T.surface, border:`1.5px solid ${T.border}`, borderRadius:9,
                        padding:"10px 14px", color:T.ink, fontSize:13, outline:"none",
                        fontFamily:"'IBM Plex Sans',sans-serif", transition:"border .15s",
                      }}
                      onFocus={e => e.target.style.borderColor = T.accent}
                      onBlur={e => e.target.style.borderColor = T.border}
                    />
                    <Btn onClick={fetchJob} disabled={!url.trim()}>Fetch →</Btn>
                  </div>
                  {fetchError && (
                    <div style={{ marginTop:10, fontSize:12, color:T.danger, padding:"8px 12px", background:`${T.danger}10`, borderRadius:8, border:`1px solid ${T.danger}33` }}>
                      ⚠️ {fetchError}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </>
      ) : (
        <Textarea value={value} onChange={onChange} rows={12} placeholder="Paste the full job description here..." />
      )}
    </div>
  );
}

// ─── CV OPTIMISER (with live match dial) ─────────────────────────────────────
function CVOptimiser({ region = 'uk' }) {
  const R = REGIONS[region] || REGIONS.uk;
  const [cv, setCv]           = useState(R.sampleCV);
  const [jd, setJd]           = useState(R.sampleJD);
  const [persona, setPersona] = useState("measured");
  const [result, setResult]   = useState("");
  const [loading, setLoading] = useState(false);
  const [ats, setAts]         = useState(null);
  const [tab, setTab]         = useState("input");

  // Upload states
  const [uploadMode, setUploadMode]     = useState("upload"); // "upload" | "paste"
  const [fileName, setFileName]         = useState("");
  const [scanning, setScanning]         = useState(false);
  const [scanDone, setScanDone]         = useState(false);
  const [scanSummary, setScanSummary]   = useState("");
  const fileInputRef = React.useRef(null);

  const score = scoreMatch(cv, jd);

  // Read file as base64 (for PDFs) or text (for txt/docx fallback)
  const handleFile = async (file) => {
    if (!file) return;
    setFileName(file.name);
    setScanning(true);
    setScanDone(false);
    setScanSummary("");
    setCv("");

    const ext = file.name.split(".").pop().toLowerCase();

    if (ext === "pdf") {
      // Read as base64 and send to Claude vision
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target.result.split(",")[1];
        try {
          const res = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              model: "claude-sonnet-4-20250514",
              max_tokens: 1000,
              system: "You are a CV parser. Extract the full text content of this CV clearly and completely, preserving structure. Then on a new line write SUMMARY: followed by 2 sentences describing the candidate's profile.",
              messages: [{
                role: "user",
                content: [{
                  type: "document",
                  source: { type: "base64", media_type: "application/pdf", data: base64 }
                }, {
                  type: "text",
                  text: "Extract the full CV text and provide a SUMMARY of this candidate."
                }]
              }]
            }),
          });
          const data = await res.json();
          const text = data.content?.map(b => b.text || "").join("") || "";
          const summaryMatch = text.match(/SUMMARY:\s*(.+)/s);
          const summary = summaryMatch ? summaryMatch[1].trim().split("\n")[0] : "";
          const cvText = text.replace(/SUMMARY:.*$/s, "").trim();
          setCv(cvText);
          setScanSummary(summary);
          setScanDone(true);
        } catch {
          setCv(R.sampleCV);
          setScanSummary("Could not parse PDF — sample CV loaded instead.");
          setScanDone(true);
        }
        setScanning(false);
      };
      reader.readAsDataURL(file);
    } else {
      // Plain text / docx fallback — read as text
      const reader = new FileReader();
      reader.onload = async (e) => {
        const raw = e.target.result;
        try {
          const res = await callClaude(
            `Extract and clean the CV text from this file content, preserving all structure. Then write SUMMARY: followed by 2 sentences about the candidate.\n\n${raw.slice(0, 4000)}`,
            "You are a CV parser. Return extracted CV text then SUMMARY:."
          );
          const summaryMatch = res.match(/SUMMARY:\s*(.+)/s);
          const summary = summaryMatch ? summaryMatch[1].trim().split("\n")[0] : "";
          const cvText = res.replace(/SUMMARY:.*$/s, "").trim();
          setCv(cvText || raw);
          setScanSummary(summary);
          setScanDone(true);
        } catch {
          setCv(raw);
          setScanDone(true);
        }
        setScanning(false);
      };
      reader.readAsText(file);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const optimise = async () => {
    setLoading(true); setResult(""); setAts(null); setTab("output");
    const p = PERSONAS.find(p => p.id === persona);
    try {
      const res = await callClaude(
        `Rewrite this CV for the job description below.\n\nVoice/Persona: ${p.label} — ${p.desc}\nThis tone must be evident throughout the entire rewrite.\n\nCV:\n${cv}\n\nJob Description:\n${jd}\n\nDeliver:\n1. The fully rewritten CV in ${p.label} voice\n2. A line "ATS SCORE: X/100"\n3. Three bullet improvements made`,
        "You are a senior executive career coach. Produce authentic, compelling CVs that reflect the requested professional persona."
      );
      const m = res.match(/ATS SCORE:\s*(\d+)/i);
      if (m) setAts(parseInt(m[1]));
      setResult(res);
    } catch { setResult("Error generating. Please try again."); }
    setLoading(false);
  };

  const exportPDF = () => {
    const w = window.open("", "_blank");
    w.document.write(`<html><head><title>CV — HireIQ UK</title><style>body{font-family:Georgia,serif;max-width:800px;margin:48px auto;padding:20px;line-height:1.7;color:#1A1612}pre{white-space:pre-wrap;font-family:inherit}</style></head><body><pre>${result}</pre></body></html>`);
    w.document.close(); w.print();
  };

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:900, color:T.ink }}>{R.docWord} Optimiser</h1>
        <p style={{ color:T.inkMuted, marginTop:4 }}>Upload or paste · Real-time matching · Tone persona · ATS scoring</p>
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:20 }}>
        {["input","output"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding:"7px 18px", borderRadius:8, border:`1.5px solid ${tab===t ? T.accent : T.border}`,
            background: tab===t ? T.accent : "transparent", color: tab===t ? "#fff" : T.inkMuted,
            fontFamily:"'IBM Plex Sans',sans-serif", fontSize:13, fontWeight:500, cursor:"pointer",
          }}>{t === "input" ? "📝 Input" : "✨ Output"}</button>
        ))}
      </div>

      {tab === "input" ? (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
          {/* Left column: CV input */}
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            <Card>
              {/* Upload / Paste toggle */}
              <div style={{ display:"flex", gap:6, marginBottom:16 }}>
                {["upload","paste"].map(m => (
                  <button key={m} onClick={() => setUploadMode(m)} style={{
                    padding:"6px 16px", borderRadius:7, fontSize:12, fontWeight:600,
                    textTransform:"capitalize", cursor:"pointer",
                    border:`1.5px solid ${uploadMode===m ? T.accent : T.border}`,
                    background: uploadMode===m ? `${T.accent}12` : "transparent",
                    color: uploadMode===m ? T.accent : T.inkMuted,
                    fontFamily:"'IBM Plex Sans',sans-serif",
                  }}>{m === "upload" ? "⬆ Upload File" : "✏️ Paste Text"}</button>
                ))}
              </div>

              {uploadMode === "upload" ? (
                <>
                  {/* Drop zone */}
                  <div
                    onDragOver={e => { e.preventDefault(); e.currentTarget.style.borderColor = T.accent; e.currentTarget.style.background = `${T.accent}08`; }}
                    onDragLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = T.surfaceAlt; }}
                    onDrop={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = T.surfaceAlt; handleDrop(e); }}
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      border:`2px dashed ${scanDone ? T.sage : T.border}`,
                      borderRadius:12, padding:"32px 20px", textAlign:"center",
                      background: scanDone ? `${T.sage}08` : T.surfaceAlt,
                      cursor:"pointer", transition:"all .2s",
                    }}
                  >
                    <input ref={fileInputRef} type="file" accept=".pdf,.txt,.doc,.docx"
                      style={{ display:"none" }} onChange={e => handleFile(e.target.files[0])} />
                    {scanning ? (
                      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
                        <span className="spinner" style={{ width:28, height:28, borderWidth:3 }} />
                        <div style={{ fontSize:14, color:T.accent, fontWeight:600 }}>Scanning your CV…</div>
                        <div style={{ fontSize:12, color:T.inkMuted }}>AI is reading and extracting your experience</div>
                        {/* Animated scan steps */}
                        <div style={{ display:"flex", flexDirection:"column", gap:6, width:"100%", maxWidth:260 }}>
                          {["Parsing document structure","Extracting work history","Identifying skills & achievements","Building candidate profile"].map((step, i) => (
                            <div key={i} style={{ display:"flex", alignItems:"center", gap:8, fontSize:12, color:T.inkMuted, animation:`fadeUp .3s ease ${i*0.15}s both` }}>
                              <span style={{ width:6, height:6, borderRadius:"50%", background:T.accent, flexShrink:0, animation:"pulse 1s infinite" }} />
                              {step}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : scanDone ? (
                      <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>
                        <div style={{ fontSize:32 }}>✅</div>
                        <div style={{ fontSize:14, fontWeight:600, color:T.sage }}>CV scanned successfully</div>
                        <div style={{ fontSize:12, color:T.inkMuted }}>{fileName}</div>
                        {scanSummary && (
                          <div style={{ fontSize:12, color:T.inkLight, background:T.surface, borderRadius:8, padding:"10px 14px", textAlign:"left", marginTop:4, lineHeight:1.6 }}>
                            <strong style={{ color:T.ink }}>AI Summary:</strong> {scanSummary}
                          </div>
                        )}
                        <Btn variant="ghost" size="sm" onClick={() => { setScanDone(false); setFileName(""); setCv(""); setScanSummary(""); }}>
                          ↩ Upload different CV
                        </Btn>
                      </div>
                    ) : (
                      <>
                        <div style={{ fontSize:36, marginBottom:10 }}>📄</div>
                        <div style={{ fontSize:14, fontWeight:600, color:T.ink, marginBottom:4 }}>Drop your CV here</div>
                        <div style={{ fontSize:12, color:T.inkMuted, marginBottom:12 }}>PDF, DOC, DOCX or TXT · up to 10MB</div>
                        <Btn variant="outline" size="sm">Browse files</Btn>
                      </>
                    )}
                  </div>
                  {/* Show extracted text preview */}
                  {scanDone && cv && (
                    <div style={{ marginTop:12 }}>
                      <div style={{ fontSize:11, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:6 }}>Extracted Text Preview</div>
                      <div style={{
                        background:T.surfaceAlt, borderRadius:9, padding:"10px 12px", fontSize:11,
                        fontFamily:"'IBM Plex Mono',monospace", color:T.inkLight, lineHeight:1.6,
                        maxHeight:120, overflowY:"auto", border:`1px solid ${T.border}`,
                      }}>{cv.slice(0, 400)}…</div>
                    </div>
                  )}
                </>
              ) : (
                <Textarea label="Your Current CV" value={cv} onChange={setCv} rows={16} placeholder="Paste your CV text here..." />
              )}
            </Card>

            {/* Persona picker */}
            <Card>
              <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:10 }}>Tone Persona</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                {PERSONAS.map(p => (
                  <button key={p.id} onClick={() => setPersona(p.id)} style={{
                    padding:"10px 12px", borderRadius:9, border:`1.5px solid ${persona===p.id ? T.accent : T.border}`,
                    background: persona===p.id ? `${T.accent}10` : T.surfaceAlt,
                    textAlign:"left", cursor:"pointer", transition:"all .15s",
                  }}>
                    <div style={{ fontSize:16, marginBottom:3 }}>{p.icon}</div>
                    <div style={{ fontSize:12, fontWeight:600, color: persona===p.id ? T.accent : T.ink }}>{p.label}</div>
                    <div style={{ fontSize:11, color:T.inkMuted, lineHeight:1.4, marginTop:2 }}>{p.desc}</div>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Right column: JD + dial */}
          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            <Card>
              <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:4 }}>Job Description</div>
              <JDInput value={jd} onChange={setJd} />
            </Card>
            <Card style={{ padding:20 }}>
              <div style={{ display:"flex", alignItems:"center", gap:20, justifyContent:"space-between" }}>
                <MatchDial score={score} />
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, color:T.inkLight, marginBottom:10 }}>
                    {score>=75 ? "🟢 Strong match — optimise to seal it" :
                     score>=50 ? "🟡 Moderate match — room to improve" :
                                 "🔴 Low match — CV needs significant tailoring"}
                  </div>
                  <Btn
                    onClick={optimise}
                    loading={loading}
                    disabled={!cv.trim() || scanning}
                    full
                  >
                    ✨ Optimise with {PERSONAS.find(p=>p.id===persona)?.label} Voice
                  </Btn>
                  {!cv.trim() && !scanning && (
                    <div style={{ fontSize:12, color:T.inkMuted, marginTop:8, textAlign:"center" }}>
                      Upload or paste your CV first
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </div>
        </div>
      ) : (
        <Card>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
            <h3 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:18, color:T.ink }}>Optimised CV</h3>
            <div style={{ display:"flex", gap:10, alignItems:"center" }}>
              {ats !== null && (
                <div style={{ padding:"6px 14px", borderRadius:8, fontSize:13, fontWeight:600,
                  background:`${ats>=80 ? T.sage : T.warn}15`, color:ats>=80 ? T.sage : T.warn,
                  border:`1px solid ${ats>=80 ? T.sage : T.warn}44` }}>
                  ATS {ats}/100
                </div>
              )}
              {result && <Btn variant="secondary" size="sm" onClick={exportPDF}>📥 Export PDF</Btn>}
              <Btn variant="ghost" size="sm" onClick={() => setTab("input")}>← Edit</Btn>
            </div>
          </div>
          {!result && !loading && (
            <div style={{ textAlign:"center", padding:"60px 20px", color:T.inkMuted }}>
              <div style={{ fontSize:40, marginBottom:12 }}>📄</div>
              <p>Run the optimiser from the Input tab</p>
            </div>
          )}
          <AIOutput content={result} loading={loading} label="AI-Optimised CV" />
        </Card>
      )}
    </div>
  );
}

// ─── COVER LETTER ─────────────────────────────────────────────────────────────
function CoverLetter({ region = 'uk' }) {
  const R = REGIONS[region] || REGIONS.uk;
  const [jd, setJd]         = useState(R.sampleJD);
  const [cv, setCv]         = useState(R.sampleCV);
  const [persona, setPersona] = useState("ambitious");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true); setResult("");
    const p = PERSONAS.find(x=>x.id===persona);
    try {
      const res = await callClaude(
        `Write a compelling cover letter.\n\nPersona/Voice: ${p.label} — ${p.desc}\n\nBackground:\n${cv}\n\nJob:\n${jd}\n\n3–4 paragraphs. Hook opening, relevant achievements, strong close. The persona voice must be unmistakable.`,
        "You are a master cover letter writer. Each letter is distinctive, authentic, and persona-consistent."
      );
      setResult(res);
    } catch { setResult("Error generating. Please try again."); }
    setLoading(false);
  };

  const exportPDF = () => {
    const w = window.open("","_blank");
    w.document.write(`<html><head><title>Cover Letter</title><style>body{font-family:Georgia,serif;max-width:680px;margin:60px auto;padding:20px;line-height:1.9;font-size:15px;color:#1A1612}pre{white-space:pre-wrap;font-family:inherit}</style></head><body><pre>${result}</pre></body></html>`);
    w.document.close(); w.print();
  };

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:900, color:T.ink }}>Cover Letter Generator</h1>
        <p style={{ color:T.inkMuted, marginTop:4 }}>Persona-driven · Tailored per role · Not templated</p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <Card>
            <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:4 }}>Job Description</div>
            <JDInput value={jd} onChange={setJd} />
          </Card>
          <Card>
            <Textarea label="Your Background (CV excerpt)" value={cv} onChange={setCv} rows={5} placeholder="Key experience to draw from..." />
          </Card>
          <Card>
            <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:12 }}>Choose Persona</div>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:16 }}>
              {PERSONAS.map(p=>(
                <button key={p.id} onClick={()=>setPersona(p.id)} style={{
                  padding:"7px 14px", borderRadius:8, border:`1.5px solid ${persona===p.id?T.accent:T.border}`,
                  background: persona===p.id ? T.accent : "transparent",
                  color: persona===p.id ? "#fff" : T.inkMuted,
                  fontFamily:"'IBM Plex Sans',sans-serif", fontSize:12, fontWeight:500, cursor:"pointer",
                }}>{p.icon} {p.label}</button>
              ))}
            </div>
            <Btn onClick={generate} loading={loading} full>✍️ Write {PERSONAS.find(p=>p.id===persona)?.label} Cover Letter</Btn>
          </Card>
        </div>

        <Card>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
            <h3 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:18, color:T.ink }}>Your Letter</h3>
            {result && <Btn variant="secondary" size="sm" onClick={exportPDF}>📥 Export PDF</Btn>}
          </div>
          {!result && !loading && (
            <div style={{ textAlign:"center", padding:"80px 20px", color:T.inkMuted }}>
              <div style={{ fontSize:40, marginBottom:12 }}>✍️</div>
              <p>Choose a persona and generate your letter</p>
            </div>
          )}
          <AIOutput content={result} loading={loading} label="Generated Cover Letter" />
        </Card>
      </div>
    </div>
  );
}

// ─── INTERVIEW PREP ───────────────────────────────────────────────────────────
function InterviewPrep({ region = 'uk' }) {
  const R = REGIONS[region] || REGIONS.uk;
  const [jd, setJd]           = useState(R.sampleJD);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeQ, setActiveQ] = useState(null);
  const [answer, setAnswer]   = useState("");
  const [feedback, setFeedback] = useState("");
  const [fbLoading, setFbLoading] = useState(false);

  const generate = async () => {
    setLoading(true); setQuestions([]); setActiveQ(null);
    try {
      const res = await callClaude(
        `Generate 7 interview questions for this role. Mix: behavioral, technical, situational, values. Return JSON array only:\n[{"type":"behavioral","question":"...","tip":"..."}]\n\nJD:\n${jd}`,
        "Return only valid JSON arrays. No other text."
      );
      const parsed = JSON.parse(res.replace(/```json|```/g,"").trim());
      setQuestions(parsed);
    } catch {
      setQuestions([
        { type:"behavioral",  question:"Tell me about a time you drove a significant technical improvement.",          tip:"STAR method (used widely in UK interviews). Quantify the impact." },
        { type:"technical",   question:"How do you approach performance optimisation in a React application?",         tip:"Profiling first, then memoization, lazy loading, bundle analysis." },
        { type:"situational", question:"How would you handle a disagreement with a senior engineer on architecture?",  tip:"Show data-driven diplomacy and respect for experience." },
        { type:"values",      question:"What does \"quality\" mean to you in a fast-moving startup context?",          tip:"Balance speed with maintainability. Give an example." },
      ]);
    }
    setLoading(false);
  };

  const getFeedback = async () => {
    if (!answer.trim()) return;
    setFbLoading(true); setFeedback("");
    try {
      const q = questions[activeQ];
      const res = await callClaude(
        `Interview question: "${q.question}"\n\nCandidate answer: "${answer}"\n\nGive:\n1. What worked well\n2. What to sharpen\n3. A stronger answer structure\nBe direct and specific.`,
        "You are a senior interview coach giving brutally honest, constructive feedback."
      );
      setFeedback(res);
    } catch { setFeedback("Error getting feedback."); }
    setFbLoading(false);
  };

  const typeColor = { behavioral:T.indigo, technical:T.accent, situational:T.sage, "culture-fit":T.gold, values:T.gold };

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:900, color:T.ink }}>Interview Prep</h1>
        <p style={{ color:T.inkMuted, marginTop:4 }}>Role-specific questions · AI coaching on your answers</p>
      </div>

      {questions.length===0 ? (
        <Card style={{ maxWidth:680 }}>
          <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:4 }}>Job Description</div>
          <JDInput value={jd} onChange={setJd} />
          <div style={{ marginTop:16 }}><Btn onClick={generate} loading={loading} full disabled={!jd.trim()}>🎯 Generate Interview Questions</Btn></div>
        </Card>
      ) : (
        <div style={{ display:"grid", gridTemplateColumns:"260px 1fr", gap:20 }}>
          <div>
            <Card style={{ padding:16 }}>
              <div style={{ fontSize:11, color:T.inkMuted, textTransform:"uppercase", letterSpacing:"0.06em", marginBottom:12, fontWeight:600 }}>{questions.length} Questions</div>
              {questions.map((q,i)=>(
                <button key={i} onClick={()=>{setActiveQ(i);setAnswer("");setFeedback("");}} style={{
                  display:"block", width:"100%", textAlign:"left", padding:"10px 12px",
                  borderRadius:9, border:"none", cursor:"pointer", marginBottom:5,
                  background: activeQ===i ? `${T.accent}12` : T.surfaceAlt,
                  borderLeft:`3px solid ${activeQ===i ? T.accent : "transparent"}`, transition:"all .12s",
                }}>
                  <div style={{ fontSize:10, color:typeColor[q.type]||T.inkMuted, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:3 }}>{q.type}</div>
                  <div style={{ fontSize:12, color:T.inkLight, lineHeight:1.4 }}>{q.question.slice(0,65)}…</div>
                </button>
              ))}
              <div style={{ marginTop:10 }}>
                <Btn variant="ghost" size="sm" full onClick={()=>{setQuestions([]);setActiveQ(null);}}>← New questions</Btn>
              </div>
            </Card>
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
            {activeQ!==null && questions[activeQ] ? (
              <>
                <Card style={{ borderLeft:`4px solid ${typeColor[questions[activeQ].type]||T.accent}` }}>
                  <Tag colour={typeColor[questions[activeQ].type]||T.accent}>{questions[activeQ].type}</Tag>
                  <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:22, fontWeight:700, color:T.ink, marginTop:14, marginBottom:16, lineHeight:1.35 }}>
                    {questions[activeQ].question}
                  </h2>
                  <div style={{ background:T.surfaceAlt, borderRadius:8, padding:"10px 14px", fontSize:13, color:T.inkMuted }}>
                    💡 {questions[activeQ].tip}
                  </div>
                </Card>
                <Card>
                  <Textarea label="Practice your answer" value={answer} onChange={setAnswer} rows={7}
                    placeholder="Type your answer to practice, then get AI coaching..." />
                  <div style={{ display:"flex", justifyContent:"flex-end", marginTop:14 }}>
                    <Btn onClick={getFeedback} loading={fbLoading} disabled={!answer.trim()}>Get Coaching →</Btn>
                  </div>
                  <AIOutput content={feedback} loading={fbLoading} label="AI Coach Feedback" />
                </Card>
              </>
            ) : (
              <Card style={{ textAlign:"center", padding:"80px 20px" }}>
                <div style={{ fontSize:36, marginBottom:12 }}>👈</div>
                <p style={{ color:T.inkMuted }}>Select a question to start practicing</p>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── REJECTION ANALYSER — UNIQUE FEATURE ─────────────────────────────────────
function RejectionLab({ region = 'uk' }) {
  const R = REGIONS[region] || REGIONS.uk;
  const [email, setEmail]   = useState("");
  const [cv, setCv]         = useState("");
  const [jd, setJd]         = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const SAMPLE_REJECTION = `Hi Alex,

Thank you for taking the time to interview with us for the Senior Frontend Engineer role. After careful consideration, we've decided to move forward with another candidate whose experience more closely aligns with our current needs.

We appreciate your interest in TechVision UK and wish you the best in your job search.

Best regards,
The TechVision Team`;

  const analyse = async () => {
    setLoading(true); setResult("");
    try {
      const res = await callClaude(
        `A candidate received this rejection:\n\n"${email}"\n\n${cv ? `Their CV:\n${cv}\n\n` : ""}${jd ? `The job they applied for:\n${jd}\n\n` : ""}Analyse the rejection and provide:\n\n1. **Likely real reasons** — read between the lines of the polite language\n2. **What the CV/profile may have been missing** (if CV provided)\n3. **What they should do differently next time** — specific, actionable steps\n4. **A reframe** — what this rejection actually means for their search strategy\n\nBe honest and direct, not consoling. This person wants to improve, not feel better.`,
        "You are a blunt but constructive career strategist who helps people decode rejection and grow from it."
      );
      setResult(res);
    } catch { setResult("Error analysing. Please try again."); }
    setLoading(false);
  };

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:900, color:T.ink }}>Rejection Lab</h1>
          <Tag colour={T.gold}>Unique to HireIQ UK</Tag>
        </div>
        <p style={{ color:T.inkMuted, fontSize:15 }}>Paste a rejection email. We decode why, and tell you exactly what to change.</p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <Card>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em" }}>The Rejection Email</div>
              {!email && (
                <Btn variant="ghost" size="sm" onClick={()=>setEmail(SAMPLE_REJECTION)}>Use example</Btn>
              )}
            </div>
            <Textarea value={email} onChange={setEmail} rows={9}
              placeholder="Paste the rejection email here — even the generic ones..." />
          </Card>
          <Card>
            <Textarea label="Your CV (optional but helps)" value={cv} onChange={setCv} rows={5}
              placeholder="Adding your CV makes the analysis much more specific..." />
          </Card>
          <Card>
            <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:4 }}>Job Description (optional)</div>
            <JDInput value={jd} onChange={setJd} />
            <div style={{ marginTop:16 }}>
              <Btn onClick={analyse} loading={loading} full disabled={!email.trim()}>🔍 Decode This Rejection</Btn>
            </div>
          </Card>
        </div>

        <Card>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:18, color:T.ink, marginBottom:16 }}>Rejection Analysis</h3>
          {!result && !loading && (
            <div style={{ textAlign:"center", padding:"80px 20px" }}>
              <div style={{ fontSize:40, marginBottom:12 }}>💬</div>
              <p style={{ color:T.inkMuted, lineHeight:1.6 }}>Paste a rejection email and we'll tell you the <em>real</em> reason — and what to do about it.</p>
            </div>
          )}
          <AIOutput content={result} loading={loading} label="Rejection Decoded" />
        </Card>
      </div>
    </div>
  );
}

// ─── SALARY COACH — UNIQUE FEATURE ───────────────────────────────────────────
function SalaryCoach({ region = 'uk' }) {
  const R = REGIONS[region] || REGIONS.uk;
  const [role, setRole]         = useState("Senior Frontend Engineer");
  const [current, setCurrent]   = useState(R.salaryMid);
  const [target, setTarget]     = useState(R.salaryHigh);
  const [offer, setOffer]       = useState(R.salaryOffer);
  const [experience, setExp]    = useState("6 years React/TypeScript, led 3 major product launches, increased revenue 40%, right to work in UK");
  const [messages, setMessages] = useState([]);
  const [input, setInput]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [mode, setMode]         = useState("setup"); // setup | sim
  const chatRef = useRef(null);

  useEffect(()=>{
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages]);

  const startSim = () => {
    setMode("sim");
    setMessages([{
      role:"recruiter",
      text:`Hi! I'm glad you're excited about the ${role} role. We've put together an offer we think you'll love — we're coming in at ${offer} base. What are your thoughts?`,
    }]);
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim(); setInput("");
    const updated = [...messages, { role:"candidate", text:userMsg }];
    setMessages(updated); setLoading(true);

    try {
      const history = updated.map(m=>`${m.role==="recruiter"?"Recruiter":"You"}: ${m.text}`).join("\n");
      const res = await callClaude(
        `You are playing a recruiter negotiating salary for a ${role} role.\n\nContext:\n- Initial offer: ${offer}\n- Candidate's target: ${target}\n- Candidate's background: ${experience}\n\nConversation so far:\n${history}\n\nRespond as the recruiter. Be realistic — push back, use common tactics (budget constraints, "this is competitive", offering equity/share options instead, etc.). Don't give in too easily. 1–3 sentences.`,
        "You are a realistic recruiter in a salary negotiation roleplay. Use real negotiation tactics. Be challenging but fair."
      );
      setMessages(prev=>[...prev, { role:"recruiter", text:res }]);
    } catch { setMessages(prev=>[...prev, { role:"recruiter", text:"I'll need to check with the team on that." }]); }
    setLoading(false);
  };

  const getCoaching = async () => {
    if (messages.length < 2) return;
    const history = messages.map(m=>`${m.role==="recruiter"?"Recruiter":"Candidate"}: ${m.text}`).join("\n");
    setLoading(true);
    const res = await callClaude(
      `Analyse this salary negotiation:\n\n${history}\n\nGive:\n1. What the candidate did well\n2. Missed opportunities\n3. Best next move\n4. Specific phrases to use now`,
      "You are a negotiation expert giving real-time coaching."
    );
    setMessages(prev=>[...prev, { role:"coach", text:res }]);
    setLoading(false);
  };

  if (mode==="setup") {
    return (
      <div>
        <div style={{ marginBottom:28 }}>
          <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
            <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:900, color:T.ink }}>Salary Negotiation Coach</h1>
            <Tag colour={T.indigo}>Unique to HireIQ UK</Tag>
          </div>
          <p style={{ color:T.inkMuted, fontSize:15 }}>Simulate a real salary negotiation before you're in the room. Get coaching mid-conversation.</p>
        </div>
        <Card style={{ maxWidth:580 }}>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:18, color:T.ink, marginBottom:20 }}>Set up your negotiation</h3>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <Input label="Role Title" value={role} onChange={setRole} placeholder="e.g. Senior Product Manager" />
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              <Input label="Current / Expected Salary" value={current} onChange={setCurrent} placeholder="£95,000" />
              <Input label="Your Target Salary" value={target} onChange={setTarget} placeholder="£155,000" />
            </div>
            <Input label="Their Initial Offer (if known)" value={offer} onChange={setOffer} placeholder="£120,000" />
            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
              <label style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em" }}>Your Key Strengths (for context)</label>
              <textarea value={experience} onChange={e=>setExp(e.target.value)} rows={3}
                style={{ background:T.surfaceAlt, border:`1.5px solid ${T.border}`, borderRadius:9,
                  padding:"10px 14px", color:T.ink, fontSize:13, outline:"none",
                  fontFamily:"'IBM Plex Mono',monospace", lineHeight:1.7 }} />
            </div>
            <Btn onClick={startSim} full size="lg">💰 Start Negotiation Simulation →</Btn>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom:20, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:24, fontWeight:900, color:T.ink }}>Negotiation Simulation</h1>
          <p style={{ color:T.inkMuted, fontSize:13 }}>{role} · Offer: {offer} → Target: {target}</p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <Btn variant="outline" size="sm" onClick={getCoaching} disabled={loading}>🎓 Get Coaching</Btn>
          <Btn variant="ghost" size="sm" onClick={()=>{setMode("setup");setMessages([]);}}>← Restart</Btn>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 280px", gap:20 }}>
        <Card style={{ padding:0, overflow:"hidden", display:"flex", flexDirection:"column", height:"520px" }}>
          <div style={{ padding:"14px 18px", borderBottom:`1px solid ${T.border}`, fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", display:"flex", justifyContent:"space-between" }}>
            <span>💼 Recruiter Negotiation</span>
            <span style={{ color:T.sage }}>● Live simulation</span>
          </div>
          <div ref={chatRef} style={{ flex:1, overflowY:"auto", padding:"18px", display:"flex", flexDirection:"column", gap:14 }}>
            {messages.map((m,i)=>(
              <div key={i} style={{ display:"flex", flexDirection:"column", alignItems: m.role==="candidate"?"flex-end":"flex-start", gap:4 }}>
                <div style={{ fontSize:10, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em" }}>
                  {m.role==="recruiter"?"🏢 Recruiter":m.role==="coach"?"🎓 AI Coach":"💬 You"}
                </div>
                <div style={{
                  maxWidth:"82%", padding:"11px 15px", borderRadius:12,
                  background: m.role==="candidate" ? T.accent : m.role==="coach" ? `${T.gold}18` : T.surfaceAlt,
                  color: m.role==="candidate" ? "#fff" : T.inkLight,
                  border: m.role==="coach" ? `1px solid ${T.gold}44` : "none",
                  fontSize:13.5, lineHeight:1.6,
                }}>
                  {m.role==="coach" ? <div style={{ whiteSpace:"pre-wrap" }}>{m.text}</div> : m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display:"flex", gap:8, padding:"6px 0" }}>
                <span className="spinner" /><span style={{ fontSize:13, color:T.inkMuted }}>Recruiter is typing…</span>
              </div>
            )}
          </div>
          <div style={{ padding:"14px 16px", borderTop:`1px solid ${T.border}`, display:"flex", gap:10 }}>
            <input value={input} onChange={e=>setInput(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&sendMessage()}
              placeholder="Your response to the recruiter..."
              style={{
                flex:1, background:T.surfaceAlt, border:`1.5px solid ${T.border}`, borderRadius:9,
                padding:"10px 14px", color:T.ink, fontSize:13, outline:"none",
                fontFamily:"'IBM Plex Sans',sans-serif",
              }} />
            <Btn onClick={sendMessage} disabled={!input.trim()||loading}>Send →</Btn>
          </div>
        </Card>

        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <Card>
            <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:12 }}>Tactics to Try</div>
            {[
              "\"I've done some market research and similar roles at comparable companies are paying X\"",
              "\"I'm very excited about this role — is there any flexibility on the base?\"",
              "\"Could we look at an equity/share options adjustment to bridge the gap?\"",
              "\"I have another offer at X — I'd prefer to be here, can we make it work?\"",
            ].map((t,i)=>(
              <div key={i} onClick={()=>setInput(t.replace(/"/g,""))} style={{
                fontSize:12, color:T.inkLight, padding:"9px 10px", borderRadius:8, cursor:"pointer",
                background:T.surfaceAlt, marginBottom:7, lineHeight:1.5, transition:"background .12s",
              }}
                onMouseEnter={e=>e.currentTarget.style.background=T.border}
                onMouseLeave={e=>e.currentTarget.style.background=T.surfaceAlt}
              >💬 {t}</div>
            ))}
          </Card>
          <Card style={{ background:`${T.indigo}08`, border:`1px solid ${T.indigo}22` }}>
            <div style={{ fontSize:12, color:T.indigo, fontWeight:700, marginBottom:10 }}>📊 Live Stats</div>
            <div style={{ fontSize:13, color:T.inkLight, display:"flex", flexDirection:"column", gap:6 }}>
              <div>Offer: <strong>{offer}</strong></div>
              <div>Target: <strong style={{ color:T.sage }}>{target}</strong></div>
              <div>Gap: <strong style={{ color:T.accent }}>{current&&target ? `~$${parseInt(target.replace(/\D/g,""))-parseInt(offer.replace(/\D/g,""))}` : "—"}</strong></div>
              <div>Exchanges: <strong>{messages.filter(m=>m.role==="candidate").length}</strong></div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}


// ─── CV LIBRARY ───────────────────────────────────────────────────────────────
const STORAGE_KEY = "hireiq_cv_library";

function useCVLibrary() {
  const [library, setLibrary] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const save = (entry) => {
    setLibrary(prev => {
      const next = [entry, ...prev.filter(e => e.id !== entry.id)];
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const remove = (id) => {
    setLibrary(prev => {
      const next = prev.filter(e => e.id !== id);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const update = (id, patch) => {
    setLibrary(prev => {
      const next = prev.map(e => e.id === id ? { ...e, ...patch } : e);
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  return { library, save, remove, update };
}

const TAG_OPTIONS = [
  { label:"Tech",       colour:"#3D5A9E" },
  { label:"Marketing",  colour:"#7C3AED" },
  { label:"Design",     colour:"#C84B1F" },
  { label:"Finance",    colour:"#B8860B" },
  { label:"Leadership", colour:"#4A7C59" },
  { label:"Graduate",   colour:"#8B95A8" },
  { label:"Contract",   colour:"#1A1612" },
  { label:"Remote",     colour:"#2E86AB" },
];

function CVLibrary({ onLoadCV }) {
  const { library, save, remove, update } = useCVLibrary();
  const [view, setView]           = useState("grid");       // grid | detail
  const [selected, setSelected]   = useState(null);
  const [search, setSearch]       = useState("");
  const [filterTag, setFilterTag] = useState(null);
  const [showSave, setShowSave]   = useState(false);
  const [editId, setEditId]       = useState(null);

  // Save/Edit modal state
  const [form, setForm] = useState({ name:"", role:"", tags:[], notes:"", cv:"" });

  const filtered = library.filter(e => {
    const matchSearch = !search || e.name.toLowerCase().includes(search.toLowerCase()) || (e.role||"").toLowerCase().includes(search.toLowerCase());
    const matchTag = !filterTag || (e.tags||[]).includes(filterTag);
    return matchSearch && matchTag;
  });

  const openSave = (existing = null) => {
    if (existing) {
      setForm({ name:existing.name, role:existing.role||"", tags:existing.tags||[], notes:existing.notes||"", cv:existing.cv });
      setEditId(existing.id);
    } else {
      setForm({ name:"", role:"", tags:[], notes:"", cv:"" });
      setEditId(null);
    }
    setShowSave(true);
  };

  const handleSave = () => {
    if (!form.name.trim() || !form.cv.trim()) return;
    const entry = {
      id: editId || `cv_${Date.now()}`,
      name: form.name.trim(),
      role: form.role.trim(),
      tags: form.tags,
      notes: form.notes.trim(),
      cv: form.cv.trim(),
      savedAt: new Date().toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" }),
      atsScore: null,
      wordCount: form.cv.trim().split(/\s+/).length,
    };
    save(entry);
    setShowSave(false);
    setEditId(null);
  };

  const exportCV = (entry) => {
    const w = window.open("", "_blank");
    w.document.write(`<html><head><title>${entry.name}</title><style>body{font-family:Georgia,serif;max-width:800px;margin:48px auto;padding:20px;line-height:1.7;color:#1A1612}pre{white-space:pre-wrap;font-family:inherit}h1{font-size:14px;color:#8A7E74;margin-bottom:24px;border-bottom:1px solid #D8D0C4;padding-bottom:8px}</style></head><body><h1>${entry.name} · ${entry.role} · Saved ${entry.savedAt}</h1><pre>${entry.cv}</pre></body></html>`);
    w.document.close(); w.print();
  };

  const toggleTag = (tag) => {
    setForm(p => ({
      ...p,
      tags: p.tags.includes(tag) ? p.tags.filter(t => t !== tag) : [...p.tags, tag],
    }));
  };

  if (selected) {
    const entry = library.find(e => e.id === selected);
    if (!entry) { setSelected(null); return null; }
    return (
      <div className="fade-up">
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:28 }}>
          <button onClick={() => setSelected(null)} style={{
            background:"none", border:`1px solid ${T.border}`, borderRadius:8,
            padding:"7px 14px", cursor:"pointer", fontSize:13, color:T.inkMuted,
            fontFamily:"'IBM Plex Sans',sans-serif",
          }}>← Back</button>
          <div>
            <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:26, fontWeight:900, color:T.ink }}>{entry.name}</h1>
            {entry.role && <p style={{ color:T.inkMuted, fontSize:14, marginTop:2 }}>{entry.role}</p>}
          </div>
          <div style={{ marginLeft:"auto", display:"flex", gap:8 }}>
            {onLoadCV && (
              <Btn variant="primary" onClick={() => { onLoadCV(entry.cv); setSelected(null); }}>
                📄 Load into Optimiser
              </Btn>
            )}
            <Btn variant="secondary" onClick={() => exportCV(entry)}>📥 Export PDF</Btn>
            <Btn variant="ghost" onClick={() => openSave(entry)}>✏️ Edit</Btn>
            <Btn variant="danger" onClick={() => { remove(entry.id); setSelected(null); }}>Delete</Btn>
          </div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 260px", gap:20 }}>
          <Card>
            <div style={{ fontSize:11, color:T.accent, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:14, display:"flex", alignItems:"center", gap:6 }}>
              <span style={{ width:6, height:6, borderRadius:"50%", background:T.accent, display:"inline-block" }} />
              CV Content
            </div>
            <div style={{
              fontSize:13, lineHeight:1.85, color:T.inkLight, whiteSpace:"pre-wrap",
              fontFamily:"'IBM Plex Mono',monospace", background:T.surfaceAlt,
              borderRadius:10, padding:18, border:`1px solid ${T.border}`,
              maxHeight:600, overflowY:"auto",
            }}>{entry.cv}</div>
          </Card>

          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            <Card>
              <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:12 }}>Details</div>
              <div style={{ display:"flex", flexDirection:"column", gap:10, fontSize:13 }}>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ color:T.inkMuted }}>Saved</span>
                  <span style={{ color:T.ink, fontWeight:500 }}>{entry.savedAt}</span>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ color:T.inkMuted }}>Word count</span>
                  <span style={{ color:T.ink, fontWeight:500 }}>{entry.wordCount}</span>
                </div>
                {entry.atsScore && (
                  <div style={{ display:"flex", justifyContent:"space-between" }}>
                    <span style={{ color:T.inkMuted }}>Best ATS</span>
                    <span style={{ color:T.sage, fontWeight:600 }}>{entry.atsScore}/100</span>
                  </div>
                )}
              </div>
            </Card>

            {(entry.tags||[]).length > 0 && (
              <Card>
                <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:10 }}>Tags</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                  {entry.tags.map(tag => {
                    const t = TAG_OPTIONS.find(o => o.label === tag);
                    return <Tag key={tag} colour={t?.colour || T.inkMuted}>{tag}</Tag>;
                  })}
                </div>
              </Card>
            )}

            {entry.notes && (
              <Card>
                <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:8 }}>Notes</div>
                <div style={{ fontSize:13, color:T.inkLight, lineHeight:1.6 }}>{entry.notes}</div>
              </Card>
            )}
          </div>
        </div>

        {/* Save/Edit modal */}
        <SaveCVModal open={showSave} onClose={() => setShowSave(false)} form={form} setForm={setForm}
          onSave={handleSave} toggleTag={toggleTag} editId={editId} />
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:28 }}>
        <div>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:900, color:T.ink }}>CV Library</h1>
          <p style={{ color:T.inkMuted, marginTop:4 }}>Save, organise, and reload your CVs across different roles</p>
        </div>
        <Btn onClick={() => openSave()}>+ Save a CV</Btn>
      </div>

      {/* Stats row */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:24 }}>
        <StatCard label="CVs Saved"      value={library.length}         icon="📄" colour={T.accent} />
        <StatCard label="Roles Covered"  value={new Set(library.map(e=>e.role).filter(Boolean)).size} icon="🎯" colour={T.sage} />
        <StatCard label="Tags Used"      value={[...new Set(library.flatMap(e=>e.tags||[]))].length} icon="🏷️" colour={T.indigo} />
        <StatCard label="Total Words"    value={library.reduce((s,e)=>s+(e.wordCount||0),0).toLocaleString()} icon="📝" colour={T.gold} />
      </div>

      {/* Search + filter bar */}
      <div style={{ display:"flex", gap:10, marginBottom:20, alignItems:"center", flexWrap:"wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search CVs…"
          style={{
            flex:1, minWidth:200, background:T.surface, border:`1.5px solid ${T.border}`, borderRadius:9,
            padding:"9px 14px", color:T.ink, fontSize:13, outline:"none", fontFamily:"'IBM Plex Sans',sans-serif",
          }} />
        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
          <button onClick={() => setFilterTag(null)} style={{
            padding:"6px 12px", borderRadius:7, border:`1.5px solid ${!filterTag ? T.accent : T.border}`,
            background: !filterTag ? `${T.accent}12` : "transparent", color: !filterTag ? T.accent : T.inkMuted,
            fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"'IBM Plex Sans',sans-serif",
          }}>All</button>
          {TAG_OPTIONS.map(t => (
            <button key={t.label} onClick={() => setFilterTag(filterTag===t.label ? null : t.label)} style={{
              padding:"6px 12px", borderRadius:7, fontSize:12, fontWeight:600, cursor:"pointer",
              border:`1.5px solid ${filterTag===t.label ? t.colour : T.border}`,
              background: filterTag===t.label ? `${t.colour}18` : "transparent",
              color: filterTag===t.label ? t.colour : T.inkMuted,
              fontFamily:"'IBM Plex Sans',sans-serif",
            }}>{t.label}</button>
          ))}
        </div>
        <div style={{ display:"flex", gap:4, border:`1px solid ${T.border}`, borderRadius:8, overflow:"hidden" }}>
          {["grid","list"].map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              padding:"7px 10px", border:"none", cursor:"pointer", fontSize:14,
              background: view===v ? T.surfaceAlt : "transparent", color: view===v ? T.ink : T.inkMuted,
            }}>{v==="grid" ? "⊞" : "☰"}</button>
          ))}
        </div>
      </div>

      {/* Empty state */}
      {library.length === 0 && (
        <Card style={{ textAlign:"center", padding:"64px 20px" }}>
          <div style={{ fontSize:48, marginBottom:16 }}>📚</div>
          <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:20, fontWeight:700, color:T.ink, marginBottom:8 }}>Your CV Library is empty</h3>
          <p style={{ color:T.inkMuted, fontSize:14, marginBottom:24, maxWidth:380, margin:"0 auto 24px" }}>
            Save different versions of your CV for different roles — tech, leadership, contract, graduate. Load any version instantly into the optimiser.
          </p>
          <Btn onClick={() => openSave()}>+ Save your first CV</Btn>
        </Card>
      )}

      {/* Grid view */}
      {filtered.length > 0 && view === "grid" && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:16 }}>
          {filtered.map(entry => (
            <div key={entry.id} style={{
              background:T.surface, border:`1px solid ${T.border}`, borderRadius:14, padding:20,
              cursor:"pointer", transition:"all .18s", position:"relative",
            }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow="0 8px 28px rgba(0,0,0,0.08)"; e.currentTarget.style.transform="translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow=""; e.currentTarget.style.transform=""; }}
              onClick={() => setSelected(entry.id)}
            >
              {/* Top row */}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
                <div style={{ fontSize:28 }}>📄</div>
                <div style={{ display:"flex", gap:4 }} onClick={e => e.stopPropagation()}>
                  <button onClick={() => openSave(entry)} title="Edit" style={{ background:"none", border:"none", cursor:"pointer", fontSize:14, color:T.inkMuted, padding:4 }}>✏️</button>
                  <button onClick={() => exportCV(entry)} title="Export" style={{ background:"none", border:"none", cursor:"pointer", fontSize:14, color:T.inkMuted, padding:4 }}>📥</button>
                  <button onClick={() => remove(entry.id)} title="Delete" style={{ background:"none", border:"none", cursor:"pointer", fontSize:14, color:T.danger, padding:4 }}>🗑️</button>
                </div>
              </div>

              <div style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:16, color:T.ink, marginBottom:3 }}>{entry.name}</div>
              {entry.role && <div style={{ fontSize:12, color:T.inkMuted, marginBottom:10 }}>{entry.role}</div>}

              {/* Tags */}
              {(entry.tags||[]).length > 0 && (
                <div style={{ display:"flex", flexWrap:"wrap", gap:5, marginBottom:12 }}>
                  {entry.tags.map(tag => {
                    const t = TAG_OPTIONS.find(o => o.label === tag);
                    return <Tag key={tag} colour={t?.colour||T.inkMuted}>{tag}</Tag>;
                  })}
                </div>
              )}

              {/* Preview snippet */}
              <div style={{
                fontSize:11, color:T.inkMuted, lineHeight:1.5, fontFamily:"'IBM Plex Mono',monospace",
                background:T.surfaceAlt, borderRadius:8, padding:"8px 10px",
                maxHeight:52, overflow:"hidden", marginBottom:12,
              }}>{entry.cv.slice(0,120)}…</div>

              {/* Footer */}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", fontSize:11, color:T.inkMuted }}>
                <span>{entry.savedAt}</span>
                <span>{entry.wordCount} words</span>
                {entry.atsScore && <Tag colour={T.sage}>ATS {entry.atsScore}</Tag>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* List view */}
      {filtered.length > 0 && view === "list" && (
        <Card>
          {filtered.map((entry, i) => (
            <div key={entry.id} style={{
              display:"flex", alignItems:"center", gap:16, padding:"14px 0",
              borderBottom: i < filtered.length-1 ? `1px solid ${T.border}` : "none",
              cursor:"pointer", transition:"background .1s",
            }}
              onClick={() => setSelected(entry.id)}
              onMouseEnter={e => e.currentTarget.style.background=T.surfaceAlt}
              onMouseLeave={e => e.currentTarget.style.background=""}
            >
              <span style={{ fontSize:22, flexShrink:0 }}>📄</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:600, fontSize:14, color:T.ink }}>{entry.name}</div>
                <div style={{ fontSize:12, color:T.inkMuted, marginTop:1 }}>{entry.role} · {entry.savedAt} · {entry.wordCount} words</div>
              </div>
              <div style={{ display:"flex", gap:5, flexShrink:0 }}>
                {(entry.tags||[]).slice(0,3).map(tag => {
                  const t = TAG_OPTIONS.find(o => o.label === tag);
                  return <Tag key={tag} colour={t?.colour||T.inkMuted}>{tag}</Tag>;
                })}
              </div>
              {entry.atsScore && <Tag colour={T.sage}>ATS {entry.atsScore}</Tag>}
              <div style={{ display:"flex", gap:6, flexShrink:0 }} onClick={e => e.stopPropagation()}>
                <Btn variant="ghost" size="sm" onClick={() => { onLoadCV?.(entry.cv); }}>Load</Btn>
                <Btn variant="ghost" size="sm" onClick={() => exportCV(entry)}>📥</Btn>
                <Btn variant="danger" size="sm" onClick={() => remove(entry.id)}>✕</Btn>
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* No results */}
      {library.length > 0 && filtered.length === 0 && (
        <Card style={{ textAlign:"center", padding:"40px 20px", color:T.inkMuted }}>
          <div style={{ fontSize:32, marginBottom:10 }}>🔍</div>
          <p>No CVs match your search or filter.</p>
        </Card>
      )}

      <SaveCVModal open={showSave} onClose={() => setShowSave(false)} form={form} setForm={setForm}
        onSave={handleSave} toggleTag={toggleTag} editId={editId} />
    </div>
  );
}

function SaveCVModal({ open, onClose, form, setForm, onSave, toggleTag, editId }) {
  const [scanning, setScanning] = useState(false);
  const fileRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    setScanning(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      const raw = e.target.result;
      try {
        const res = await callClaude(`Extract the clean CV text from this content:

${raw.slice(0,4000)}`,
          "Extract CV text only, preserve formatting.");
        setForm(p => ({ ...p, cv: res || raw }));
      } catch { setForm(p => ({ ...p, cv: raw })); }
      setScanning(false);
    };
    const ext = file.name.split(".").pop().toLowerCase();
    if (ext === "pdf") reader.readAsDataURL(file);
    else reader.readAsText(file);
  };

  return (
    <Modal open={open} onClose={onClose} title={editId ? "Edit CV" : "Save CV to Library"} width={580}>
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        <Input label="CV Name" value={form.name} onChange={v => setForm(p=>({...p,name:v}))}
          placeholder="e.g. Senior Dev CV — June 2026" />
        <Input label="Target Role (optional)" value={form.role} onChange={v => setForm(p=>({...p,role:v}))}
          placeholder="e.g. Senior Frontend Engineer" />

        <div>
          <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:8 }}>Tags</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
            {TAG_OPTIONS.map(t => (
              <button key={t.label} onClick={() => toggleTag(t.label)} style={{
                padding:"5px 12px", borderRadius:100, fontSize:12, fontWeight:600, cursor:"pointer",
                border:`1.5px solid ${form.tags.includes(t.label) ? t.colour : T.border}`,
                background: form.tags.includes(t.label) ? `${t.colour}18` : "transparent",
                color: form.tags.includes(t.label) ? t.colour : T.inkMuted,
                fontFamily:"'IBM Plex Sans',sans-serif", transition:"all .12s",
              }}>{t.label}</button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:8 }}>CV Content</div>
          {!form.cv ? (
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                border:`2px dashed ${T.border}`, borderRadius:10, padding:"20px",
                textAlign:"center", cursor:"pointer", background:T.surfaceAlt,
                transition:"border-color .15s",
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor=T.accent}
              onMouseLeave={e => e.currentTarget.style.borderColor=T.border}
            >
              <input ref={fileRef} type="file" accept=".pdf,.txt,.docx" style={{ display:"none" }}
                onChange={e => handleFile(e.target.files[0])} />
              {scanning ? (
                <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, color:T.accent, fontSize:13 }}>
                  <span className="spinner" /> Scanning file…
                </div>
              ) : (
                <>
                  <div style={{ fontSize:24, marginBottom:6 }}>📄</div>
                  <div style={{ fontSize:13, color:T.inkMuted }}>Upload a file <span style={{ color:T.accent }}>or paste below</span></div>
                </>
              )}
            </div>
          ) : (
            <div style={{ position:"relative" }}>
              <div style={{
                background:T.surfaceAlt, border:`1px solid ${T.border}`, borderRadius:9,
                padding:"8px 12px", fontSize:11, fontFamily:"'IBM Plex Mono',monospace",
                color:T.inkLight, maxHeight:80, overflowY:"hidden",
              }}>{form.cv.slice(0,200)}…</div>
              <button onClick={() => setForm(p=>({...p,cv:""}))} style={{
                position:"absolute", top:6, right:6, background:T.surface, border:`1px solid ${T.border}`,
                borderRadius:6, padding:"2px 8px", fontSize:11, cursor:"pointer", color:T.inkMuted,
              }}>✕ Clear</button>
            </div>
          )}
          {!form.cv && (
            <textarea value={form.cv} onChange={e => setForm(p=>({...p,cv:e.target.value}))}
              placeholder="Or paste CV text here…" rows={5}
              style={{
                marginTop:8, width:"100%", background:T.surfaceAlt, border:`1.5px solid ${T.border}`,
                borderRadius:9, padding:"10px 14px", color:T.ink, fontSize:12, outline:"none",
                fontFamily:"'IBM Plex Mono',monospace", lineHeight:1.7, resize:"vertical",
              }} />
          )}
        </div>

        <div>
          <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:6 }}>Notes (optional)</div>
          <textarea value={form.notes} onChange={e => setForm(p=>({...p,notes:e.target.value}))}
            placeholder="e.g. Best for fintech roles, emphasises leadership…" rows={2}
            style={{
              width:"100%", background:T.surfaceAlt, border:`1.5px solid ${T.border}`,
              borderRadius:9, padding:"10px 14px", color:T.ink, fontSize:13, outline:"none",
              fontFamily:"'IBM Plex Sans',sans-serif", lineHeight:1.6, resize:"vertical",
            }} />
        </div>

        <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:4 }}>
          <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
          <Btn onClick={onSave} disabled={!form.name.trim() || !form.cv.trim()}>
            {editId ? "Save Changes" : "Save to Library"}
          </Btn>
        </div>
      </div>
    </Modal>
  );
}

// ─── HISTORY ─────────────────────────────────────────────────────────────────
function History() {
  const items = [
    { type:"CV",        title:"Senior Frontend Engineer – TechVision UK",  date:"Jun 2, 2026",  score:"91/100", persona:"Ambitious" },
    { type:"Letter",    title:"Product Manager – Monzo",                   date:"Jun 1, 2026",  score:null,     persona:"Executive" },
    { type:"Rejection", title:"Rejection from Canva – decoded",             date:"May 31, 2026", score:null,     persona:null },
    { type:"Salary",    title:"Negotiation sim — £155K target",             date:"May 30, 2026", score:null,     persona:null },
    { type:"CV",        title:"Full Stack Engineer – ASOS",              date:"May 28, 2026", score:"88/100", persona:"Measured" },
  ];
  const icons = { CV:"📄", Letter:"✍️", Rejection:"💬", Salary:"💰", Interview:"🎯" };

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:900, color:T.ink }}>History</h1>
        <p style={{ color:T.inkMuted, marginTop:4 }}>Your generated documents and sessions</p>
      </div>
      <Card>
        {items.map((item,i)=>(
          <div key={i} style={{ display:"flex", alignItems:"center", gap:16, padding:"16px 0", borderBottom: i<items.length-1?`1px solid ${T.border}`:"none" }}>
            <div style={{ width:40, height:40, borderRadius:10, background:T.surfaceAlt, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>{icons[item.type]}</div>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontWeight:600, fontSize:14, color:T.ink, marginBottom:2 }}>{item.title}</div>
              <div style={{ fontSize:12, color:T.inkMuted }}>
                {item.type} · {item.date}
                {item.persona && <span style={{ marginLeft:8 }}><Tag colour={T.accent}>{item.persona}</Tag></span>}
              </div>
            </div>
            <div style={{ display:"flex", gap:8, alignItems:"center", flexShrink:0 }}>
              {item.score && <Tag colour={T.sage}>ATS {item.score}</Tag>}
              <Btn variant="ghost" size="sm">View</Btn>
              <Btn variant="ghost" size="sm">📥</Btn>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─── BILLING ─────────────────────────────────────────────────────────────────
function Billing({ user, region = 'uk' }) {
  const R = REGIONS[region] || REGIONS.uk;
  const [selected, setSelected] = useState(user.plan);
  const [loading, setLoading]   = useState(false);
  const [done, setDone]         = useState(false);

  const upgrade = async () => {
    setLoading(true); await sleep(1400); setLoading(false); setDone(true);
  };

  return (
    <div>
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:900, color:T.ink }}>Billing</h1>
        <p style={{ color:T.inkMuted, marginTop:4 }}>Manage your subscription and payment details</p>
      </div>
      {done && (
        <div style={{ background:`${T.sage}12`, border:`1px solid ${T.sage}44`, borderRadius:10, padding:14, marginBottom:20, fontSize:14, color:T.sage }}>
          ✅ Plan updated successfully!
        </div>
      )}
      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:20 }}>
        <div>
          <div style={{ fontSize:12, color:T.inkMuted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em", marginBottom:14 }}>Choose Plan</div>
          <div style={{ display:"flex", flexDirection:"column", gap:12, marginBottom:22 }}>
            {Object.values(PLANS).map(plan=>(
              <div key={plan.id} onClick={()=>setSelected(plan.id)} style={{
                background: selected===plan.id ? `${T.accent}08` : T.surface,
                border:`2px solid ${selected===plan.id ? T.accent : T.border}`,
                borderRadius:13, padding:20, cursor:"pointer", transition:"all .18s",
                display:"flex", justifyContent:"space-between", alignItems:"center",
              }}>
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <div style={{ width:18, height:18, borderRadius:"50%", border:`2px solid ${selected===plan.id?T.accent:T.border}`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                    {selected===plan.id && <div style={{ width:8, height:8, borderRadius:"50%", background:T.accent }} />}
                  </div>
                  <div>
                    <div style={{ fontWeight:700, color:T.ink, fontSize:15 }}>{plan.name}</div>
                    <div style={{ fontSize:12, color:T.inkMuted }}>{plan.features.slice(0,2).join(" · ")}</div>
                  </div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:24, color:T.ink }}>{R.currency}{R.planPrices[plan.id]}</div>
                  {plan.price>0 && <div style={{ fontSize:12, color:T.inkMuted }}>/month</div>}
                  {user.plan===plan.id && <Tag colour={T.inkMuted}>Current</Tag>}
                </div>
              </div>
            ))}
          </div>
          {selected!=="free" && (
            <Card style={{ marginBottom:20 }}>
              <div style={{ fontSize:13, color:T.inkMuted, fontWeight:600, marginBottom:14 }}>Payment Method</div>
              <div style={{ display:"flex", alignItems:"center", gap:12, background:T.surfaceAlt, borderRadius:10, padding:"12px 16px", marginBottom:12 }}>
                <span style={{ fontSize:20 }}>💳</span>
                <div>
                  <div style={{ fontSize:14, color:T.ink, fontWeight:500 }}>•••• •••• •••• 4242</div>
                  <div style={{ fontSize:12, color:T.inkMuted }}>Visa · Expires 12/27</div>
                </div>
                <Btn variant="ghost" size="sm" style={{ marginLeft:"auto" }}>Change</Btn>
              </div>
              <div style={{ fontSize:11, color:T.inkMuted, textAlign:"center" }}>🔒 Secured by Monzo · PCI compliant · Cancel anytime</div>
            </Card>
          )}
          <Btn onClick={upgrade} loading={loading} disabled={selected===user.plan} full>
            {selected===user.plan ? "✓ Current Plan" : selected==="free" ? "Downgrade to Starter" : `Upgrade to ${PLANS[selected].name} — ${R.currency}${R.planPrices[selected]}/mo`}
          </Btn>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          <Card>
            <div style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:16, color:T.ink, marginBottom:16 }}>Usage This Month</div>
            {[
              { label:"CV Rewrites",   used:1, limit:user.plan==="free"?1:"∞" },
              { label:"Cover Letters", used:1, limit:user.plan==="free"?1:"∞" },
              { label:"ATS Checks",    used:1, limit:user.plan==="free"?1:"∞" },
              { label:"Rejections",    used:2, limit:"∞" },
              { label:"Salary Sims",  used:1, limit:"∞" },
            ].map((u,i)=>(
              <div key={i} style={{ marginBottom:12 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:5 }}>
                  <span style={{ color:T.inkMuted }}>{u.label}</span>
                  <span style={{ color:T.ink, fontWeight:500 }}>{u.used}/{u.limit}</span>
                </div>
                {u.limit!=="∞" && (
                  <div style={{ background:T.surfaceAlt, borderRadius:4, height:5, overflow:"hidden" }}>
                    <div style={{ height:"100%", borderRadius:4, width:`${(u.used/u.limit)*100}%`, background:u.used>=u.limit?T.danger:T.accent, transition:"width 1s" }} />
                  </div>
                )}
              </div>
            ))}
          </Card>
          <Card>
            <div style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:16, color:T.ink, marginBottom:14 }}>Invoices</div>
            {[["Jun 1, 2026",`${R.currency}${R.planPrices.pro}`],["May 1, 2026",`${R.currency}${R.planPrices.pro}`],["Apr 1, 2026",`${R.currency}${R.planPrices.pro}`]].map(([d,a],i)=>(
              <div key={i} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:i<2?`1px solid ${T.border}`:"none", fontSize:13 }}>
                <span style={{ color:T.inkMuted }}>{d}</span>
                <span style={{ fontWeight:500 }}>{a}</span>
                <Tag colour={T.sage}>Paid</Tag>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── ADMIN PANEL ──────────────────────────────────────────────────────────────
function Admin() {
  const [search, setSearch] = useState("");
  const [tab, setTab]       = useState("users");
  const filtered = MOCK_USERS.filter(u=>u.name.toLowerCase().includes(search.toLowerCase())||u.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div style={{ marginBottom:28, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div>
          <h1 style={{ fontFamily:"'Playfair Display',serif", fontSize:28, fontWeight:900, color:T.ink }}>Admin Panel</h1>
          <p style={{ color:T.inkMuted, marginTop:4 }}>Platform management and analytics</p>
        </div>
        <Tag colour={T.danger}>Admin Access</Tag>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:28 }}>
        <StatCard label="MRR"          value="£3,560"  sub="+18% MoM"  icon="💰" colour={T.gold} />
        <StatCard label="Total Users"  value="312"     sub="29 new"    icon="👥" colour={T.accent} />
        <StatCard label="Churn Rate"   value="1.9%"    sub="↓ vs last" icon="📉" colour={T.danger} />
        <StatCard label="Avg ATS Score"value="83%"     sub="↑ 4pts"    icon="⚡" colour={T.sage} />
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:20 }}>
        {["users","analytics"].map(t=>(
          <button key={t} onClick={()=>setTab(t)} style={{
            padding:"7px 18px", borderRadius:8, border:`1.5px solid ${tab===t?T.accent:T.border}`,
            background:tab===t?T.accent:"transparent", color:tab===t?"#fff":T.inkMuted,
            fontFamily:"'IBM Plex Sans',sans-serif", fontSize:13, cursor:"pointer", textTransform:"capitalize",
          }}>{t}</button>
        ))}
      </div>

      {tab==="users" && (
        <Card>
          <div style={{ display:"flex", gap:12, marginBottom:20 }}>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search users…"
              style={{ flex:1, background:T.surfaceAlt, border:`1.5px solid ${T.border}`, borderRadius:9, padding:"9px 14px", color:T.ink, fontSize:13, outline:"none", fontFamily:"'IBM Plex Sans',sans-serif" }} />
            <Btn variant="secondary" size="sm">Export CSV</Btn>
          </div>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ borderBottom:`1px solid ${T.border}` }}>
                {["User","Plan","CVs","Letters","Joined","Status","Actions"].map(h=>(
                  <th key={h} style={{ textAlign:"left", padding:"8px 12px", fontSize:11, color:T.inkMuted, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(u=>(
                <tr key={u.id} style={{ borderBottom:`1px solid ${T.border}` }}>
                  <td style={{ padding:"13px 12px" }}>
                    <div style={{ fontWeight:600, fontSize:14, color:T.ink }}>{u.name}</div>
                    <div style={{ fontSize:11, color:T.inkMuted }}>{u.email}</div>
                  </td>
                  <td style={{ padding:"13px 12px" }}><Tag colour={PLANS[u.plan]?.colour||T.inkMuted}>{PLANS[u.plan]?.name}</Tag></td>
                  <td style={{ padding:"13px 12px", color:T.inkMuted, fontSize:14 }}>{u.cvs}</td>
                  <td style={{ padding:"13px 12px", color:T.inkMuted, fontSize:14 }}>{u.letters}</td>
                  <td style={{ padding:"13px 12px", color:T.inkMuted, fontSize:13 }}>{u.joined}</td>
                  <td style={{ padding:"13px 12px" }}><Tag colour={u.status==="active"?T.sage:T.danger}>{u.status}</Tag></td>
                  <td style={{ padding:"13px 12px" }}>
                    <div style={{ display:"flex", gap:6 }}>
                      <Btn variant="ghost" size="sm">View</Btn>
                      <Btn variant="danger" size="sm">{u.status==="active"?"Suspend":"Restore"}</Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab==="analytics" && (
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
          <Card>
            <h3 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:18, color:T.ink, marginBottom:20 }}>Plan Distribution</h3>
            {[{plan:"Starter",users:168,pct:54,color:T.inkMuted},{plan:"Career+",users:122,pct:39,color:T.accent},{plan:"Executive",users:22,pct:7,color:T.gold}].map(p=>(
              <div key={p.plan} style={{ marginBottom:16 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:6 }}>
                  <Tag colour={p.colour}>{p.plan}</Tag>
                  <span style={{ color:T.inkMuted }}>{p.users} users · {p.pct}%</span>
                </div>
                <div style={{ background:T.surfaceAlt, borderRadius:4, height:8, overflow:"hidden" }}>
                  <div style={{ height:"100%", borderRadius:4, width:`${p.pct}%`, background:p.colour, transition:"width 1s" }} />
                </div>
              </div>
            ))}
          </Card>
          <Card>
            <h3 style={{ fontFamily:"'Playfair Display',serif", fontWeight:700, fontSize:18, color:T.ink, marginBottom:20 }}>Feature Usage</h3>
            {[
              { f:"CV Rewrites",       n:1892, color:T.accent },
              { f:"Cover Letters",     n:1204, color:T.sage },
              { f:"Rejection Lab",     n:677,  color:T.gold },
              { f:"Salary Coach",      n:423,  color:T.indigo },
              { f:"Interview Prep",    n:891,  color:"#8B5CF6" },
            ].map((x,i,a)=>(
              <div key={x.f} style={{ marginBottom:14 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, marginBottom:5 }}>
                  <span style={{ color:T.inkMuted }}>{x.f}</span>
                  <span style={{ fontWeight:600, color:T.ink }}>{x.n.toLocaleString()}</span>
                </div>
                <div style={{ background:T.surfaceAlt, borderRadius:4, height:6, overflow:"hidden" }}>
                  <div style={{ height:"100%", borderRadius:4, width:`${(x.n/a[0].n)*100}%`, background:x.colour }} />
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
}

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen]   = useState("landing");
  const [authMode, setAuthMode] = useState("login");
  const [user, setUser]       = useState(null);
  const [page, setPage]       = useState("home");
  const [regionCode, setRegionCode] = useState(() => {
    try { return localStorage.getItem("hireiq_region") || null; } catch { return null; }
  });

  useEffect(()=>{ injectGlobal(); }, []);

  const handleRegion = (code) => {
    setRegionCode(code);
    try { localStorage.setItem("hireiq_region", code); } catch {}
  };

  const handleAuth = u => { setUser(u); setScreen("app"); setPage("home"); };
  const region = regionCode || "uk";

  const pages = {
    home:      <Overview user={user} setPage={setPage} region={region} />,
    cv:        <CVOptimiser region={region} />,
    cover:     <CoverLetter region={region} />,
    interview: <InterviewPrep region={region} />,
    rejection: <RejectionLab region={region} />,
    salary:    <SalaryCoach region={region} />,
    library:   <CVLibrary onLoadCV={() => setPage("cv")} />,
    history:   <History />,
    billing:   <Billing user={user} region={region} />,
    admin:     <Admin />,
  };

  // Show region picker on first visit (no saved region)
  if (!regionCode) {
    return (
      <>
        <LandingPage onLogin={()=>{}} onRegister={()=>{}} region="uk" onRegionChange={()=>{}} />
        <RegionPicker onSelect={handleRegion} />
      </>
    );
  }

  if (screen==="app" && user) {
    return (
      <Shell
        user={user}
        onLogout={()=>{setUser(null);setScreen("landing");setPage("home");}}
        page={page} setPage={setPage}
        region={region} onRegionChange={handleRegion}
      >
        {pages[page]||pages.home}
      </Shell>
    );
  }

  return (
    <>
      <LandingPage
        onLogin={()=>{setAuthMode("login");setScreen("auth");}}
        onRegister={()=>{setAuthMode("register");setScreen("auth");}}
        region={region}
        onRegionChange={handleRegion}
      />
      {screen==="auth" && (
        <AuthModal mode={authMode} onClose={()=>setScreen("landing")} onAuth={handleAuth} />
      )}
    </>
  );
}