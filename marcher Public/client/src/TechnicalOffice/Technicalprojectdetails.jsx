// src/technical/pages/TechnicalProjectDetails.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, FlaskConical, Save, CheckCircle, AlertCircle,
  Loader2, Building2, ShieldCheck, Layers, Package,
  ChevronDown, ChevronUp, Clock, X, DollarSign
} from 'lucide-react';
import api from '../api/axios';

/* ─── Camo tokens ────────────────────────────────────────────────────────── */
const C = {
  900:'#191900', 800:'#202000', 700:'#404020',
  600:'#406020', 500:'#608040', 400:'#80a060',
  300:'#808060', 200:'#b4b478', 100:'#e8e8d0', 50:'#f4f3ec',
  border:'#d4d0a0', borderL:'#e8e8d0',
};

/* ─── Font + Styles ──────────────────────────────────────────────────────── */
const FontStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    .tpd  { font-family:'Plus Jakarta Sans',sans-serif; }
    .mono { font-family:'JetBrains Mono',monospace; }
    @keyframes fadeUp  { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
    @keyframes toastIn { from{transform:translateX(110%);opacity:0} to{transform:translateX(0);opacity:1} }
    @keyframes spin    { to{transform:rotate(360deg)} }
    .tpd-fade  { animation:fadeUp .42s cubic-bezier(.22,1,.36,1) both; }
    .tpd-toast { animation:toastIn .38s cubic-bezier(.34,1.56,.64,1) both; }
    .tpd-spin  { animation:spin .8s linear infinite; }

    .btn-save {
      background:linear-gradient(135deg,#304818,${C[600]});
      color:#fff; font-weight:800; border:none; cursor:pointer;
      box-shadow:0 2px 8px rgba(64,96,32,.35);
      transition:all .15s ease;
    }
    .btn-save:hover:not(:disabled) {
      background:linear-gradient(135deg,${C[800]},#304818);
      box-shadow:0 6px 20px rgba(64,96,32,.45);
      transform:translateY(-1px);
    }
    .btn-save:disabled { opacity:.45; cursor:not-allowed; transform:none !important; box-shadow:none !important; }

    .c-ta {
      background:#faf9f2; border:1.5px solid ${C.border};
      resize:none; transition:all .15s; outline:none;
    }
    .c-ta:hover  { border-color:${C[300]}; background:#fff; }
    .c-ta:focus  { border-color:${C[600]}; box-shadow:0 0 0 3px rgba(64,96,32,.12); background:#fff; }

    .info-panel { transition:box-shadow .2s; }
    .lot-row    { transition:background .15s; }
    .lot-row:hover { background:#eef2e4; }
    .c-progress-on  { background:linear-gradient(90deg,${C[400]},${C[500]}); }
    .c-progress-off { background:rgba(255,255,255,.2); }
  `}</style>
);

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const fmtDate  = d => d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '—';
const fmtMoney = n => n ? new Intl.NumberFormat('fr-DZ').format(n) + ' DA' : '—';

const typeMeta = t => t==='consultation'
  ? { label:'Consultation', bg:'#e8e4f0', text:'#4a2080' }
  : { label:'Bon Commande', bg:'#dde8f4', text:'#1a3a6a' };

const statusMeta = s => ({
  published:{ label:'Published', bg:'#e0f0e0', text:'#1a5c1a' },
  closed:   { label:'Closed',    bg:'#f4e0e0', text:'#5c1a1a' },
  archived: { label:'Archived',  bg:'#eeeedd', text:'#404020' },
  draft:    { label:'Draft',     bg:'#f4f0d8', text:'#5c5010' },
}[s] ?? { label:'Draft', bg:'#f4f0d8', text:'#5c5010' });

/* ─── Toast ──────────────────────────────────────────────────────────────── */
const Toast = ({ msg, type, onClose }) => (
  <div className="tpd-toast" style={{
    position:'fixed', top:20, right:20, zIndex:200,
    display:'flex', alignItems:'center', gap:10,
    padding:'12px 20px', borderRadius:16,
    background: type==='error' ? '#8a1a1a' : `linear-gradient(135deg,${C[700]},${C[600]})`,
    color:'#fff', boxShadow:'0 8px 28px rgba(0,0,0,.25)',
    fontFamily:'Plus Jakarta Sans,sans-serif',
  }}>
    {type==='error'
      ? <AlertCircle style={{width:18,height:18,flexShrink:0}}/>
      : <CheckCircle style={{width:18,height:18,flexShrink:0}}/>
    }
    <span style={{fontSize:13,fontWeight:700}}>{msg}</span>
    <button onClick={onClose}
      style={{marginLeft:8,padding:4,border:'none',background:'rgba(255,255,255,.15)',
        borderRadius:8,cursor:'pointer',display:'flex',alignItems:'center',color:'#fff'}}>
      <X style={{width:14,height:14}}/>
    </button>
  </div>
);

/* ─── StatCard ───────────────────────────────────────────────────────────── */
const StatCard = ({ icon:Icon, label, value, bg, ic }) => (
  <div style={{background:'#fff',borderRadius:16,border:`1.5px solid ${C.border}`,
    boxShadow:'0 2px 8px rgba(32,32,0,.06)',padding:18}}>
    <div style={{width:38,height:38,borderRadius:10,marginBottom:10,
      background:bg,display:'flex',alignItems:'center',justifyContent:'center'}}>
      <Icon style={{width:18,height:18,color:ic}}/>
    </div>
    <p className="mono" style={{fontSize:22,fontWeight:800,color:C[800],lineHeight:1}}>{value}</p>
    <p style={{fontSize:11,fontWeight:600,color:C[300],marginTop:5}}>{label}</p>
  </div>
);

/* ─── Collapsible Panel ──────────────────────────────────────────────────── */
const Panel = ({ title, icon:Icon, headerGrad, borderColor='#d4d0a0', children, defaultOpen=true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="info-panel" style={{borderRadius:16,border:`1.5px solid ${borderColor}`,
      overflow:'hidden',boxShadow:'0 2px 8px rgba(32,32,0,.06)'}}>
      <button type="button" onClick={()=>setOpen(o=>!o)}
        style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',
          padding:'14px 18px',border:'none',cursor:'pointer',background:headerGrad,
          fontFamily:'Plus Jakarta Sans,sans-serif'}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:30,height:30,background:'rgba(255,255,255,.18)',borderRadius:8,
            display:'flex',alignItems:'center',justifyContent:'center'}}>
            <Icon style={{width:14,height:14,color:'#fff'}}/>
          </div>
          <span style={{fontSize:13,fontWeight:800,color:'#fff'}}>{title}</span>
        </div>
        {open
          ? <ChevronUp  style={{width:15,height:15,color:'rgba(255,255,255,.6)'}}/>
          : <ChevronDown style={{width:15,height:15,color:'rgba(255,255,255,.6)'}}/>
        }
      </button>
      {open && <div style={{background:'#fff',padding:18}}>{children}</div>}
    </div>
  );
};

/* ─── InfoRow ────────────────────────────────────────────────────────────── */
const InfoRow = ({ label, value }) => (
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',
    padding:'9px 0',borderBottom:`1px solid ${C.borderL}`}}>
    <span style={{fontSize:11,fontWeight:600,color:C[300],flexShrink:0,width:130}}>{label}</span>
    <span style={{fontSize:13,fontWeight:700,color:C[700],textAlign:'right'}}>{value||'—'}</span>
  </div>
);

/* ─── Lot Section ────────────────────────────────────────────────────────── */
const LotSection = ({ lots }) => {
  const [openLots, setOpenLots] = useState(new Set(lots.map(l=>l.lotId)));
  const toggle = id => setOpenLots(prev => {
    const n = new Set(prev); n.has(id)?n.delete(id):n.add(id); return n;
  });
  return (
    <div style={{display:'flex',flexDirection:'column',gap:8}}>
      {lots.map(lot => {
        const open     = openLots.has(lot.lotId);
        const lotTotal = lot.items?.reduce((s,i)=>s+(i.montant??0),0)??0;
        return (
          <div key={lot.lotId} style={{borderRadius:12,border:`1.5px solid ${C.borderL}`,overflow:'hidden'}}>
            <button type="button" onClick={()=>toggle(lot.lotId)}
              style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',
                padding:'10px 14px',border:'none',background:C[50],cursor:'pointer',
                fontFamily:'Plus Jakarta Sans,sans-serif'}}>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                <div style={{width:24,height:24,borderRadius:6,background:C[600],
                  display:'flex',alignItems:'center',justifyContent:'center',
                  fontSize:11,fontWeight:800,color:'#fff'}}>
                  {lot.lotId}
                </div>
                <span style={{fontSize:13,fontWeight:700,color:C[700]}}>{lot.lotName}</span>
                <span style={{fontSize:11,color:C[300]}}>{lot.items?.length??0} items</span>
              </div>
              <div style={{display:'flex',alignItems:'center',gap:8}}>
                {lotTotal>0 && (
                  <span className="mono" style={{fontSize:12,fontWeight:800,color:C[600]}}>
                    {fmtMoney(lotTotal)}
                  </span>
                )}
                {open ? <ChevronUp style={{width:14,height:14,color:C[300]}}/> : <ChevronDown style={{width:14,height:14,color:C[300]}}/>}
              </div>
            </button>
            {open && (
              <div style={{background:'#fff'}}>
                {!lot.items?.length
                  ? <p style={{padding:'10px 14px',fontSize:12,color:C[300],fontStyle:'italic'}}>No items</p>
                  : lot.items.map((item,idx) => (
                    <div key={idx} className="tpd lot-row"
                      style={{display:'flex',alignItems:'flex-start',gap:10,
                        padding:'10px 14px',borderTop:`1px solid ${C.borderL}`}}>
                      <div style={{width:24,height:24,background:C[100],borderRadius:6,
                        display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0,marginTop:2}}>
                        <Package style={{width:12,height:12,color:C[300]}}/>
                      </div>
                      <div style={{flex:1,minWidth:0}}>
                        <p style={{fontSize:13,fontWeight:700,color:C[800]}}>{item.designation}</p>
                        <div style={{display:'flex',gap:12,marginTop:3,flexWrap:'wrap'}}>
                          <span style={{fontSize:11,color:C[300]}}>Qty: <strong style={{color:C[700]}}>{item.quantity}</strong></span>
                          <span style={{fontSize:11,color:C[300]}}>Unit: <strong className="mono" style={{color:C[700]}}>{item.price?.toLocaleString('fr-DZ')} DA</strong></span>
                          <span className="mono" style={{fontSize:11,fontWeight:800,color:C[600]}}>{fmtMoney(item.montant)}</span>
                        </div>
                      </div>
                    </div>
                  ))
                }
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ─── Tech Form Fields ───────────────────────────────────────────────────── */
const TECH_FIELDS = [
  { name:'quantitativeBill',  label:'Quantitative Bill of Materials', rows:4, req:true,  span:true,
    ph:'List materials, quantities, units, and estimated unit costs…' },
  { name:'descriptiveBill',   label:'Descriptive Bill of Materials',  rows:4, req:true,  span:true,
    ph:'Detailed technical description of each item or service required…' },
  { name:'selectionCriteria', label:'Selection / Evaluation Criteria', rows:3, req:true,  span:false,
    ph:'Technical criteria to evaluate supplier offers…' },
  { name:'duration',          label:'Execution Duration',             rows:2, req:true,  span:false,
    ph:'e.g., 30 calendar days from contract signature' },
];
const INIT = { quantitativeBill:'', descriptiveBill:'', selectionCriteria:'', duration:'' };

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════════════ */
const TechnicalProjectDetails = () => {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [project,  setProject]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [fetchErr, setFetchErr] = useState(null);
  const [formData, setFormData] = useState(INIT);
  const [saving,   setSaving]   = useState(false);
  const [saveErr,  setSaveErr]  = useState(null);
  const [toast,    setToast]    = useState(null);

  const showToast = (msg, type='success') => { setToast({msg,type}); setTimeout(()=>setToast(null),3500); };

  const fetchProject = useCallback(async () => {
    setLoading(true); setFetchErr(null);
    try {
      const res = await api.get(`/projects/${id}`);
      if (res.data.status==='success') {
        const p = res.data.data.project; setProject(p);
        setFormData({
          quantitativeBill:  p.technicalDocs?.quantitativeBill  ?? '',
          descriptiveBill:   p.technicalDocs?.descriptiveBill   ?? '',
          selectionCriteria: p.technicalDocs?.selectionCriteria ?? '',
          duration:          p.technicalDocs?.duration          ?? '',
        });
      } else setFetchErr('Failed to load project details.');
    } catch(e) { setFetchErr(e.response?.data?.message||'Unable to connect.'); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(()=>{ fetchProject(); },[fetchProject]);

  const handleChange = e => { setFormData(p=>({...p,[e.target.name]:e.target.value})); setSaveErr(null); };

  const handleSave = async e => {
    e.preventDefault();
    const miss = TECH_FIELDS.filter(f=>f.req&&!formData[f.name]?.trim());
    if (miss.length) { setSaveErr(`Required: ${miss.map(f=>f.label).join(', ')}`); return; }
    setSaving(true); setSaveErr(null);
    try {
      const res = await api.put(`/projects/${id}/technical-docs`, formData);
      if (res.data.project||res.data.message) {
        setProject(p=>({...p,technicalDocs:{...formData,isCompleted:true}}));
        showToast('Technical documentation saved successfully!');
      } else setSaveErr('Unexpected response from server.');
    } catch(e) { setSaveErr(e.response?.data?.message||'Failed to save.'); }
    finally { setSaving(false); }
  };

  /* ── loading ── */
  if (loading) return (
    <>
      <FontStyle/>
      <div className="tpd" style={{minHeight:'100vh',background:C[50],
        display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:12}}>
        <div style={{width:48,height:48,borderRadius:'50%',
          border:`4px solid ${C[100]}`,borderTopColor:C[600]}} className="tpd-spin"/>
        <p style={{fontSize:13,fontWeight:700,color:C[300]}}>Loading project…</p>
      </div>
    </>
  );

  /* ── error ── */
  if (fetchErr) return (
    <>
      <FontStyle/>
      <div className="tpd" style={{minHeight:'100vh',background:C[50],
        display:'flex',alignItems:'center',justifyContent:'center',padding:24}}>
        <div style={{maxWidth:380,width:'100%',background:'#fff',borderRadius:24,
          border:`1.5px solid #e8b090`,padding:32,textAlign:'center',
          boxShadow:'0 4px 24px rgba(32,32,0,.1)'}}>
          <div style={{width:56,height:56,background:'#fdf0e8',borderRadius:16,
            display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px'}}>
            <AlertCircle style={{width:28,height:28,color:'#c04010'}}/>
          </div>
          <h2 style={{fontSize:17,fontWeight:800,color:C[800],marginBottom:8}}>Failed to load project</h2>
          <p style={{fontSize:13,color:C[300],marginBottom:24}}>{fetchErr}</p>
          <div style={{display:'flex',gap:10,justifyContent:'center'}}>
            <button onClick={()=>navigate('/technical')} className="tpd"
              style={{padding:'10px 20px',borderRadius:12,border:`1.5px solid ${C.border}`,
                background:'#fff',cursor:'pointer',fontSize:13,fontWeight:700,color:C[700]}}>
              ← Back
            </button>
            <button onClick={fetchProject} className="btn-save tpd"
              style={{padding:'10px 20px',borderRadius:12,fontSize:13}}>
              Retry
            </button>
          </div>
        </div>
      </div>
    </>
  );

  /* ── derived ── */
  const type      = typeMeta(project.type);
  const status    = statusMeta(project.status);
  const adminDone = project.adminInfo?.isCompleted     ?? false;
  const technDone = project.technicalDocs?.isCompleted ?? false;
  const totalBudget = project.lots?.reduce((s,l)=>s+(l.items?.reduce((ss,i)=>ss+(i.montant??0),0)??0),0)??0;
  const totalItems  = project.lots?.reduce((s,l)=>s+(l.items?.length??0),0)??0;
  const totalLots   = project.lots?.length??0;
  const filled      = TECH_FIELDS.filter(f=>formData[f.name]?.trim()).length;

  /* ── RENDER ── */
  return (
    <>
      <FontStyle/>
      <div className="tpd" style={{minHeight:'100vh',background:C[50]}}>

        {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}

        {/* ════ Top Bar ════ */}
        <header style={{
          position:'sticky',top:0,zIndex:40,
          background:'rgba(32,32,0,.97)',
          backdropFilter:'blur(12px)',
          borderBottom:'1px solid rgba(128,128,64,.25)',
          boxShadow:'0 2px 16px rgba(0,0,0,.3)',
        }}>
          <div style={{maxWidth:1200,margin:'0 auto',padding:'0 24px',height:64,
            display:'flex',alignItems:'center',gap:14}}>

            <button onClick={()=>navigate('/technical')}
              style={{padding:8,border:'none',background:'rgba(255,255,255,.08)',borderRadius:10,
                cursor:'pointer',display:'flex',alignItems:'center',color:'rgba(255,255,255,.7)',
                transition:'background .15s'}}
              onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,.15)'}
              onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,.08)'}>
              <ArrowLeft style={{width:18,height:18}}/>
            </button>

            <div style={{width:1,height:24,background:'rgba(255,255,255,.15)'}}/>

            <div style={{width:36,height:36,borderRadius:10,flexShrink:0,
              background:`linear-gradient(135deg,${C[600]},${C[500]})`,
              display:'flex',alignItems:'center',justifyContent:'center',
              boxShadow:`0 2px 8px rgba(64,96,32,.5)`}}>
              <FlaskConical style={{width:16,height:16,color:'#fff'}}/>
            </div>

            <div style={{flex:1,minWidth:0}}>
              <h1 style={{fontSize:14,fontWeight:800,color:'#f4f3ec',
                overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'}}>
                {project.projectName}
              </h1>
              <p style={{fontSize:10,fontWeight:600,color:C[300],letterSpacing:'.04em'}}>TECHNICAL DOCUMENTATION</p>
            </div>

            {/* badges */}
            <div style={{display:'flex',alignItems:'center',gap:6}}>
              <span style={{fontSize:10,fontWeight:800,padding:'4px 10px',borderRadius:999,
                background:type.bg,color:type.text}}>{type.label.toUpperCase()}</span>
              <span style={{fontSize:10,fontWeight:800,padding:'4px 10px',borderRadius:999,
                background:status.bg,color:status.text}}>{status.label.toUpperCase()}</span>
              {technDone && (
                <span style={{display:'flex',alignItems:'center',gap:4,fontSize:10,fontWeight:800,
                  padding:'4px 10px',borderRadius:999,background:'rgba(64,96,32,.2)',color:C[400]}}>
                  <CheckCircle style={{width:11,height:11}}/>TECH DONE
                </span>
              )}
            </div>
          </div>
        </header>

        <div style={{maxWidth:1200,margin:'0 auto',padding:'32px 24px'}}>

          {/* ── Stats ── */}
          <div className="tpd-fade" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16,marginBottom:32}}>
            <StatCard icon={DollarSign} label="Estimated Budget" value={fmtMoney(totalBudget)} bg='rgba(64,96,32,.1)'  ic={C[600]}/>
            <StatCard icon={Layers}     label="Lots"             value={totalLots}              bg='rgba(64,64,32,.1)'  ic={C[700]}/>
            <StatCard icon={Package}    label="Items"            value={totalItems}             bg='rgba(128,128,64,.12)' ic={C[300]}/>
            <StatCard
              icon={technDone ? CheckCircle : Clock}
              label="Tech Docs Status"
              value={technDone ? 'Done' : 'Pending'}
              bg={technDone ? 'rgba(64,96,32,.1)' : 'rgba(160,128,32,.12)'}
              ic={technDone ? C[600] : '#8a7020'}
            />
          </div>

          {/* ── Grid ── */}
          <div className="tpd-fade" style={{display:'grid',gridTemplateColumns:'1fr 2fr',gap:24}}>

            {/* LEFT sidebar */}
            <div style={{display:'flex',flexDirection:'column',gap:16}}>

              {/* Project info */}
              <Panel title="Project Info" icon={Building2}
                headerGrad={`linear-gradient(135deg,${C[800]},${C[700]})`}
                borderColor={C.border}>
                <InfoRow label="Name"       value={project.projectName}/>
                <InfoRow label="Type"       value={type.label}/>
                <InfoRow label="Status"     value={status.label}/>
                <InfoRow label="Created"    value={fmtDate(project.createdAt)}/>
                <InfoRow label="Updated"    value={fmtDate(project.updatedAt)}/>
                {totalBudget>0 && <InfoRow label="Est. Budget" value={fmtMoney(totalBudget)}/>}
              </Panel>

              {/* Completion */}
              <Panel title="Completion Status" icon={CheckCircle}
                headerGrad={`linear-gradient(135deg,${C[700]},${C[600]})`}
                borderColor={C.border}>
                <div style={{display:'flex',flexDirection:'column',gap:8}}>
                  {[
                    {label:'Admin Part',     done:adminDone, Icon:ShieldCheck  },
                    {label:'Technical Part', done:technDone, Icon:FlaskConical },
                  ].map(({label,done,Icon})=>(
                    <div key={label} style={{
                      display:'flex',alignItems:'center',justifyContent:'space-between',
                      padding:'10px 12px',borderRadius:10,
                      background:done?'rgba(64,96,32,.08)':'#f8f7ee',
                      border:done?`1.5px solid ${C.sand}`:`1.5px solid ${C.borderL}`,
                    }}>
                      <div style={{display:'flex',alignItems:'center',gap:8}}>
                        <Icon style={{width:15,height:15,color:done?C[600]:C[300]}}/>
                        <span style={{fontSize:13,fontWeight:700,color:done?C[700]:C[300]}}>{label}</span>
                      </div>
                      <span style={{
                        fontSize:11,fontWeight:800,padding:'3px 10px',borderRadius:999,
                        background:done?'rgba(64,96,32,.12)':'rgba(128,128,64,.1)',
                        color:done?C[600]:'#706820',
                      }}>{done?'Done':'Pending'}</span>
                    </div>
                  ))}
                </div>
              </Panel>

              {/* Admin info read-only */}
              {adminDone && (
                <Panel title="Admin Info (Read-only)" icon={ShieldCheck}
                  headerGrad={`linear-gradient(135deg,${C[700]},#505030)`}
                  borderColor={C.borderL}
                  defaultOpen={false}>
                  {[
                    ['Legal Clauses',       project.adminInfo?.legalClauses        ],
                    ['Procurement Method',  project.adminInfo?.procurementMethod   ],
                    ['Payment Method',      project.adminInfo?.paymentMethod       ],
                    ['Perf. Guarantee',     project.adminInfo?.performanceGuarantee],
                    ['Delay Penalties',     project.adminInfo?.delayPenalties      ],
                  ].map(([l,v])=>(
                    <div key={l} style={{padding:'9px 0',borderBottom:`1px solid ${C.borderL}`}}>
                      <p style={{fontSize:10,fontWeight:800,color:C[300],textTransform:'uppercase',
                        letterSpacing:'.08em',marginBottom:3}}>{l}</p>
                      <p style={{fontSize:13,color:C[700],lineHeight:1.5,whiteSpace:'pre-wrap'}}>
                        {v?.trim() || <span style={{color:C[200],fontStyle:'italic',fontSize:12}}>Not provided</span>}
                      </p>
                    </div>
                  ))}
                </Panel>
              )}

              {/* Lots */}
              {totalLots>0 && (
                <Panel title={`Lots (${totalLots})`} icon={Layers}
                  headerGrad='linear-gradient(135deg,#3a1a6a,#5a2a9a)'
                  borderColor={C.borderL}
                  defaultOpen={false}>
                  <LotSection lots={project.lots}/>
                </Panel>
              )}
            </div>

            {/* RIGHT: Technical form */}
            <div>
              <form onSubmit={handleSave}>
                <div style={{borderRadius:18,border:`1.5px solid ${C.border}`,
                  overflow:'hidden',boxShadow:'0 4px 20px rgba(32,32,0,.1)'}}>

                  {/* form header */}
                  <div style={{
                    background:`linear-gradient(135deg,${C[700]} 0%,${C[600]} 100%)`,
                    padding:'20px 24px',
                  }}>
                    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:16}}>
                      <div style={{display:'flex',alignItems:'center',gap:12}}>
                        <div style={{width:40,height:40,background:'rgba(255,255,255,.18)',borderRadius:12,
                          display:'flex',alignItems:'center',justifyContent:'center'}}>
                          <FlaskConical style={{width:20,height:20,color:'#fff'}}/>
                        </div>
                        <div>
                          <h2 style={{fontSize:15,fontWeight:800,color:'#fff',lineHeight:1.2}}>
                            Technical Documentation
                          </h2>
                          <p style={{fontSize:11,color:'rgba(255,255,255,.65)',marginTop:2}}>
                            {technDone ? 'Previously saved — update any field below' : 'Fill in all required fields and save'}
                          </p>
                        </div>
                      </div>
                      {technDone && (
                        <span style={{display:'flex',alignItems:'center',gap:5,fontSize:11,fontWeight:800,
                          padding:'5px 12px',borderRadius:999,
                          background:'rgba(255,255,255,.2)',color:'#fff',
                          border:'1px solid rgba(255,255,255,.3)'}}>
                          <CheckCircle style={{width:12,height:12}}/>Completed
                        </span>
                      )}
                    </div>

                    {/* progress */}
                    <div>
                      <div style={{display:'flex',gap:4}}>
                        {TECH_FIELDS.map(f=>(
                          <div key={f.name} className={formData[f.name]?.trim()?'c-progress-on':'c-progress-off'}
                            style={{flex:1,height:3,borderRadius:999,transition:'background .3s'}}/>
                        ))}
                      </div>
                      <p style={{fontSize:11,color:'rgba(255,255,255,.6)',marginTop:6}}>
                        {filled}/{TECH_FIELDS.length} fields filled
                      </p>
                    </div>
                  </div>

                  {/* form body */}
                  <div style={{background:'#fff',padding:24}}>
                    {saveErr && (
                      <div style={{display:'flex',alignItems:'flex-start',gap:10,padding:'12px 14px',
                        background:'#fdf0e8',border:'1.5px solid #e8b090',borderRadius:12,
                        marginBottom:20,fontSize:13,color:'#7a2010',fontFamily:'Plus Jakarta Sans,sans-serif'}}>
                        <AlertCircle style={{width:16,height:16,flexShrink:0,marginTop:2}}/>
                        {saveErr}
                      </div>
                    )}

                    <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20}}>
                      {TECH_FIELDS.map(f=>(
                        <div key={f.name} style={{gridColumn:f.span?'1/-1':'auto'}}>
                          <label className="tpd" style={{display:'block',fontSize:10,fontWeight:800,
                            color:C[300],textTransform:'uppercase',letterSpacing:'.08em',marginBottom:7}}>
                            {f.label}
                            {f.req && <span style={{color:'#c04010',marginLeft:3}}>*</span>}
                          </label>
                          <textarea
                            name={f.name} value={formData[f.name]}
                            onChange={handleChange} rows={f.rows}
                            placeholder={f.ph} disabled={saving}
                            className="tpd c-ta"
                            style={{width:'100%',padding:'12px 14px',fontSize:13,borderRadius:12,
                              fontFamily:'Plus Jakarta Sans,sans-serif',
                              opacity:saving?.7:1,boxSizing:'border-box'}}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* footer */}
                  <div style={{
                    display:'flex',alignItems:'center',justifyContent:'space-between',
                    padding:'14px 24px',background:C[50],borderTop:`1px solid ${C.borderL}`,
                  }}>
                    <div>
                      <p style={{fontSize:11,fontWeight:600,color:C[300]}}>
                        {technDone ? `Last saved: ${fmtDate(project.updatedAt)}` : 'Not yet saved'}
                      </p>
                      {!technDone && (
                        <p style={{fontSize:10,color:C[200],marginTop:2}}>
                          Fields marked <span style={{color:'#c04010'}}>*</span> are required
                        </p>
                      )}
                    </div>
                    <button type="submit" disabled={saving} className="btn-save tpd"
                      style={{display:'flex',alignItems:'center',gap:8,padding:'10px 22px',
                        borderRadius:12,fontSize:13}}>
                      {saving
                        ? <><Loader2 style={{width:15,height:15}} className="tpd-spin"/>Saving…</>
                        : <><Save style={{width:15,height:15}}/>Save Technical Docs</>
                      }
                    </button>
                  </div>
                </div>
              </form>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default TechnicalProjectDetails;