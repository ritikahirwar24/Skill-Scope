import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowUpRight, Award, BarChart3, BookOpen, BrainCircuit, BriefcaseBusiness,
  Check, ChevronDown, ChevronRight, CircleHelp, Cloud, Code2, Database, FileText,
  Gauge, GraduationCap, LayoutDashboard, Lightbulb, Layers, Menu, Moon, PanelsTopLeft,
  Plus, Search, Settings, ShieldCheck, Sparkles, Sun, Target, TrendingUp, Upload,
  UserRound, Users, Workflow, X, Zap
} from 'lucide-react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart,
  Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import { domains, skillCatalog, trendSkills, demoMarket, domainKeys } from './data/marketData';
import * as pdfjsLib from 'pdfjs-dist';
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
import { loadProfile, saveProfile, defaultProfile, clearProfile } from './utils/storage';

const nav = [
  ['Dashboard','dashboard',LayoutDashboard],['Skill Gap Analysis','gap',Target],['Resume Rater','resume',FileText],
  ['Industry Trends','trends',TrendingUp],['Recruitment Analytics','analytics',BarChart3],
  ['AI Impact','impact',BrainCircuit],['Ask SkillScope','assistant',Sparkles],
  ['My Profile','profile',UserRound],['Settings','settings',Settings]
];
const colors = ['#7665ee','#21b8a6','#f5a84b','#e875a6','#5d9cec','#9a78d5'];
const levelScore = { Beginner:1, Intermediate:2, Advanced:3 };
const domainFor = (name) => domains.find(d => d.name === name) || domains[1];
const Icon = ({name, size=19}) => {
  const map = {PanelsTopLeft,Server:Code2,Layers:Workflow,BrainCircuit,Sparkles,ShieldCheck,Cloud,Workflow,ChartNoAxesCombined:BarChart3,Database};
  const C = map[name] || Activity; return <C size={size}/>;
};
function scoreFor(profile) {
  if (!profile?.skills?.length) return 0;
  const total = profile.skills.reduce((a,s)=>a+(levelScore[s.level]||1),0);
  return Math.min(100, Math.round((total/(profile.skills.length*3))*100));
}
function App() {
  const [profile,setProfile] = useState(()=>loadProfile());
  const [page,setPage] = useState(()=>loadProfile() ? 'dashboard':'onboarding');
  const [dark,setDark] = useState(false);
  const [mobileOpen,setMobileOpen] = useState(false);
  useEffect(()=>{ if(profile) saveProfile(profile); },[profile]);
  const update = (patch) => setProfile(p=>({...p,...patch}));
  const go = (p) => {setPage(p);setMobileOpen(false);};
  if (!profile || page === 'onboarding') return <Onboarding onComplete={(p)=>{setProfile(p);saveProfile(p);setPage('dashboard')}}/>;
  return <div className={dark?'app-shell dark':'app-shell'}>
    <aside className={`sidebar ${mobileOpen?'mobile-open':''}`}>
      <div className="brand"><div className="brand-mark"><Sparkles size={21}/></div><div><b>skillscope</b><small>CAREER INTELLIGENCE</small></div><button className="icon-btn close-nav" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(([label,id,IC])=><button key={id} className={`nav-item ${page===id?'active':''}`} onClick={()=>go(id)}><IC size={18}/><span>{label}</span>{id==='assistant'&&<span className="new-pill">NEW</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={18}/></div><b>Need a direction?</b><p>Ask SkillScope for a little career clarity.</p><button onClick={()=>go('assistant')}>Ask a question <ArrowUpRight size={14}/></button></div><div className="user-mini"><div className="avatar">{profile.name?.[0]||'S'}</div><div className="user-mini-text"><b>{profile.name}</b><small>{profile.branch}</small></div><button className="icon-btn" onClick={()=>go('profile')}><ChevronDown size={16}/></button></div></div>
    </aside>
    {mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)} />}
    <main className="main-area">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">Workspace <ChevronRight size={14}/> <b>{nav.find(n=>n[1]===page)?.[0]||'Dashboard'}</b></div><div className="top-actions"><span className="date-chip"><span className="live-dot"/> Student workspace</span><button className="icon-btn" onClick={()=>setDark(!dark)} title="Toggle theme">{dark?<Sun size={18}/>:<Moon size={18}/>}</button><button className="top-avatar" onClick={()=>go('profile')}>{profile.name?.[0]||'S'}</button></div></header>
      <div className="page-wrap">
        {page==='dashboard'&&<Dashboard profile={profile} go={go}/>}
        {page==='gap'&&<GapPage profile={profile} update={update}/>}
        {page==='resume'&&<ResumePage/>}
        {page==='trends'&&<TrendsPage/>}
        {page==='analytics'&&<AnalyticsPage/>}
        {page==='impact'&&<ImpactPage/>}
        {page==='assistant'&&<AssistantPage profile={profile}/>}
        {page==='profile'&&<ProfilePage profile={profile} update={update}/>}
        {page==='settings'&&<SettingsPage dark={dark} setDark={setDark} reset={()=>{clearProfile();setProfile(null);setPage('onboarding')}}/>
        }
      </div>
      <footer className="footer">SkillScope <span>•</span> A student career-readiness prototype <span>•</span> Demo market indicators are illustrative</footer>
    </main>
  </div>;
}

