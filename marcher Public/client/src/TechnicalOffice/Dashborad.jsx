// src/technical/pages/TechnicalDashboard.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FlaskConical, RefreshCw, Search, AlertCircle,
  FolderOpen, CheckCircle, Clock, TrendingUp, LogOut
} from 'lucide-react';
import api from '../api/axios';
import TechnicalProjectCard from './Technicalprojectcard';

/* ─── Camo tokens ────────────────────────────────────────────────────────── */
const C = {
  900:'#191900', 800:'#202000', 700:'#404020',
  600:'#406020', 500:'#608040', 400:'#80a060',
  300:'#808060', 200:'#b4b478', 100:'#e8e8d0', 50:'#f4f3ec',
  border:'#d4d0a0',
};
const G = {
  nav:   `linear-gradient(135deg, ${C[800]} 0%, ${C[700]} 100%)`,
  brand: `linear-gradient(135deg, ${C[700]} 0%, ${C[600]} 100%)`,
};

/* ─── Font + styles ──────────────────────────────────────────────────────── */
const FontStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    .td  { font-family:'Plus Jakarta Sans',sans-serif; }
    .td-mono { font-family:'JetBrains Mono',monospace; }
    @keyframes fadeUp  { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
    @keyframes shimmer { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
    @keyframes spin    { to{transform:rotate(360deg)} }
    .td-fade { animation:fadeUp .42s cubic-bezier(.22,1,.36,1) both; }
    .td-spin { animation:spin .8s linear infinite; }
    .td-skel {
      background:linear-gradient(90deg,#eeeccf 25%,#e4e2be 50%,#eeeccf 75%);
      background-size:600px 100%; animation:shimmer 1.4s infinite; border-radius:8px;
    }
    .td-input {
      border:1.5px solid ${C.border}; background:#faf9f2;
      transition:all .15s; outline:none;
    }
    .td-input:focus {
      border-color:${C[600]};
      box-shadow:0 0 0 3px rgba(64,96,32,.14); background:#fff;
    }
    .td-input:hover { border-color:${C[300]}; background:#fff; }
    .td-tab-on  { background:#fff; color:${C[700]}; font-weight:800; box-shadow:0 1px 4px rgba(32,32,0,.1); }
    .td-tab-off { color:${C[300]}; font-weight:600; }
    .td-tab-off:hover { color:${C[600]}; }
    .td-logout  { transition:all .15s; color:${C[300]}; }
    .td-logout:hover { background:rgba(160,0,0,.08); color:#c00; border-radius:10px; }
    .td-refresh { transition:all .15s; }
    .td-refresh:hover { background:rgba(64,96,32,.1); color:${C[600]}; border-radius:10px; }
  `}</style>
);

/* ─── StatCard ───────────────────────────────────────────────────────────── */
const StatCard = ({ icon:Icon, label, value, iconBg, iconColor }) => (
  <div style={{
    background:'#fff', borderRadius:18,
    border:`1.5px solid ${C.border}`,
    boxShadow:'0 2px 8px rgba(32,32,0,.06)', padding:20,
  }}>
    <div style={{
      width:40, height:40, borderRadius:12, marginBottom:12,
      background:iconBg, display:'flex', alignItems:'center', justifyContent:'center',
    }}>
      <Icon style={{width:20,height:20,color:iconColor}}/>
    </div>
    <p className="td-mono" style={{fontSize:26,fontWeight:800,color:'#191900',lineHeight:1}}>{value}</p>
    <p style={{fontSize:11,fontWeight:600,color:C[300],marginTop:6}}>{label}</p>
  </div>
);

/* ─── Skeleton ───────────────────────────────────────────────────────────── */
const SkeletonCard = () => (
  <div style={{background:'#fff',borderRadius:18,border:`1.5px solid ${C[100]}`,overflow:'hidden',padding:20,boxShadow:'0 2px 6px rgba(32,32,0,.05)'}}>
    <div style={{height:4,borderRadius:4,marginBottom:16}} className="td-skel"/>
    <div style={{display:'flex',gap:10,marginBottom:14}}>
      <div className="td-skel" style={{width:36,height:36,flexShrink:0}}/>
      <div style={{flex:1,display:'flex',flexDirection:'column',gap:6}}>
        <div className="td-skel" style={{height:14,width:'75%'}}/>
        <div className="td-skel" style={{height:10,width:'40%'}}/>
      </div>
    </div>
    <div style={{display:'flex',gap:6,marginBottom:12}}>
      <div className="td-skel" style={{height:22,width:90,borderRadius:999}}/>
      <div className="td-skel" style={{height:22,width:72,borderRadius:999}}/>
    </div>
    <div style={{display:'flex',gap:6,marginBottom:16}}>
      <div className="td-skel" style={{height:26,width:80,borderRadius:999}}/>
      <div className="td-skel" style={{height:26,width:96,borderRadius:999}}/>
    </div>
    <div className="td-skel" style={{height:40,width:'100%',borderRadius:12}}/>
  </div>
);

/* ─── Filter Tabs ────────────────────────────────────────────────────────── */
const TABS = [
  { id:'all',     label:'All Projects'      },
  { id:'pending', label:'Needs Input'       },
  { id:'done',    label:'Completed'         },
];

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN DASHBOARD
═══════════════════════════════════════════════════════════════════════════ */
const TechnicalDashboard = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [search,   setSearch]   = useState('');
  const [tab,      setTab]      = useState('all');

  const fetchProjects = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await api.get('/projects');
      if (res.data.status === 'success') setProjects(res.data.data.projects);
      else setError('Failed to load projects.');
    } catch(e) { setError(e.response?.data?.message || 'Unable to connect.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  const filtered = projects.filter(p => {
    const m = p.projectName.toLowerCase().includes(search.toLowerCase());
    if (tab==='pending') return m && !p.technicalDocs?.isCompleted;
    if (tab==='done')    return m &&  p.technicalDocs?.isCompleted;
    return m;
  });

  const stats = {
    total:     projects.length,
    pending:   projects.filter(p=>!p.technicalDocs?.isCompleted).length,
    done:      projects.filter(p=> p.technicalDocs?.isCompleted).length,
    published: projects.filter(p=>p.status==='published').length,
  };

  return (
    <>
      <FontStyle/>
      <div className="td" style={{minHeight:'100vh',background:C[50]}}>

        {/* ════ Nav ════ */}
        <header style={{
          position:'sticky',top:0,zIndex:40,
          background:'rgba(32,32,0,.97)',
          backdropFilter:'blur(12px)',
          borderBottom:'1px solid rgba(128,128,64,.25)',
          boxShadow:'0 2px 16px rgba(0,0,0,.3)',
        }}>
          <div style={{maxWidth:1200,margin:'0 auto',padding:'0 24px',height:64,
            display:'flex',alignItems:'center',justifyContent:'space-between'}}>

            {/* brand */}
            <div style={{display:'flex',alignItems:'center',gap:12}}>
              <div style={{
                width:38,height:38,borderRadius:10,
                background:`linear-gradient(135deg,${C[600]},${C[500]})`,
                display:'flex',alignItems:'center',justifyContent:'center',
                boxShadow:`0 2px 8px rgba(64,96,32,.5)`,
              }}>
                <FlaskConical style={{width:18,height:18,color:'#fff'}}/>
              </div>
              <div>
                <p style={{fontSize:14,fontWeight:800,color:'#f4f3ec',lineHeight:1.1}}>Technical Office</p>
                <p style={{fontSize:10,fontWeight:600,color:C[300],letterSpacing:'.04em'}}>PROJECT DASHBOARD</p>
              </div>
            </div>

            {/* actions */}
            <div style={{display:'flex',alignItems:'center',gap:6}}>
              <button onClick={fetchProjects} disabled={loading}
                className="td-refresh"
                style={{padding:8,border:'none',background:'transparent',cursor:'pointer',opacity:loading?.5:1}}>
                <RefreshCw style={{width:16,height:16,color:C[300]}} className={loading?'td-spin':''}/>
              </button>
              <button onClick={()=>{localStorage.removeItem('user');localStorage.removeItem('token');navigate('/login');}}
                className="td-logout"
                style={{display:'flex',alignItems:'center',gap:6,padding:'6px 12px',
                  border:'none',background:'transparent',cursor:'pointer',fontSize:13,fontWeight:700}}>
                <LogOut style={{width:15,height:15}}/>Logout
              </button>
            </div>
          </div>
        </header>

        <main style={{maxWidth:1200,margin:'0 auto',padding:'32px 24px'}}>

          {/* heading */}
          <div className="td-fade" style={{marginBottom:32}}>
            <h1 style={{fontSize:26,fontWeight:800,color:C[800],letterSpacing:'-.02em'}}>Projects Overview</h1>
            <p style={{fontSize:13,color:C[300],marginTop:4}}>
              Review admin-created projects and fill in technical documentation.
            </p>
          </div>

          {/* stats */}
          <div className="td-fade" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:32}}>
            <StatCard icon={FolderOpen}  label="Total Projects"      value={stats.total}     iconBg='rgba(64,96,32,.1)'  iconColor={C[600]}/>
            <StatCard icon={Clock}       label="Needs Your Input"    value={stats.pending}   iconBg='rgba(160,128,32,.12)' iconColor='#8a7020'/>
            <StatCard icon={CheckCircle} label="Tech Docs Completed" value={stats.done}      iconBg='rgba(64,96,32,.1)'  iconColor={C[500]}/>
            <StatCard icon={TrendingUp}  label="Published"           value={stats.published} iconBg='rgba(64,64,32,.1)'  iconColor={C[700]}/>
          </div>

          {/* toolbar */}
          <div className="td-fade" style={{display:'flex',alignItems:'center',gap:12,marginBottom:24,flexWrap:'wrap'}}>

            {/* search */}
            <div style={{position:'relative',flex:1,maxWidth:340}}>
              <Search style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',
                width:15,height:15,color:C[300]}}/>
              <input type="text" value={search} onChange={e=>setSearch(e.target.value)}
                placeholder="Search projects…"
                className="td td-input"
                style={{width:'100%',paddingLeft:36,paddingRight:14,paddingTop:10,paddingBottom:10,
                  fontSize:13,borderRadius:12,fontFamily:'Plus Jakarta Sans,sans-serif'}}
              />
            </div>

            {/* tabs */}
            <div style={{display:'flex',gap:3,background:C[100],padding:4,borderRadius:12}}>
              {TABS.map(t => (
                <button key={t.id} onClick={()=>setTab(t.id)}
                  className={tab===t.id ? 'td-tab-on td' : 'td-tab-off td'}
                  style={{padding:'7px 14px',borderRadius:8,border:'none',
                    background:'transparent',cursor:'pointer',fontSize:12,
                    display:'flex',alignItems:'center',gap:5}}>
                  {t.label}
                  {t.id==='pending' && stats.pending>0 && (
                    <span style={{
                      background:'#c8a020', color:'#fff',
                      fontSize:10,fontWeight:800,padding:'1px 6px',borderRadius:999
                    }}>{stats.pending}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* error */}
          {error && (
            <div className="td-fade" style={{
              display:'flex',alignItems:'flex-start',gap:12,padding:16,marginBottom:24,
              background:'#fdf0e8',border:'1.5px solid #e8b090',borderRadius:16,
            }}>
              <AlertCircle style={{width:20,height:20,color:'#c04010',flexShrink:0,marginTop:2}}/>
              <div style={{flex:1}}>
                <p style={{fontSize:13,fontWeight:800,color:'#7a2010'}}>Failed to load projects</p>
                <p style={{fontSize:12,color:'#a04030',marginTop:2}}>{error}</p>
              </div>
              <button onClick={fetchProjects} style={{
                padding:'6px 14px',fontSize:12,fontWeight:700,borderRadius:8,border:'none',cursor:'pointer',
                background:'rgba(192,64,16,.1)',color:'#a03010',
              }}>Retry</button>
            </div>
          )}

          {/* skeletons */}
          {loading && (
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>
              {Array.from({length:6}).map((_,i)=><SkeletonCard key={i}/>)}
            </div>
          )}

          {/* empty */}
          {!loading && !error && filtered.length===0 && (
            <div className="td-fade" style={{
              display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
              padding:'80px 0',textAlign:'center',
            }}>
              <div style={{width:64,height:64,background:C[100],borderRadius:18,
                display:'flex',alignItems:'center',justifyContent:'center',marginBottom:16}}>
                <FolderOpen style={{width:28,height:28,color:C[300]}}/>
              </div>
              <p style={{fontSize:16,fontWeight:800,color:C[700]}}>No projects found</p>
              <p style={{fontSize:13,color:C[300],marginTop:6,maxWidth:280}}>
                {search ? `No results for "${search}"` : 'No projects match the selected filter.'}
              </p>
            </div>
          )}

          {/* cards */}
          {!loading && !error && filtered.length>0 && (
            <div className="td-fade" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:20}}>
              {filtered.map(p=>(
                <TechnicalProjectCard
                  key={p._id} project={p}
                  onFill={()=>navigate(`/technical/projects/${p._id}`)}
                />
              ))}
            </div>
          )}

        </main>
      </div>
    </>
  );
};

export default TechnicalDashboard;