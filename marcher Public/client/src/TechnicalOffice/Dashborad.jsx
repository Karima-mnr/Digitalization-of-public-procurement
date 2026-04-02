// src/technical/pages/TechnicalDashboard.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FlaskConical, RefreshCw, Search, AlertCircle,
  FolderOpen, CheckCircle, Clock, TrendingUp, LogOut,
  ChevronRight, LayoutDashboard, Settings, HelpCircle,
  Menu, X, Package, Layers, Calendar, ArrowUpRight,
  Activity
} from 'lucide-react';
import api from '../api/axios';

/* ─── Tokens ─────────────────────────────────────────────────────────────── */
const C = {
  900:'#191900', 800:'#202000', 700:'#404020',
  600:'#406020', 500:'#608040', 400:'#80a060',
  300:'#808060', 200:'#b4b478', 100:'#e8e8d0', 50:'#f4f3ec',
  border:'#d4d0a0', borderL:'#e8e8d0',
};

/* ─── Styles ─────────────────────────────────────────────────────────────── */
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:'Plus Jakarta Sans',sans-serif; background:${C[50]}; }
    .db   { font-family:'Plus Jakarta Sans',sans-serif; }
    .mono { font-family:'JetBrains Mono',monospace; }

    @keyframes fadeUp  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
    @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
    @keyframes shimmer { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
    @keyframes spin    { to{transform:rotate(360deg)} }

    .fu   { animation:fadeUp .48s cubic-bezier(.22,1,.36,1) both; }
    .fi   { animation:fadeIn .3s ease both; }
    .sp   { animation:spin .8s linear infinite; }
    .fu-1 { animation-delay:.05s; }
    .fu-2 { animation-delay:.1s; }
    .fu-3 { animation-delay:.15s; }
    .fu-4 { animation-delay:.2s; }

    .skel {
      background:linear-gradient(90deg,${C[100]} 25%,${C[50]} 50%,${C[100]} 75%);
      background-size:600px 100%;
      animation:shimmer 1.5s infinite;
      border-radius:8px;
    }

    .stat-card {
      background:#fff; border-radius:20px; border:1.5px solid ${C.border};
      padding:22px; transition:all .22s ease;
    }
    .stat-card:hover {
      transform:translateY(-5px);
      box-shadow:0 16px 40px rgba(32,32,0,.1);
      border-color:${C[300]};
    }

    .proj-card {
      background:#fff; border-radius:20px; border:1.5px solid ${C.border};
      overflow:hidden; cursor:pointer; transition:all .22s ease;
    }
    .proj-card:hover {
      transform:translateY(-5px);
      box-shadow:0 20px 48px rgba(32,32,0,.12);
      border-color:${C[300]};
    }
    .proj-card:active { transform:translateY(-2px); }

    .sb-item {
      display:flex; align-items:center; gap:12px;
      width:100%; padding:11px 14px; margin-bottom:4px;
      border:none; border-radius:12px;
      background:transparent; color:${C[200]};
      cursor:pointer; font-size:13px; font-weight:600;
      transition:all .18s ease; text-align:left;
      font-family:'Plus Jakarta Sans',sans-serif;
    }
    .sb-item:hover { background:${C[700]}; color:#fff; transform:translateX(3px); }
    .sb-item.sb-on { background:${C[600]}; color:#fff; font-weight:700; }
    .sb-item.sb-on:hover { background:${C[500]}; transform:none; }

    .filter-btn {
      display:flex; align-items:center; gap:5px;
      padding:7px 16px; border:none; border-radius:40px;
      font-size:12px; font-weight:700; cursor:pointer;
      transition:all .15s; font-family:'Plus Jakarta Sans',sans-serif;
    }

    .search-input {
      width:100%; padding:11px 16px 11px 42px;
      border:1.5px solid ${C.border}; border-radius:40px;
      font-size:13px; background:#fff; outline:none;
      transition:all .2s; font-family:'Plus Jakarta Sans',sans-serif; color:${C[800]};
    }
    .search-input:focus { border-color:${C[600]}; box-shadow:0 0 0 3px rgba(64,96,32,.1); }

    .icon-btn {
      padding:9px; border:1.5px solid ${C.border}; background:#fff;
      border-radius:40px; cursor:pointer; transition:all .15s;
      display:flex; align-items:center; justify-content:center;
    }
    .icon-btn:hover { background:${C[100]}; border-color:${C[300]}; }

    ::-webkit-scrollbar { width:5px; }
    ::-webkit-scrollbar-track { background:${C[100]}; border-radius:10px; }
    ::-webkit-scrollbar-thumb { background:${C[300]}; border-radius:10px; }

    @media (max-width:1024px) {
      .sb-desktop { display:none !important; }
      .main-wrap  { margin-left:0 !important; }
    }
    @media (min-width:1025px) { .mobile-bar { display:none !important; } }
    @media (max-width:900px)  { .stats-grid { grid-template-columns:1fr 1fr !important; } }
    @media (max-width:700px)  { .cards-grid { grid-template-columns:1fr !important; } }
  `}</style>
);

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const fmtDate  = d => d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '—';
const fmtMoney = n => n ? new Intl.NumberFormat('fr-DZ').format(n)+' DA' : '—';

/* ─── Stat Card ──────────────────────────────────────────────────────────── */
const StatCard = ({ icon:Icon, labelEN, labelAR, value, trend, bg, ic, glow, delay='' }) => (
  <div className={`stat-card db fu ${delay}`}>
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
      <div style={{width:44,height:44,borderRadius:14,background:bg,
        display:'flex',alignItems:'center',justifyContent:'center',
        boxShadow:`0 4px 12px ${glow}`}}>
        <Icon style={{width:20,height:20,color:ic}}/>
      </div>
      {trend && (
        <div style={{display:'flex',alignItems:'center',gap:4,background:bg,
          padding:'4px 10px',borderRadius:20,fontSize:11,fontWeight:700,color:ic}}>
          <ArrowUpRight style={{width:12,height:12}}/>{trend}
        </div>
      )}
    </div>
    <p style={{fontSize:30,fontWeight:800,color:C[800],lineHeight:1,marginBottom:4}}>{value}</p>
    <p style={{fontSize:13,fontWeight:700,color:C[700]}}>{labelEN}</p>
    <p style={{fontSize:10,fontWeight:600,color:C[300],marginTop:2,direction:'rtl',textAlign:'right'}}>{labelAR}</p>
  </div>
);

/* ─── Project Card ───────────────────────────────────────────────────────── */
const ProjectCard = ({ project, onClick, delay='' }) => {
  const technDone  = project.technicalDocs?.isCompleted ?? false;
  const adminDone  = project.adminInfo?.isCompleted ?? false;
  const lots       = project.technicalDocs?.lots ?? [];
  const lotsCount  = lots.length;
  const itemsCount = lots.reduce((a,l) => a+(l.items?.length??0), 0);
  const budget     = lots.reduce((a,l) => a+(l.items?.reduce((b,i) => b+(i.amount??i.montant??0),0)??0), 0);
  const isConsult  = project.type === 'consultation';
  const completedSteps = [lotsCount>0, adminDone, technDone].filter(Boolean).length;
  const pct = Math.round((completedSteps/3)*100);

  return (
    <div className={`proj-card db fu ${delay}`} onClick={onClick}>
      {/* Progress stripe */}
      <div style={{height:4,background:C[100],position:'relative'}}>
        <div style={{position:'absolute',top:0,left:0,height:'100%',width:`${pct}%`,
          transition:'width .5s',
          background:technDone
            ? `linear-gradient(90deg,${C[700]},${C[500]})`
            : 'linear-gradient(90deg,#a08020,#d4b040)'}}/>
      </div>

      <div style={{padding:'16px 18px 18px'}}>
        {/* Badges */}
        <div style={{display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:12}}>
          <div style={{display:'flex',gap:5,flexWrap:'wrap'}}>
            <span style={{fontSize:10,fontWeight:800,padding:'3px 9px',borderRadius:999,
              background:technDone?'rgba(64,96,32,.1)':'rgba(180,160,32,.08)',
              color:technDone?C[600]:'#7a6010'}}>
              {technDone ? '✓ Completed / مكتمل' : '⏳ Needs Input / يحتاج'}
            </span>
            <span style={{fontSize:10,fontWeight:700,padding:'3px 9px',borderRadius:999,
              background:isConsult?'rgba(74,32,128,.07)':'rgba(26,58,106,.07)',
              color:isConsult?'#4a2080':'#1a3a6a'}}>
              {isConsult?'Consultation':'Bon Commande'}
            </span>
          </div>
          {technDone && <CheckCircle style={{width:15,height:15,color:C[600],flexShrink:0}}/>}
        </div>

        {/* Name */}
        <h3 style={{fontSize:14,fontWeight:800,color:C[800],marginBottom:4,lineHeight:1.4,
          display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>
          {project.projectName}
        </h3>
        <div style={{display:'flex',alignItems:'center',gap:4,marginBottom:14,color:C[300],fontSize:11}}>
          <Calendar style={{width:11,height:11}}/>{fmtDate(project.updatedAt)}
        </div>

        {/* Progress */}
        <div style={{marginBottom:14}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:5}}>
            <span style={{fontSize:10,fontWeight:700,color:C[300]}}>Progress / التقدم</span>
            <span style={{fontSize:10,fontWeight:800,color:technDone?C[600]:'#8a7020'}}>{pct}%</span>
          </div>
          <div style={{height:5,background:C[100],borderRadius:999,overflow:'hidden'}}>
            <div style={{height:'100%',width:`${pct}%`,borderRadius:999,
              background:technDone?`linear-gradient(90deg,${C[600]},${C[400]})`:'linear-gradient(90deg,#c8a030,#e0c050)'}}/>
          </div>
        </div>

        {/* Mini stats */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,marginBottom:14}}>
          {[
            {icon:Layers, val:lotsCount, lEN:'Lots',   lAR:'أقسام'},
            {icon:Package,val:itemsCount,lEN:'Items',  lAR:'عناصر'},
            {icon:Activity,val:budget>0?fmtMoney(budget):'—',lEN:'Budget',lAR:'الميزانية',mono:budget>0},
          ].map(({icon:Icon,val,lEN,lAR,mono}) => (
            <div key={lEN} style={{background:C[50],borderRadius:10,padding:'8px 5px',
              textAlign:'center',border:`1px solid ${C.borderL}`}}>
              <p className={mono?'mono':''} style={{fontSize:mono?9:16,fontWeight:800,color:C[700],
                lineHeight:1,wordBreak:'break-all'}}>{val}</p>
              <p style={{fontSize:9,fontWeight:600,color:C[300],marginTop:3}}>{lEN}</p>
              <p style={{fontSize:8,color:C[200],direction:'rtl'}}>{lAR}</p>
            </div>
          ))}
        </div>

        {/* Step pills */}
        <div style={{display:'flex',gap:5,marginBottom:14,flexWrap:'wrap'}}>
          {[
            {lEN:'Admin',lAR:'إداري',   done:adminDone},
            {lEN:'Lots', lAR:'الأقسام', done:lotsCount>0},
            {lEN:'Tech', lAR:'تقني',    done:technDone},
          ].map(({lEN,lAR,done}) => (
            <span key={lEN} style={{display:'inline-flex',alignItems:'center',gap:4,
              padding:'3px 8px',borderRadius:999,fontSize:10,fontWeight:700,
              background:done?'rgba(64,96,32,.1)':'#f4f3ec',
              color:done?C[600]:C[300],
              border:done?`1px solid ${C[200]}`:`1px solid ${C.borderL}`}}>
              {done
                ?<CheckCircle style={{width:9,height:9}}/>
                :<Clock       style={{width:9,height:9}}/>}
              {lEN}&nbsp;/&nbsp;{lAR}
            </span>
          ))}
        </div>

        {/* CTA */}
        <button style={{
          width:'100%',display:'flex',alignItems:'center',justifyContent:'center',gap:7,
          padding:'10px',borderRadius:12,border:'none',cursor:'pointer',
          fontSize:12,fontWeight:800,
          background:technDone?C[100]:`linear-gradient(135deg,#304818,${C[600]})`,
          color:technDone?C[700]:'#fff',
          boxShadow:technDone?'none':'0 3px 10px rgba(64,96,32,.3)',
          fontFamily:'Plus Jakarta Sans,sans-serif',transition:'all .15s',
        }}>
          <FlaskConical style={{width:13,height:13}}/>
          {technDone?'View / Edit  —  عرض / تعديل':'Fill Technical  —  إملأ الجزء التقني'}
          <ChevronRight style={{width:13,height:13,marginLeft:'auto'}}/>
        </button>
      </div>
    </div>
  );
};