function PageTitle({eyebrow,title,desc,action}) { return <div className="page-title"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>; }
function StatCard({label,value,change,icon:IC,tone='violet',sub}) {return <div className="stat-card"><div className={`stat-icon ${tone}`}><IC size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-foot">{change&&<span className="positive">{change}</span>}{sub&&<span>{sub}</span>}</div></div>}
function Dashboard({profile,go}) {
  const readiness=scoreFor(profile), skillCount=profile.skills.length;
  const focus=profile.interests?.[0]||'Backend Development';
  const d=domainFor(focus);
  const acquired=profile.skills.map(s=>s.name);
  const missing=d.skills.filter(s=>!acquired.some(a=>a.toLowerCase()===s.toLowerCase()));
  const dist=Object.entries(skillCatalog).map(([name,skills])=>({name:name.replace(' & ',' / '),value:profile.skills.filter(s=>skills.includes(s.name)).length})).filter(x=>x.value);
  return <>
    <PageTitle eyebrow="MONDAY, YOUR NEXT CHAPTER" title={`Good to see you, ${profile.name.split(' ')[0]} ✨`} desc="A clearer picture of your skills starts with one small step." action={<button className="btn btn-primary" onClick={()=>go('gap')}><Target size={16}/> View skill gaps</button>}/>
    <section className="hero-banner"><div className="hero-copy"><span className="hero-tag"><Sparkles size={13}/> YOUR CAREER SNAPSHOT</span><h2>Build skills that move<br/>your future <em>forward.</em></h2><p>Your current focus is <b>{focus}</b>. Explore what you know, what the industry expects, and what to learn next.</p><button className="btn btn-light" onClick={()=>go('trends')}>Explore industry trends <ArrowUpRight size={16}/></button></div><div className="hero-visual"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit-core"><BrainCircuit size={38}/></div><div className="float-chip chip-a"><Zap size={14}/> Keep learning</div><div className="float-chip chip-b"><TrendingUp size={14}/> Career growth</div><div className="float-chip chip-c">✦ Your potential</div></div></section>
    <div className="stats-grid">
      <StatCard label="Skills added" value={skillCount} icon={Code2} change="Your toolkit" tone="violet"/>
      <StatCard label="Career readiness" value={`${readiness}%`} icon={Gauge} change={readiness>=65?'Good momentum':'Room to grow'} tone="teal"/>
      <StatCard label="Skills to explore" value={missing.length} icon={Target} sub={`for ${focus}`} tone="orange"/>
      <StatCard label="Career interests" value={profile.interests.length} icon={BriefcaseBusiness} change="Selected domains" tone="pink"/>
    </div>
    <div className="content-grid two-one">
      <section className="panel"><div className="panel-head"><div><h3>Your skill landscape</h3><p>Skills you've added, grouped by category</p></div><button className="text-btn" onClick={()=>go('profile')}>Manage skills <ArrowUpRight size={14}/></button></div>
        {dist.length?<div className="chart-box"><ResponsiveContainer width="100%" height={235}><BarChart data={dist} margin={{top:10,right:10,left:-22,bottom:0}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceaf3"/><XAxis dataKey="name" tick={{fontSize:11,fill:'#85839a'}} axisLine={false} tickLine={false}/><YAxis allowDecimals={false} tick={{fontSize:11,fill:'#85839a'}} axisLine={false} tickLine={false}/><Tooltip/><Bar dataKey="value" name="Skills" radius={[7,7,0,0]}>{dist.map((e,i)=><Cell key={e.name} fill={colors[i%colors.length]}/>)}</Bar></BarChart></ResponsiveContainer></div>:<Empty text="Add your skills to see your landscape."/>}
      </section>
      <section className="panel readiness-panel"><div className="panel-head"><div><h3>Readiness score</h3><p>Based on your skill proficiency</p></div><div className="soft-icon"><Gauge/></div></div><div className="score-ring" style={{'--score':readiness*3.6+'deg'}}><div><b>{readiness}%</b><small>READINESS</small></div></div><p className="score-note">{readiness>=70?'You are building a solid foundation. Keep sharpening your skills.': 'A good start. Consistent practice will help you move forward.'}</p><button className="btn btn-outline full" onClick={()=>go('gap')}>See your skill gaps <ChevronRight size={15}/></button></section>
    </div>
    <div className="content-grid two-one lower-grid">
      <section className="panel"><div className="panel-head"><div><h3>Recommended next steps</h3><p>A few practical skills to explore for {focus}</p></div><span className="badge badge-purple">PERSONALIZED</span></div><div className="recommend-list">{missing.slice(0,4).map((s,i)=><div className="recommend-item" key={s}><div className="rec-number">0{i+1}</div><div className="rec-copy"><b>{s}</b><small>{i===0?'Start with fundamentals':i===1?'Build a small hands-on project':'Add this to your learning roadmap'}</small></div><span className="level-tag">{i===0?'High priority':'Recommended'}</span></div>)}</div><button className="text-btn bottom-link" onClick={()=>go('gap')}>View full roadmap <ArrowUpRight size={14}/></button></section>
      <section className="panel profile-snapshot"><div className="panel-head"><div><h3>Career snapshot</h3><p>Your current direction</p></div><GraduationCap className="muted-icon"/></div><div className="snapshot-row"><span>Qualification</span><b>{profile.qualification}</b></div><div className="snapshot-row"><span>Study year</span><b>{profile.year}</b></div><div className="snapshot-row"><span>Education</span><b>{profile.level}</b></div><div className="snapshot-row"><span>Learning goal</span><b>{profile.goals?.[0]||'Skill Development'}</b></div><button className="text-btn bottom-link" onClick={()=>go('profile')}>View profile <ArrowUpRight size={14}/></button></section>
    </div>
  </>;
}
function Empty({text}) {return <div className="empty-state"><div className="empty-icon"><Lightbulb/></div><p>{text}</p></div>}

function GapPage({profile,update}) {
  const [selected,setSelected]=useState(profile.interests?.[0]||domains[1].name);
  const [done,setDone]=useState([]);
  const d=domainFor(selected), names=profile.skills.map(s=>s.name.toLowerCase());
  const acquired=d.skills.filter(s=>names.includes(s.toLowerCase()));
  const missing=d.skills.filter(s=>!names.includes(s.toLowerCase())&&!done.includes(s));
  const pct=Math.round(((acquired.length+done.filter(x=>d.skills.includes(x)).length)/d.skills.length)*100);
  return <><PageTitle eyebrow="KNOW YOUR NEXT MOVE" title="Skill gap analysis" desc="Compare your current toolkit with a practical skill profile for your chosen domain."/>
    <section className="panel"><div className="field-label">Choose a career domain</div><div className="domain-pills">{domains.map(x=><button className={`domain-pill ${selected===x.name?'selected':''}`} onClick={()=>setSelected(x.name)} key={x.name}><Icon name={x.icon} size={16}/>{x.name}</button>)}</div></section>
    <div className="content-grid two-one gap-top"><section className="panel"><div className="panel-head"><div><h3>{selected} readiness</h3><p>Recommended foundation skills for this domain</p></div><span className="badge badge-green">{pct}% MATCH</span></div><div className="progress-track large"><span style={{width:pct+'%'}}/></div><div className="legend-row"><span><i className="dot green"/> Acquired ({acquired.length})</span><span><i className="dot yellow"/> In progress ({done.length})</span><span><i className="dot red"/> To explore ({missing.length})</span></div>
      <div className="skill-check-list">{d.skills.map((s,i)=>{const has=acquired.includes(s),isDone=done.includes(s);return <div className="skill-check" key={s}><div className={`skill-status ${has?'has':isDone?'progress':'missing'}`}>{has?<Check size={15}/>:isDone?<Activity size={15}/>:<Plus size={15}/>}</div><div className="skill-check-copy"><b>{s}</b><small>{has?'Already in your profile':isDone?'Marked as learning':'Recommended for this domain'}</small></div><span className={`status-label ${has?'green-text':isDone?'yellow-text':'red-text'}`}>{has?'Acquired':isDone?'Learning':'Missing'}</span>{!has&&<button className="small-action" onClick={()=>setDone(a=>a.includes(s)?a.filter(x=>x!==s):[...a,s])}>{isDone?'Undo':'Mark learning'}</button>}</div>})}</div>
    </section><section className="panel"><div className="panel-head"><div><h3>Your roadmap</h3><p>Suggested sequence</p></div><BookOpen className="muted-icon"/></div><div className="roadmap">{(missing.length?missing:d.skills.slice(-3)).slice(0,5).map((s,i)=><div className="road-step" key={s}><div className="road-line"><span>{i+1}</span></div><div><b>{s}</b><small>{['Understand the core concepts','Practice with a guided exercise','Build a small project','Review and document your learning','Apply it to a real use case'][i]}</small></div></div>)}</div><div className="callout"><Lightbulb size={17}/><span>Tip: Build one small project that uses multiple skills. Practical proof makes learning stick.</span></div></section></div>
    <section className="panel gap-top"><div className="panel-head"><div><h3>Your current skills</h3><p>Based on your student profile</p></div><span className="badge badge-purple">{profile.skills.length} SKILLS</span></div><div className="tag-cloud">{profile.skills.map(s=><span className="skill-tag" key={s.name}>{s.name}<small>{s.level}</small></span>)}</div></section>
  </>;
}

function ResumePage() {
  const [text,setText]=useState(''); const [fileName,setFileName]=useState(''); const [result,setResult]=useState(null); const [busy,setBusy]=useState(false);
  const analyze=(raw=text)=>{
    const t=raw.toLowerCase();
    const checks=[
      ['Technical skills',/(python|java|react|javascript|sql|django|aws|docker|html|css|node|typescript|git)/.test(t),20],
      ['Projects',/(project|built|developed|implemented|designed|created)/.test(t),20],
      ['Education',/(b\.tech|bca|mca|b\.sc|university|college|degree|education|cgpa|gpa)/.test(t),15],
      ['Experience',/(intern|experience|worked|company|employment)/.test(t),15],
      ['Certifications',/(certif|course|credential|training)/.test(t),10],
      ['Resume structure',/(email|phone|github|linkedin|summary|skills|education)/.test(t),20]
    ];
    const wordCount=t.trim().split(/\s+/).filter(Boolean).length;
    const sectionCount=checks.filter(c=>c[1]).length;
    const detailBonus=Math.min(8, Math.floor(wordCount/80)*2);
    const score=Math.max(10,Math.min(96,checks.reduce((a,c)=>a+(c[1]?c[2]:Math.round(c[2]*.15)),0)+detailBonus));
    setResult({score,checks,hasProjects:checks[1][1],wordCount,sectionCount});
  };
  const readFile=async f=>{
    setFileName(f.name); setResult(null); setBusy(true);
    try {
      if(f.type==='text/plain'||f.name.toLowerCase().endsWith('.txt')) { setText(await f.text()); }
      else if(f.type==='application/pdf'||f.name.toLowerCase().endsWith('.pdf')) {
        const data=new Uint8Array(await f.arrayBuffer());
        const pdf=await pdfjsLib.getDocument({data}).promise;
        let extracted='';
        for(let pageNo=1;pageNo<=pdf.numPages;pageNo++) {
          const page=await pdf.getPage(pageNo); const content=await page.getTextContent();
          extracted += content.items.map(item=>item.str).join(' ')+'\n';
        }
        if(!extracted.trim()) throw new Error('No selectable text found. This PDF may be scanned as images.');
        setText(extracted);
      } else { throw new Error('Please choose a PDF or TXT file.'); }
    } catch(err) { setResult({notice:err.message||'Could not read this file. Please try another PDF or paste the text.'}); }
    finally { setBusy(false); }
  };
  return <><PageTitle eyebrow="PUT YOUR EXPERIENCE IN FOCUS" title="Resume rater" desc="Get a quick, rule-based review of your resume content and find opportunities to improve."/>
    <div className="content-grid two-one"><section className="panel"><div className="panel-head"><div><h3>Upload your resume</h3><p>Upload a text-based PDF or TXT file, or paste your resume text below.</p></div><FileText className="muted-icon"/></div><label className="upload-zone"><input type="file" accept=".pdf,.txt,text/plain,application/pdf" onChange={e=>e.target.files[0]&&readFile(e.target.files[0])}/><div className="upload-icon"><Upload/></div><b>{busy?'Reading your resume…':'Choose a file or drag it here'}</b><small>PDF and TXT supported · Scanned/image-only PDFs may not contain extractable text</small>{fileName&&<span className="file-selected">{fileName}</span>}</label><div className="divider-label"><span>OR PASTE RESUME TEXT</span></div><textarea className="resume-input" value={text} onChange={e=>{setText(e.target.value);setResult(null)}} placeholder="Paste your resume content here... Include your education, skills, projects, experience and certifications."/><button className="btn btn-primary" disabled={text.trim().length<40||busy} onClick={()=>analyze()}><Sparkles size={16}/> Analyze resume</button>{result?.notice&&<div className="callout warning">{result.notice}</div>}</section>
    <section className="panel"><div className="panel-head"><div><h3>What gets reviewed?</h3><p>A transparent checklist, not an AI verdict.</p></div><Award className="muted-icon"/></div>{[['Technical skills','Relevant tools and technologies'],['Projects','Evidence of hands-on work'],['Education','Qualification and institution'],['Experience','Internships and work exposure'],['Certifications','Courses and credentials'],['Structure','Contact and section signals']].map(([a,b],i)=><div className="review-row" key={a}><span className="review-number">0{i+1}</span><div><b>{a}</b><small>{b}</small></div></div>)}<div className="callout"><Lightbulb size={17}/><span>The score is calculated from the sections and details found in your resume. It is a demo checklist, not an actual recruiter or AI assessment.</span></div></section></div>
    {result&&!result.notice&&<section className="panel result-panel"><div className="panel-head"><div><h3>Your resume snapshot</h3><p>Rule-based content signals from the text you provided.</p></div><span className="badge badge-purple">PROTOTYPE REVIEW</span></div><div className="resume-result"><div className="result-score"><b>{result.score}</b><span>/100</span><small>CONTENT SCORE</small></div><div className="result-breakdown">{result.checks.map(([name,ok,points])=><div className="breakdown-row" key={name}><div><b>{name}</b><small>{ok?'Relevant signals found':'Add more detail in this section'}</small></div><strong>{ok?points:Math.round(points*.15)}/{points}</strong></div>)}</div></div><div className="callout"><Lightbulb size={17}/><span>{result.hasProjects?'Your text mentions project work. Strengthen it with measurable outcomes and links.':'Add 2–3 projects with the problem, your contribution, technologies and outcome.'} Your resume contains approximately {result.wordCount} words and {result.sectionCount} of 6 checklist areas.</span></div></section>}
  </>;
}
function TrendsPage() {
  return <><PageTitle eyebrow="FOLLOW THE SIGNALS" title="Industry trends" desc="Explore technology areas and skills that are receiving attention across the industry."/>
    <div className="content-grid two-one"><section className="panel"><div className="panel-head"><div><h3>Trending skills to explore</h3><p>Curated learning themes for student exploration — not a vacancy ranking.</p></div><TrendingUp className="muted-icon"/></div><div className="trend-year-grid">{[2025,2026].map(y=><div className="trend-year" key={y}><span className="year-label">{y} WATCHLIST</span><h3>Top skills to watch</h3>{trendSkills[y].map((s,i)=><div className="rank-row" key={s}><span>{String(i+1).padStart(2,'0')}</span><b>{s}</b><ArrowUpRight size={14}/></div>)}</div>)}</div></section><section className="panel"><div className="panel-head"><div><h3>Explore domains</h3><p>Ten paths, different strengths</p></div><LayersIcon/></div><div className="domain-mini-list">{domains.map((d,i)=><div className="domain-mini" key={d.name}><span className="domain-mini-icon" style={{background:colors[i%colors.length]+'18',color:colors[i%colors.length]}}><Icon name={d.icon}/></span><div><b>{d.name}</b><small>{d.trends.slice(0,2).join(' · ')}</small></div><ChevronRight size={15}/></div>)}</div></section></div>
    <section className="domain-card-grid">{domains.map((d,i)=><article className="domain-card" key={d.name}><div className="domain-card-top"><span className="domain-mini-icon" style={{background:colors[i%colors.length]+'18',color:colors[i%colors.length]}}><Icon name={d.icon}/></span><span className="badge badge-neutral">DOMAIN {String(i+1).padStart(2,'0')}</span></div><h3>{d.name}</h3><p>{d.ai}</p><div className="tag-cloud">{d.trends.map(t=><span className="tiny-tag" key={t}>{t}</span>)}</div></article>)}</section>
  </>;
}
function LayersIcon(){return <Layers size={19} className="muted-icon"/>}
function AnalyticsPage() {
  const [selected,setSelected]=useState('Frontend');
  const key=domainKeys.find(x=>x[1]===selected);
  const rows=demoMarket.map(r=>({year:r.year,index:r[selected]}));
  const start=rows[0].index,end=rows[2].index,change=Math.round((end-start)/start*100);
  return <><PageTitle eyebrow="SEE THE BIGGER PICTURE" title="Recruitment analytics" desc="Compare illustrative technology-demand indices across recent years. These are demo values, not verified job-opening counts."/>
    <div className="notice-bar"><Activity size={17}/><span><b>Demo data:</b> This normalized index is included to demonstrate chart interaction. It does not represent actual hiring volume, recruitment percentages or a measured job-market forecast.</span></div>
    <section className="panel"><div className="panel-head"><div><h3>Technology domain comparison</h3><p>Choose a domain to inspect its illustrative index.</p></div><span className="badge badge-orange">ILLUSTRATIVE INDEX</span></div><div className="domain-pills analytics-pills">{domainKeys.map(([name,k])=><button key={k} className={`domain-pill ${selected===k?'selected':''}`} onClick={()=>setSelected(k)}>{name}</button>)}</div><div className="analytics-summary"><div><small>SELECTED DOMAIN</small><b>{key[0]}</b></div><div><small>2024 INDEX</small><b>100</b></div><div><small>2026 INDEX</small><b>{end}</b></div><div><small>DEMO CHANGE</small><b className={change>=0?'positive':'negative'}>{change>0?'+':''}{change}%</b></div></div><div className="chart-box tall"><ResponsiveContainer width="100%" height={310}><LineChart data={rows} margin={{top:15,right:18,left:0,bottom:5}}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eceaf3"/><XAxis dataKey="year" tick={{fill:'#85839a'}} axisLine={false} tickLine={false}/><YAxis domain={['auto','auto']} tick={{fill:'#85839a'}} axisLine={false} tickLine={false}/><Tooltip/><Line type="monotone" dataKey="index" name="Illustrative index" stroke="#7665ee" strokeWidth={3} dot={{r:6,fill:'#7665ee',stroke:'#fff',strokeWidth:2}}/></LineChart></ResponsiveContainer></div></section>
    <section className="panel gap-top"><div className="panel-head"><div><h3>All domains at a glance</h3><p>Illustrative index values, with 2024 set to 100 for each domain.</p></div></div><div className="table-wrap"><table><thead><tr><th>Technology domain</th><th>2024</th><th>2025</th><th>2026</th><th>Demo movement</th></tr></thead><tbody>{domainKeys.map(([name,k])=>{const a=demoMarket[0][k],b=demoMarket[1][k],c=demoMarket[2][k];return <tr key={k}><td><b>{name}</b></td><td>{a}</td><td>{b}</td><td>{c}</td><td><span className={c>=a?'positive':'negative'}>{c>=a?'+':''}{Math.round((c-a)/a*100)}%</span></td></tr>})}</tbody></table></div></section>
  </>;
}
function ImpactPage() {
  const [selected,setSelected]=useState(domains[0].name),d=domainFor(selected);
  return <><PageTitle eyebrow="WORKING WITH THE CHANGE" title="AI impact explorer" desc="Understand which tasks are being assisted by AI — and where human judgement still matters."/><section className="panel"><div className="domain-pills">{domains.map(x=><button key={x.name} className={`domain-pill ${selected===x.name?'selected':''}`} onClick={()=>setSelected(x.name)}><Icon name={x.icon} size={16}/>{x.name}</button>)}</div><div className="impact-heading"><div className="impact-symbol"><BrainCircuit size={30}/></div><div><span className="eyebrow">AI & THE FUTURE OF WORK</span><h2>{d.name}</h2><p>{d.ai}</p></div></div><div className="content-grid two"><div className="impact-box automation"><div className="impact-box-title"><Zap size={18}/><h3>AI can assist with</h3></div><ul>{['First drafts and repetitive boilerplate','Summarizing documentation and information','Generating test ideas and code suggestions','Automating routine or repetitive workflows'].map(x=><li key={x}>{x}</li>)}</ul></div><div className="impact-box human"><div className="impact-box-title"><Users size={18}/><h3>Human expertise matters</h3></div><ul>{['Understanding real user and business needs','Architecture, trade-offs and system decisions','Security, reliability and quality ownership','Critical thinking, collaboration and accountability'].map(x=><li key={x}>{x}</li>)}</ul></div></div><div className="impact-skills"><h3>Skills worth strengthening</h3><div className="tag-cloud">{d.skills.map(s=><span className="skill-tag" key={s}>{s}</span>)}</div></div><div className="callout"><Lightbulb size={17}/><span>AI changes tasks and workflows; it does not automatically mean a whole career disappears. Build fundamentals and learn to use AI tools responsibly.</span></div></section></>;
}

function AssistantPage({profile}) {
  const [input,setInput]=useState(''),[messages,setMessages]=useState([{from:'bot',text:`Hi ${profile.name.split(' ')[0]}! I'm the SkillScope career assistant prototype. Ask me about skills, technology choices, or career paths. I'll use your interests in ${profile.interests.join(' and ')||'technology'} as context.`}]);
  const suggestions=['FastAPI vs Django in 2026?','Is frontend development still worth learning?','What should I learn for a backend internship?','AWS vs Azure for beginners?'];
  const answer=(q)=>{const t=q.toLowerCase(),focus=profile.interests?.[0]||'Backend Development';
    if(t.includes('fastapi')||t.includes('django'))return 'FastAPI is a strong choice for lightweight, API-first services and Python type-hint-based development. Django provides a batteries-included framework with ORM, authentication, admin and a mature ecosystem. If you are learning backend fundamentals or building a complete web app, Django is a practical foundation; if your focus is focused APIs, async patterns or AI-service integration, explore FastAPI next. Learn HTTP, REST, databases, authentication and testing alongside either choice.';
    if(t.includes('frontend'))return 'Frontend is still an important part of product development. AI can generate common UI code, so strengthen JavaScript fundamentals, React, accessibility, responsive design, performance, testing and the ability to turn unclear product needs into a usable experience. Build projects that show thoughtful UX and reliable integration with APIs.';
    if(t.includes('backend')||t.includes('intern'))return `For a backend internship, build a strong base in one language (Python is already in your profile if you have selected it), HTTP and REST APIs, SQL and database design, authentication, Git, testing and deployment basics. For your ${focus} interest, add a project with clear API documentation and error handling.`;
    if(t.includes('aws')||t.includes('azure'))return 'Both AWS and Azure are widely used cloud platforms. Start with cloud fundamentals: compute, storage, networking, IAM, monitoring and pricing. Choose one platform for hands-on practice based on the ecosystem around you, then learn transferable cloud concepts before exploring the second.';
    if(t.includes('ai')||t.includes('replace'))return 'AI is changing how developers write, test and document code. Routine tasks can be accelerated, but problem framing, system design, security, debugging, product judgement and accountability remain important. Treat AI as a tool: verify its output, understand the fundamentals and build projects where you can explain every decision.';
    if(t.includes('cyber'))return 'Start cybersecurity with networking, Linux, operating-system fundamentals, scripting, web security basics and ethical practice in legal labs. Then explore a path such as application security, cloud security, defensive monitoring or incident response. Build a documented home lab rather than testing systems without permission.';
    if(t.includes('skill')||t.includes('learn'))return `Based on your profile, you have ${profile.skills.length} listed skills and your first interest is ${focus}. Pick one target role, compare its core requirements with your current skills, and build one small project that demonstrates the missing skills. Consistent depth is more useful than collecting many tool names.`;
    return `A useful way to approach "${q}" is to connect it to your target role. Your current interests include ${profile.interests.join(', ')||'technology'}. Compare fundamentals, practical projects, ecosystem and job descriptions rather than choosing a tool only because it is trending. Tell me the role or level you're targeting and I can narrow the guidance.`;
  };
  const send=(q=input)=>{if(!q.trim())return;setMessages(m=>[...m,{from:'user',text:q},{from:'bot',text:answer(q)}]);setInput('');};
  return <><PageTitle eyebrow="A LITTLE CAREER CLARITY" title="Ask SkillScope" desc="A guided career Q&A prototype that considers your selected interests and skills."/><div className="chat-layout"><section className="chat-panel"><div className="chat-head"><div className="chat-bot-avatar"><Sparkles/></div><div><b>SkillScope assistant</b><small><span className="live-dot"/> Prototype knowledge base · Profile-aware</small></div><span className="badge badge-orange">NOT LIVE AI</span></div><div className="chat-messages">{messages.map((m,i)=><div className={`message-row ${m.from}`} key={i}><div className="message-avatar">{m.from==='bot'?<Sparkles size={15}/>:profile.name[0]}</div><div className="message-bubble">{m.text}</div></div>)}</div><div className="suggestion-area"><small>TRY ASKING</small><div>{suggestions.map(s=><button key={s} onClick={()=>send(s)}>{s}<ArrowUpRight size={13}/></button>)}</div></div><form className="chat-input-row" onSubmit={e=>{e.preventDefault();send()}}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask about a technology or career path..."/><button className="send-btn" type="submit"><ArrowUpRight size={18}/></button></form></section><aside className="panel chat-context"><div className="panel-head"><div><h3>Your context</h3><p>Used to tailor guidance</p></div><UserRound className="muted-icon"/></div><div className="context-row"><span>Primary interest</span><b>{profile.interests[0]||'Not selected'}</b></div><div className="context-row"><span>Skills in profile</span><b>{profile.skills.length}</b></div><div className="context-row"><span>Study level</span><b>{profile.year}</b></div><div className="tag-cloud">{profile.skills.slice(0,8).map(s=><span className="tiny-tag" key={s.name}>{s.name}</span>)}</div><div className="callout"><Lightbulb size={16}/><span>Prototype responses use a small local knowledge base. Verify current market claims with reliable sources.</span></div></aside></div></>;
}

function ProfilePage({profile,update}) {
  const [form,setForm]=useState(profile),[newSkill,setNewSkill]=useState(''),[newLevel,setNewLevel]=useState('Beginner'),[saved,setSaved]=useState(false);
  useEffect(()=>setForm(profile),[profile]);
  const change=(k,v)=>setForm(f=>({...f,[k]:v}));
  const toggle=(k,v)=>change(k,form[k].includes(v)?form[k].filter(x=>x!==v):[...form[k],v]);
  const addSkill=()=>{if(newSkill.trim()&&!form.skills.some(s=>s.name.toLowerCase()===newSkill.trim().toLowerCase())){change('skills',[...form.skills,{name:newSkill.trim(),level:newLevel}]);setNewSkill('')}};
  const save=()=>{update(form);setSaved(true);setTimeout(()=>setSaved(false),2200)};
  return <><PageTitle eyebrow="YOUR STUDENT IDENTITY" title="My profile" desc="Keep your learning profile current so your recommendations stay relevant." action={<button className="btn btn-primary" onClick={save}><Check size={16}/> Save changes</button>}/>
    <section className="panel profile-edit"><div className="profile-cover"><div className="profile-big-avatar">{form.name?.[0]||'S'}</div><div><h2>{form.name}</h2><p>{form.branch} · {form.college}</p></div><span className="badge badge-green">STUDENT PROFILE</span></div><div className="form-grid">{[['Full name','name'],['Email address','email'],['College / University','college'],['Qualification','qualification'],['Education level','level'],['Current year','year'],['Branch / specialization','branch']].map(([label,k])=><label className="form-field" key={k}><span>{label}</span><input value={form[k]||''} onChange={e=>change(k,e.target.value)}/></label>)}</div><div className="profile-section"><h3>Career interests</h3><div className="choice-grid">{domains.map(d=><button key={d.name} className={`choice-chip ${form.interests.includes(d.name)?'chosen':''}`} onClick={()=>toggle('interests',d.name)}><span>{form.interests.includes(d.name)?'✓':'+'}</span>{d.name}</button>)}</div></div><div className="profile-section"><h3>Learning goals</h3><div className="choice-grid">{['Internship','Placement','Freelancing','Higher Studies','Skill Development'].map(g=><button key={g} className={`choice-chip ${form.goals.includes(g)?'chosen':''}`} onClick={()=>toggle('goals',g)}><span>{form.goals.includes(g)?'✓':'+'}</span>{g}</button>)}</div></div><div className="profile-section"><h3>Your skills</h3><div className="add-skill-row"><input value={newSkill} onChange={e=>setNewSkill(e.target.value)} placeholder="Add a skill..."/><select value={newLevel} onChange={e=>setNewLevel(e.target.value)}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select><button className="btn btn-primary" onClick={addSkill}><Plus size={15}/> Add</button></div><div className="editable-skills">{form.skills.map((s,i)=><div className="editable-skill" key={s.name}><b>{s.name}</b><select value={s.level} onChange={e=>change('skills',form.skills.map((x,j)=>j===i?{...x,level:e.target.value}:x))}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select><button className="remove-skill" onClick={()=>change('skills',form.skills.filter((_,j)=>j!==i))}><X size={15}/></button></div>)}</div></div>{saved&&<div className="success-toast"><Check size={16}/> Profile saved successfully</div>}</section>
  </>;
}
function SettingsPage({dark,setDark,reset}) {return <><PageTitle eyebrow="MAKE IT YOURS" title="Settings" desc="Manage your workspace preferences and local demo data."/><section className="panel settings-panel"><div className="setting-row"><div className="setting-icon"><Sun/></div><div><b>Appearance</b><small>Switch between light and dark workspace themes.</small></div><button className={`toggle ${dark?'on':''}`} onClick={()=>setDark(!dark)}><span/></button></div><div className="setting-row"><div className="setting-icon"><Database/></div><div><b>Local data storage</b><small>Your profile is stored in this browser using localStorage.</small></div><span className="badge badge-green">ENABLED</span></div><div className="setting-row danger-setting"><div className="setting-icon"><X/></div><div><b>Reset student workspace</b><small>Delete this local profile and return to the onboarding screen.</small></div><button className="btn btn-danger" onClick={()=>{if(confirm('Reset your SkillScope profile on this browser?'))reset()}}>Reset profile</button></div></section></>}

function Onboarding({onComplete}) {
  const [step,setStep]=useState(0),[data,setData]=useState({name:'',email:'',college:'',qualification:'B.Tech',level:'Undergraduate',year:'2nd Year',branch:'Computer Science',interests:[],goals:['Internship'],skills:[]});
  const [skillSearch,setSkillSearch]=useState('');
  const set=(k,v)=>setData(d=>({...d,[k]:v}));
  const toggle=(k,v)=>set(k,data[k].includes(v)?data[k].filter(x=>x!==v):[...data[k],v]);
  const add=(name)=>{if(!data.skills.some(s=>s.name===name))set('skills',[...data.skills,{name,level:'Beginner'}]);};
  const steps=['About you','Career interests','Your skills','Your goals'];
  const valid=step===0?data.name.trim()&&data.email.includes('@')&&data.college.trim():step===1?data.interests.length>0:step===2?data.skills.length>0:true;
  const finish=()=>onComplete({...data,createdAt:new Date().toISOString()});
  return <div className="onboarding"><div className="onboard-top"><div className="brand"><div className="brand-mark"><Sparkles size={21}/></div><div><b>skillscope</b><small>CAREER INTELLIGENCE</small></div></div><span>STUDENT ONBOARDING</span></div><div className="onboard-layout"><div className="onboard-intro"><span className="hero-tag"><Sparkles size={13}/> YOUR NEXT CHAPTER STARTS HERE</span><h1>Understand your skills.<br/><em>Discover your future.</em></h1><p>A little clarity can change your direction. Tell us where you are today, and we'll help you see what to explore next.</p><div className="onboard-benefits"><div><Target/> <span>Find your skill gaps</span></div><div><TrendingUp/> <span>Explore industry signals</span></div><div><BrainCircuit/> <span>Make informed career choices</span></div></div><div className="onboard-decoration"><div className="deco-circle one"/><div className="deco-circle two"/><div className="deco-star">✦</div></div></div><div className="onboard-card"><div className="step-progress"><div>{steps.map((s,i)=><span className={i<=step?'done':''} key={s}/>)}</div><small>STEP {step+1} OF 4</small></div><div className="step-heading"><span className="eyebrow">LET'S GET TO KNOW YOU</span><h2>{['A little about you','What interests you?','What do you know today?','What are you working towards?'][step]}</h2><p>{['Your profile helps us personalize your experience.','Choose the areas you might like to explore.','Select skills you have some experience with.','Choose the outcome you are preparing for.'][step]}</p></div>
    {step===0&&<div className="form-grid one-col"><label className="form-field"><span>Full name *</span><input value={data.name} onChange={e=>set('name',e.target.value)} placeholder="e.g. Aarav Sharma"/></label><label className="form-field"><span>Email address *</span><input type="email" value={data.email} onChange={e=>set('email',e.target.value)} placeholder="you@example.com"/></label><label className="form-field"><span>College / University *</span><input value={data.college} onChange={e=>set('college',e.target.value)} placeholder="Your institution"/></label><div className="form-grid two-fields"><label className="form-field"><span>Qualification</span><select value={data.qualification} onChange={e=>set('qualification',e.target.value)}>{['Diploma','B.Tech','BCA','MCA','B.Sc','M.Tech','Other'].map(x=><option>{x}</option>)}</select></label><label className="form-field"><span>Education level</span><select value={data.level} onChange={e=>set('level',e.target.value)}><option>Undergraduate</option><option>Postgraduate</option></select></label><label className="form-field"><span>Current year</span><select value={data.year} onChange={e=>set('year',e.target.value)}>{['1st Year','2nd Year','3rd Year','4th Year','Final Year'].map(x=><option>{x}</option>)}</select></label><label className="form-field"><span>Branch</span><select value={data.branch} onChange={e=>set('branch',e.target.value)}>{['Computer Science','Information Technology','AI & ML','Data Science','ECE','Other'].map(x=><option>{x}</option>)}</select></label></div></div>}
    {step===1&&<div className="onboard-choice-grid">{domains.map(d=><button key={d.name} className={`onboard-choice ${data.interests.includes(d.name)?'chosen':''}`} onClick={()=>toggle('interests',d.name)}><Icon name={d.icon}/><span>{d.name}</span><i>{data.interests.includes(d.name)?'✓':'+'}</i></button>)}</div>}
    {step===2&&<><div className="skill-search"><Search size={16}/><input value={skillSearch} onChange={e=>setSkillSearch(e.target.value)} placeholder="Search skills to add..."/></div><div className="skill-picker">{Object.entries(skillCatalog).map(([group,skills])=>{const filtered=skills.filter(s=>s.toLowerCase().includes(skillSearch.toLowerCase()));if(!filtered.length)return null;return <div className="skill-group" key={group}><b>{group}</b><div>{filtered.map(s=><button key={s} className={`skill-option ${data.skills.some(x=>x.name===s)?'picked':''}`} onClick={()=>data.skills.some(x=>x.name===s)?set('skills',data.skills.filter(x=>x.name!==s)):add(s)}>{data.skills.some(x=>x.name===s)?'✓':'+'} {s}</button>)}</div></div>})}</div>{data.skills.length>0&&<div className="selected-skills"><b>{data.skills.length} selected</b>{data.skills.map(s=><div key={s.name}><span>{s.name}</span><select value={s.level} onChange={e=>set('skills',data.skills.map(x=>x.name===s.name?{...x,level:e.target.value}:x))}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>)}</div>}</>}
    {step===3&&<div className="goal-list">{['Internship','Placement','Freelancing','Higher Studies','Skill Development'].map(g=><button className={`goal-option ${data.goals.includes(g)?'chosen':''}`} onClick={()=>toggle('goals',g)} key={g}><span className="goal-check">{data.goals.includes(g)?'✓':''}</span><div><b>{g}</b><small>{({Internship:'Prepare for practical industry experience',Placement:'Get ready for your first full-time role',Freelancing:'Build skills for independent projects', 'Higher Studies':'Prepare for advanced education','Skill Development':'Strengthen your technical foundation'})[g]}</small></div><ChevronRight size={17}/></button>)}</div>}
    <div className="onboard-actions">{step>0&&<button className="btn btn-outline" onClick={()=>setStep(step-1)}>Back</button>}<button className="btn btn-primary" disabled={!valid} onClick={()=>step<3?setStep(step+1):finish()}>{step===3?'Build my dashboard':'Continue'} <ArrowUpRight size={16}/></button></div><div className="onboard-foot">Your information stays in this browser for this demo.</div>
  </div></div></div>;
}
export default App;