/* ─── Skeleton ───────────────────────────────────────────────────────────── */
const SkeletonCard = () => (
  <div style={{background:'#fff',borderRadius:20,border:`1.5px solid ${C.border}`,padding:18}}>
    <div style={{height:4,background:C[100],marginBottom:16}}/>
    <div style={{display:'flex',gap:8,marginBottom:12}}>
      <div className="skel" style={{width:100,height:20}}/><div className="skel" style={{width:70,height:20}}/>
    </div>
    <div className="skel" style={{width:'75%',height:18,marginBottom:6}}/>
    <div className="skel" style={{width:'45%',height:12,marginBottom:14}}/>
    <div className="skel" style={{height:5,marginBottom:14,borderRadius:999}}/>
    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,marginBottom:12}}>
      {[0,1,2].map(i=><div key={i} className="skel" style={{height:52,borderRadius:10}}/>)}
    </div>
    <div className="skel" style={{height:36,borderRadius:12}}/>
  </div>
);

/* ─── Empty State ────────────────────────────────────────────────────────── */
const EmptyState = ({ icon:Icon, titleEN, titleAR, msgEN }) => (
  <div style={{textAlign:'center',padding:'72px 24px',background:'#fff',
    borderRadius:20,border:`1.5px solid ${C.border}`}}>
    <div style={{width:80,height:80,background:C[100],borderRadius:24,
      display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 20px'}}>
      <Icon style={{width:36,height:36,color:C[300]}}/>
    </div>
    <h3 style={{fontSize:18,fontWeight:800,color:C[700],marginBottom:4}}>{titleEN}</h3>
    <p style={{fontSize:12,fontWeight:700,color:C[300],marginBottom:10,direction:'rtl'}}>{titleAR}</p>
    <p style={{fontSize:13,color:C[300],maxWidth:340,margin:'0 auto'}}>{msgEN}</p>
  </div>
);

/* ─── Sidebar ────────────────────────────────────────────────────────────── */
const Sidebar = ({ active, onNav, mobileOpen, onCloseMobile, stats }) => {
  const navigate = useNavigate();

  const nav = [
    { id:'all',       lEN:'All Projects',  lAR:'كل المشاريع',   icon:LayoutDashboard },
    { id:'pending',   lEN:'Needs Input',   lAR:'يحتاج إدخال',   icon:Clock, badge:stats?.pending },
    { id:'completed', lEN:'Completed',     lAR:'مكتملة',         icon:CheckCircle },
    { id:'published', lEN:'Published',     lAR:'منشورة',         icon:TrendingUp },
  ];

  const sys = [
    { lEN:'Settings', lAR:'الإعدادات', icon:Settings,   path:'/technical/settings' },
    { lEN:'Help',     lAR:'المساعدة',  icon:HelpCircle, path:'/technical/help'     },
  ];

  const inner = (
    <div style={{height:'100%',display:'flex',flexDirection:'column'}}>

      {/* Brand */}
      <div style={{padding:'22px 18px 18px',borderBottom:`1px solid rgba(255,255,255,.06)`}}>
        <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:18}}>
          <div style={{width:42,height:42,borderRadius:13,flexShrink:0,
            background:`linear-gradient(135deg,${C[600]},${C[500]})`,
            display:'flex',alignItems:'center',justifyContent:'center',
            boxShadow:`0 4px 12px rgba(64,96,32,.5)`}}>
            <FlaskConical style={{width:20,height:20,color:'#fff'}}/>
          </div>
          <div>
            <p style={{fontSize:15,fontWeight:800,color:'#fff',lineHeight:1.2}}>Technical Office</p>
            <p style={{fontSize:10,fontWeight:600,color:C[200],direction:'rtl',textAlign:'right'}}>
              المكتب التقني
            </p>
          </div>
        </div>
        {/* Mini counters */}
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
          {[
            {val:stats?.total??0,   lEN:'Total',   lAR:'الكل'},
            {val:stats?.pending??0, lEN:'Pending', lAR:'معلق'},
          ].map(({val,lEN,lAR}) => (
            <div key={lEN} style={{background:'rgba(255,255,255,.07)',borderRadius:10,
              padding:'8px 10px',textAlign:'center'}}>
              <p style={{fontSize:20,fontWeight:800,color:'#fff',lineHeight:1}}>{val}</p>
              <p style={{fontSize:9,fontWeight:600,color:C[200]}}>{lEN} / {lAR}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Nav links */}
      <nav style={{flex:1,padding:'14px 10px',overflowY:'auto'}}>
        <p style={{fontSize:9,fontWeight:800,letterSpacing:'.1em',textTransform:'uppercase',
          color:'rgba(255,255,255,.2)',padding:'0 6px',marginBottom:8}}>Navigation</p>
        {nav.map(item => {
          const Icon = item.icon;
          const on = active === item.id;
          return (
            <button key={item.id} onClick={() => { onNav(item.id); onCloseMobile?.(); }}
              className={`sb-item db ${on?'sb-on':''}`}>
              <Icon style={{width:15,height:15,flexShrink:0}}/>
              <span style={{flex:1}}>{item.lEN}</span>
              <span style={{fontSize:9,opacity:.5}}>{item.lAR}</span>
              {(item.badge??0)>0 && !on && (
                <span style={{background:C[500],color:'#fff',
                  padding:'2px 7px',borderRadius:20,fontSize:9,fontWeight:800}}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <p style={{fontSize:9,fontWeight:800,letterSpacing:'.1em',textTransform:'uppercase',
          color:'rgba(255,255,255,.2)',padding:'12px 6px 8px',marginTop:8}}>System</p>
        {sys.map(item => {
          const Icon = item.icon;
          return (
            <button key={item.lEN} onClick={() => navigate(item.path)}
              className="sb-item db">
              <Icon style={{width:15,height:15,flexShrink:0}}/>
              <span style={{flex:1}}>{item.lEN}</span>
              <span style={{fontSize:9,opacity:.5}}>{item.lAR}</span>
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div style={{padding:'10px',borderTop:`1px solid rgba(255,255,255,.06)`}}>
        <button className="sb-item db"
          style={{color:'rgba(255,160,140,.65)'}}
          onMouseEnter={e=>{e.currentTarget.style.background='rgba(200,60,40,.2)';e.currentTarget.style.color='#ffaa99';}}
          onMouseLeave={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color='rgba(255,160,140,.65)';}}
          onClick={() => { localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/login'); }}>
          <LogOut style={{width:15,height:15}}/>
          <span style={{flex:1}}>Logout / خروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <div className="sb-desktop" style={{position:'fixed',left:0,top:0,bottom:0,width:256,
        background:C[800],zIndex:100,overflowY:'auto',boxShadow:'2px 0 20px rgba(0,0,0,.15)'}}>
        {inner}
      </div>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div onClick={onCloseMobile} className="fi"
          style={{position:'fixed',inset:0,background:'rgba(0,0,0,.6)',zIndex:200}}/>
      )}
      {/* Mobile drawer */}
      <div style={{position:'fixed',left:0,top:0,bottom:0,width:256,background:C[800],
        zIndex:201,overflowY:'auto',
        transform:mobileOpen?'translateX(0)':'translateX(-100%)',
        transition:'transform .3s cubic-bezier(.22,1,.36,1)'}}>
        <button onClick={onCloseMobile}
          style={{position:'absolute',top:14,right:14,background:'rgba(255,255,255,.1)',
            border:'none',borderRadius:8,padding:6,cursor:'pointer',display:'flex',
            alignItems:'center',color:'rgba(255,255,255,.7)'}}>
          <X style={{width:14,height:14}}/>
        </button>
        {inner}
      </div>
    </>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN DASHBOARD
═══════════════════════════════════════════════════════════════════════════ */
const TechnicalDashboard = () => {
  const navigate = useNavigate();
  const [projects, setProjects]   = useState([]);
  const [loading,  setLoading]    = useState(true);
  const [error,    setError]      = useState(null);
  const [search,   setSearch]     = useState('');
  const [filter,   setFilter]     = useState('all');
  const [mobile,   setMobile]     = useState(false);

  const fetchProjects = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await api.get('/projects');
      if (res.data.status === 'success') setProjects(res.data.data.projects);
      else setError('Failed to load projects');
    } catch(e) { setError(e.response?.data?.message || 'Unable to connect'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  const stats = {
    total:     projects.length,
    pending:   projects.filter(p => !p.technicalDocs?.isCompleted).length,
    completed: projects.filter(p =>  p.technicalDocs?.isCompleted).length,
    published: projects.filter(p =>  p.status === 'published').length,
  };

  const filtered = projects.filter(p => {
    const q = search.toLowerCase();
    const m = p.projectName?.toLowerCase().includes(q);
    if (filter==='pending')   return m && !p.technicalDocs?.isCompleted;
    if (filter==='completed') return m &&  p.technicalDocs?.isCompleted;
    if (filter==='published') return m &&  p.status==='published';
    return m;
  });

  const FILTERS = [
    {id:'all',       lEN:'All',          lAR:'الكل'},
    {id:'pending',   lEN:'Needs Input',  lAR:'معلق'},
    {id:'completed', lEN:'Completed',    lAR:'مكتمل'},
    {id:'published', lEN:'Published',    lAR:'منشور'},
  ];

  const STATS = [
    {icon:FolderOpen,  lEN:'Total Projects',lAR:'إجمالي المشاريع',val:stats.total,    bg:'rgba(64,96,32,.1)',  ic:C[600],glow:'rgba(64,96,32,.12)',  delay:'fu-1'},
    {icon:Clock,       lEN:'Needs Input',   lAR:'يحتاج إدخال',    val:stats.pending,  bg:'rgba(180,150,30,.1)',ic:'#8a6820',glow:'rgba(180,150,30,.12)',delay:'fu-2',
      trend:stats.pending>0?`${stats.pending} open`:null},
    {icon:CheckCircle, lEN:'Completed',     lAR:'مكتملة',          val:stats.completed,bg:'rgba(40,120,40,.1)', ic:'#2d6e2d',glow:'rgba(40,120,40,.12)',delay:'fu-3'},
    {icon:TrendingUp,  lEN:'Published',     lAR:'منشورة',          val:stats.published,bg:'rgba(128,128,64,.1)',ic:C[300],  glow:'rgba(128,128,64,.12)',delay:'fu-4'},
  ];

  return (
    <>
      <GlobalStyles/>
      <div className="db" style={{minHeight:'100vh',background:C[50],display:'flex'}}>

        <Sidebar
          active={filter} onNav={setFilter}
          mobileOpen={mobile} onCloseMobile={()=>setMobile(false)}
          stats={stats}
        />

        <div className="main-wrap" style={{flex:1,marginLeft:256,minHeight:'100vh',display:'flex',flexDirection:'column'}}>

          {/* Mobile top bar */}
          <div className="mobile-bar" style={{display:'flex',alignItems:'center',gap:12,
            padding:'13px 20px',background:'#fff',borderBottom:`1px solid ${C.border}`,
            position:'sticky',top:0,zIndex:50,boxShadow:'0 1px 8px rgba(0,0,0,.05)'}}>
            <button onClick={()=>setMobile(true)} className="icon-btn db">
              <Menu style={{width:18,height:18,color:C[700]}}/>
            </button>
            <div style={{flex:1}}>
              <p style={{fontSize:15,fontWeight:800,color:C[800]}}>Technical Office</p>
              <p style={{fontSize:10,color:C[300],direction:'rtl'}}>المكتب التقني</p>
            </div>
          </div>

          <main style={{maxWidth:1200,width:'100%',margin:'0 auto',padding:'32px 28px',flex:1}}>

            {/* Welcome banner */}
            <div className="fu" style={{marginBottom:32}}>
              <div style={{background:`linear-gradient(135deg,${C[800]},${C[700]})`,
                borderRadius:20,padding:'24px 28px',
                display:'flex',alignItems:'center',justifyContent:'space-between',
                boxShadow:`0 8px 32px rgba(32,32,0,.2)`,flexWrap:'wrap',gap:14}}>
                <div>
                  <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:6}}>
                    <div style={{width:34,height:34,borderRadius:10,
                      background:`linear-gradient(135deg,${C[600]},${C[500]})`,
                      display:'flex',alignItems:'center',justifyContent:'center'}}>
                      <FlaskConical style={{width:16,height:16,color:'#fff'}}/>
                    </div>
                    <span style={{fontSize:11,fontWeight:700,color:C[400],letterSpacing:'.06em',textTransform:'uppercase'}}>
                      Technical Dashboard
                    </span>
                  </div>
                  <h2 style={{fontSize:22,fontWeight:800,color:'#fff',marginBottom:4}}>
                    Welcome back, Technical Team 👋
                  </h2>
                  <p style={{fontSize:13,color:C[300]}}>
                    Manage and submit technical documentation for all projects
                    &nbsp;·&nbsp;
                    <span style={{direction:'rtl',display:'inline-block'}}>
                      إدارة وتقديم الوثائق التقنية للمشاريع
                    </span>
                  </p>
                </div>
                <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                  <div style={{padding:'10px 16px',background:'rgba(255,255,255,.08)',
                    borderRadius:12,textAlign:'center'}}>
                    <p style={{fontSize:22,fontWeight:800,color:'#fff'}}>{stats.pending}</p>
                    <p style={{fontSize:10,fontWeight:600,color:C[300]}}>Awaiting / معلق</p>
                  </div>
                  <div style={{padding:'10px 16px',background:'rgba(255,255,255,.08)',
                    borderRadius:12,textAlign:'center'}}>
                    <p style={{fontSize:22,fontWeight:800,color:C[400]}}>{stats.completed}</p>
                    <p style={{fontSize:10,fontWeight:600,color:C[300]}}>Done / مكتمل</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="stats-grid" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:18,marginBottom:32}}>
              {STATS.map(s => <StatCard key={s.lEN} {...s}/>)}
            </div>

            {/* Toolbar */}
            <div className="fu fu-2" style={{display:'flex',alignItems:'center',gap:12,
              marginBottom:28,flexWrap:'wrap'}}>
              <div style={{position:'relative',flex:1,minWidth:180,maxWidth:380}}>
                <Search style={{position:'absolute',left:14,top:'50%',
                  transform:'translateY(-50%)',width:15,height:15,color:C[300]}}/>
                <input type="text" className="search-input db"
                  placeholder="Search / البحث…"
                  value={search} onChange={e=>setSearch(e.target.value)}/>
                {search && (
                  <button onClick={()=>setSearch('')}
                    style={{position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',
                      background:'none',border:'none',cursor:'pointer',
                      color:C[300],display:'flex',alignItems:'center'}}>
                    <X style={{width:13,height:13}}/>
                  </button>
                )}
              </div>

              <div style={{display:'flex',gap:3,background:C[100],padding:3,borderRadius:40}}>
                {FILTERS.map(f => {
                  const on = filter===f.id;
                  return (
                    <button key={f.id} onClick={()=>setFilter(f.id)}
                      className="filter-btn db"
                      style={{background:on?'#fff':'transparent',
                        color:on?C[600]:C[300],
                        boxShadow:on?'0 1px 4px rgba(0,0,0,.08)':'none'}}>
                      {f.lEN}
                      <span style={{fontSize:9,opacity:.6}}> / {f.lAR}</span>
                      {f.id==='pending' && stats.pending>0 && !on && (
                        <span style={{background:C[500],color:'#fff',
                          padding:'1px 6px',borderRadius:20,fontSize:9,fontWeight:800}}>
                          {stats.pending}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <button onClick={fetchProjects} disabled={loading} className="icon-btn db">
                <RefreshCw style={{width:15,height:15,color:C[600]}} className={loading?'sp':''}/>
              </button>
            </div>

            {/* Error */}
            {error && (
              <div className="fu" style={{background:'#fef2e8',border:'1.5px solid #e8b090',
                borderRadius:16,padding:18,marginBottom:24,
                display:'flex',alignItems:'center',gap:12}}>
                <AlertCircle style={{width:18,height:18,color:'#c04010',flexShrink:0}}/>
                <div style={{flex:1}}>
                  <p style={{fontWeight:700,color:'#7a3010',marginBottom:2}}>
                    Error Loading Projects / خطأ في تحميل المشاريع
                  </p>
                  <p style={{fontSize:12,color:'#a05030'}}>{error}</p>
                </div>
                <button onClick={fetchProjects}
                  style={{padding:'7px 16px',background:'#c04010',color:'#fff',border:'none',
                    borderRadius:10,fontSize:12,fontWeight:700,cursor:'pointer',
                    fontFamily:'Plus Jakarta Sans,sans-serif'}}>
                  Retry / إعادة
                </button>
              </div>
            )}

            {/* Count label */}
            {!loading && !error && filtered.length > 0 && (
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',
                marginBottom:16}}>
                <p style={{fontSize:12,fontWeight:600,color:C[300]}}>
                  Showing&nbsp;<strong style={{color:C[700]}}>{filtered.length}</strong>
                  &nbsp;of&nbsp;{projects.length}&nbsp;projects
                  &nbsp;·&nbsp;
                  <span style={{direction:'rtl',display:'inline-block'}}>
                    عرض <strong>{filtered.length}</strong> من {projects.length}
                  </span>
                </p>
              </div>
            )}

            {/* Loading */}
            {loading && (
              <div className="cards-grid" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>
                {[...Array(6)].map((_,i)=><SkeletonCard key={i}/>)}
              </div>
            )}

            {/* Empty */}
            {!loading && !error && filtered.length===0 && (
              <EmptyState
                icon={search?Search:FolderOpen}
                titleEN={search?'No matching projects':'No projects yet'}
                titleAR={search?'لا توجد مشاريع مطابقة':'لا توجد مشاريع بعد'}
                msgEN={search
                  ?`No projects found matching "${search}"`
                  :'Projects will appear here once created by the admin team.'}
              />
            )}

            {/* Grid */}
            {!loading && !error && filtered.length>0 && (
              <div className="cards-grid fu fu-1"
                style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>
                {filtered.map((p,i) => (
                  <ProjectCard key={p._id} project={p}
                    delay={`fu-${Math.min(i+1,4)}`}
                    onClick={()=>navigate(`/technical/projects/${p._id}`)}/>
                ))}
              </div>
            )}

          </main>
        </div>
      </div>
    </>
  );
};

export default TechnicalDashboard;