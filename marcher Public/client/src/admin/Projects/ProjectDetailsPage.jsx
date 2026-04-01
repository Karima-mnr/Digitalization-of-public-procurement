import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import PublishConsultationModal from './components/PublishConsultationModal.jsx';
import api from '../../api/axios.js';
import {
  ArrowLeft, Save, Send, Layers, Package, DollarSign,
  CheckCircle, AlertCircle, Loader2, ChevronDown, ChevronUp,
  X, FlaskConical, ShieldCheck, Lock, Zap, FileCheck,
  Edit2, Clock, BarChart3,
} from 'lucide-react';

/* ─── Styles ─────────────────────────────────────────────────────────────── */
const Styles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
    .a    { font-family:'Plus Jakarta Sans',sans-serif; }
    .mono { font-family:'JetBrains Mono',monospace; }
    @keyframes fadeUp  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
    @keyframes toastIn { from{transform:translateX(110%);opacity:0} to{transform:translateX(0);opacity:1} }
    @keyframes spin    { to{transform:rotate(360deg)} }
    .fu   { animation:fadeUp  .42s cubic-bezier(.22,1,.36,1) both }
    .ti   { animation:toastIn .35s cubic-bezier(.34,1.56,.64,1) both }
    .spin { animation:spin .8s linear infinite }

    .btn-blue {
      background:linear-gradient(135deg,#1d4ed8,#2563eb);
      color:#fff; font-weight:800; border:none; cursor:pointer;
      transition:all .15s; box-shadow:0 2px 6px rgba(37,99,235,.3);
    }
    .btn-blue:hover:not(:disabled) { filter:brightness(1.1); transform:translateY(-1px); }
    .btn-blue:disabled { opacity:.45; cursor:not-allowed; }

    .btn-green {
      background:linear-gradient(135deg,#15803d,#16a34a);
      color:#fff; font-weight:800; border:none; cursor:pointer;
      transition:all .15s; box-shadow:0 2px 6px rgba(22,163,74,.3);
    }
    .btn-green:hover:not(:disabled) { filter:brightness(1.1); transform:translateY(-1px); }
    .btn-green:disabled { opacity:.40; cursor:not-allowed; }

    .field {
      background:#f8fafc; border:1.5px solid #e2e8f0;
      border-radius:10px; padding:10px 13px; font-size:13px;
      font-family:'Plus Jakarta Sans',sans-serif; width:100%;
      outline:none; transition:all .15s; color:#1e293b;
    }
    .field:hover { border-color:#94a3b8; background:#fff; }
    .field:focus { border-color:#3b82f6; box-shadow:0 0 0 3px rgba(59,130,246,.12); background:#fff; }
    textarea.field { resize:vertical; }
  `}</style>
);

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const calcAmount = i => (i.quantity ?? 0) * (i.price ?? 0);
const fmtMoney   = n => new Intl.NumberFormat('fr-DZ').format(n ?? 0) + ' DA';
const fmtDate    = d => d ? new Date(d).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : '—';

/* ─── Toast ──────────────────────────────────────────────────────────────── */
const Toast = ({ msg, type, onClose }) => (
  <div className="ti a" style={{
    position:'fixed',top:20,right:20,zIndex:300,
    display:'flex',alignItems:'center',gap:10,
    padding:'12px 18px',borderRadius:14,
    background: type === 'error' ? '#991b1b' : '#15803d',
    color:'#fff',boxShadow:'0 8px 28px rgba(0,0,0,.25)',fontSize:13,fontWeight:700,
  }}>
    {type === 'error' ? <AlertCircle style={{width:16,height:16}}/> : <CheckCircle style={{width:16,height:16}}/>}
    <span>{msg}</span>
    <button onClick={onClose} style={{marginLeft:6,background:'rgba(255,255,255,.2)',border:'none',borderRadius:6,padding:'3px 6px',cursor:'pointer',color:'#fff',display:'flex',alignItems:'center'}}>
      <X style={{width:12,height:12}}/>
    </button>
  </div>
);

/* ─── Label / Err ────────────────────────────────────────────────────────── */
const Label = ({ text, required }) => (
  <label style={{display:'block',fontSize:10,fontWeight:800,color:'#64748b',textTransform:'uppercase',letterSpacing:'.08em',marginBottom:6}}>
    {text}{required && <span style={{color:'#dc2626',marginLeft:3}}>*</span>}
  </label>
);
const Err = ({ msg }) => (
  <div style={{background:'#fef2f2',border:'1.5px solid #fecaca',borderRadius:10,padding:'10px 14px',fontSize:12,color:'#dc2626',display:'flex',gap:8,alignItems:'center'}}>
    <AlertCircle style={{width:14,height:14,flexShrink:0}}/>{msg}
  </div>
);

/* ─── Admin Info Section ─────────────────────────────────────────────────── */
const ADMIN_FIELDS = [
  { name:'legalClauses',         label:'Legal Clauses',         rows:4, req:true,  span:true,
    ph:'Applicable legal clauses, regulatory references, contractual obligations…' },
  { name:'procurementMethod',    label:'Procurement Method',    rows:2, req:true,  span:false,
    ph:'e.g., Open competitive tender, Restricted tender…' },
  { name:'paymentMethod',        label:'Payment Method',        rows:2, req:true,  span:false,
    ph:'e.g., 30% advance on contract signature, balance on delivery…' },
  { name:'performanceGuarantee', label:'Performance Guarantee', rows:2, req:false, span:false,
    ph:'e.g., 5% of contract value, valid 12 months…' },
  { name:'delayPenalties',       label:'Delay Penalties',       rows:2, req:false, span:false,
    ph:'e.g., 1‰ per calendar day of delay, capped at 10%…' },
];
const EMPTY_ADMIN = { legalClauses:'', procurementMethod:'', paymentMethod:'', performanceGuarantee:'', delayPenalties:'' };

const AdminInfoSection = ({ adminInfo, onSave }) => {
  const isDone = adminInfo?.isCompleted;
  const [open,    setOpen]    = useState(true);
  const [editing, setEditing] = useState(!isDone);
  const [saving,  setSaving]  = useState(false);
  const [err,     setErr]     = useState('');
  const [form,    setForm]    = useState({ ...EMPTY_ADMIN });

  useEffect(() => {
    setForm({
      legalClauses:         adminInfo?.legalClauses         ?? '',
      procurementMethod:    adminInfo?.procurementMethod    ?? '',
      paymentMethod:        adminInfo?.paymentMethod        ?? '',
      performanceGuarantee: adminInfo?.performanceGuarantee ?? '',
      delayPenalties:       adminInfo?.delayPenalties       ?? '',
    });
    if (adminInfo?.isCompleted) setEditing(false);
  }, [adminInfo]);

  const filled   = ADMIN_FIELDS.filter(f => form[f.name]?.trim()).length;
  const onChange = e => { setForm(p => ({ ...p, [e.target.name]: e.target.value })); setErr(''); };

  const onSubmit = async e => {
    e.preventDefault();
    const missing = ADMIN_FIELDS.filter(f => f.req && !form[f.name]?.trim());
    if (missing.length) { setErr(`Required: ${missing.map(f => f.label).join(', ')}`); return; }
    setSaving(true); setErr('');
    try { await onSave(form); setEditing(false); }
    catch (ex) { setErr(ex.message || 'Save failed.'); }
    finally { setSaving(false); }
  };

  return (
    <div style={{borderRadius:16,overflow:'hidden',border: isDone && !editing ? '1.5px solid #bfdbfe' : '1.5px solid #93c5fd',boxShadow:'0 2px 8px rgba(15,23,42,.06)'}}>
      {/* Header */}
      <div style={{padding:'14px 18px',background: isDone && !editing ? 'linear-gradient(135deg,#1d4ed8,#2563eb)' : 'linear-gradient(135deg,#1e3a8a,#1d4ed8)'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <button type="button" onClick={() => setOpen(o => !o)}
            style={{display:'flex',alignItems:'center',gap:10,background:'none',border:'none',cursor:'pointer',flex:1,textAlign:'left'}}>
            <div style={{width:34,height:34,background:'rgba(255,255,255,.2)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center'}}>
              <ShieldCheck style={{width:15,height:15,color:'#fff'}}/>
            </div>
            <div>
              <p className="a" style={{fontSize:13,fontWeight:800,color:'#fff'}}>Admin Info — Legal &amp; Procurement</p>
              <p style={{fontSize:11,color:'rgba(255,255,255,.65)',marginTop:2}}>
                {editing ? `${filled}/${ADMIN_FIELDS.length} fields filled` : isDone ? 'Saved · click Edit to update' : 'Required before publishing'}
              </p>
            </div>
          </button>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            {isDone && !editing
              ? <span className="a" style={{display:'flex',alignItems:'center',gap:4,fontSize:10,fontWeight:800,padding:'3px 10px',borderRadius:999,background:'#d1fae5',color:'#065f46'}}>
                  <CheckCircle style={{width:11,height:11}}/>Saved
                </span>
              : <span className="a" style={{display:'flex',alignItems:'center',gap:4,fontSize:10,fontWeight:800,padding:'3px 10px',borderRadius:999,background:'rgba(255,255,255,.15)',color:'rgba(255,255,255,.8)'}}>
                  <Clock style={{width:11,height:11}}/>{editing ? 'Editing' : 'Pending'}
                </span>
            }
            {isDone && !editing && (
              <button onClick={() => setEditing(true)}
                className="a" style={{display:'flex',alignItems:'center',gap:5,padding:'5px 12px',fontSize:11,fontWeight:800,color:'#1d4ed8',background:'#fff',border:'none',borderRadius:8,cursor:'pointer'}}>
                <Edit2 style={{width:11,height:11}}/>Edit
              </button>
            )}
            <button onClick={() => setOpen(o => !o)} style={{background:'rgba(255,255,255,.15)',border:'none',borderRadius:8,padding:6,cursor:'pointer',display:'flex',alignItems:'center',color:'rgba(255,255,255,.7)'}}>
              {open ? <ChevronUp style={{width:14,height:14}}/> : <ChevronDown style={{width:14,height:14}}/>}
            </button>
          </div>
        </div>
        {editing && (
          <div style={{display:'flex',gap:4,marginTop:10}}>
            {ADMIN_FIELDS.map(f => (
              <div key={f.name} style={{flex:1,height:3,borderRadius:999,background: form[f.name]?.trim() ? '#34d399' : 'rgba(255,255,255,.2)',transition:'background .3s'}}/>
            ))}
          </div>
        )}
      </div>

      {open && (
        <div style={{background:'#fff'}}>
          {editing ? (
            <form onSubmit={onSubmit} style={{padding:20,display:'flex',flexDirection:'column',gap:16}}>
              {err && <Err msg={err}/>}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
                {ADMIN_FIELDS.map(f => (
                  <div key={f.name} style={{gridColumn: f.span ? '1/-1' : 'auto'}}>
                    <Label text={f.label} required={f.req}/>
                    <textarea name={f.name} value={form[f.name]} onChange={onChange}
                      rows={f.rows} placeholder={f.ph} disabled={saving}
                      className="field" style={{opacity:saving?.7:1}}/>
                  </div>
                ))}
              </div>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',paddingTop:10,borderTop:'1px solid #f1f5f9'}}>
                <p style={{fontSize:10,color:'#94a3b8'}}><span style={{color:'#dc2626'}}>*</span> Required</p>
                <div style={{display:'flex',gap:10}}>
                  {isDone && (
                    <button type="button" onClick={() => { setEditing(false); setErr(''); }} disabled={saving}
                      className="a" style={{padding:'8px 18px',borderRadius:10,border:'1.5px solid #e2e8f0',background:'#fff',cursor:'pointer',fontSize:12,fontWeight:700,color:'#475569'}}>
                      Cancel
                    </button>
                  )}
                  <button type="submit" disabled={saving} className="btn-blue a"
                    style={{display:'flex',alignItems:'center',gap:7,padding:'8px 20px',borderRadius:10,fontSize:12}}>
                    {saving ? <><Loader2 style={{width:13,height:13}} className="spin"/>Saving…</> : <><Save style={{width:13,height:13}}/>Save</>}
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div style={{padding:20,display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
              {ADMIN_FIELDS.map(f => (
                <div key={f.name} style={{gridColumn: f.span ? '1/-1' : 'auto',padding:'12px 14px',background:'#f8fafc',borderRadius:12,border:'1.5px solid #f1f5f9'}}>
                  <p style={{fontSize:10,fontWeight:800,color:'#94a3b8',textTransform:'uppercase',letterSpacing:'.07em',marginBottom:6}}>{f.label}</p>
                  <p className="a" style={{fontSize:13,color:'#334155',lineHeight:1.6,whiteSpace:'pre-wrap'}}>
                    {form[f.name]?.trim() || <span style={{color:'#cbd5e1',fontStyle:'italic',fontSize:12}}>Not provided</span>}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Lot Component for Admin View ───────────────────────────────────────── */
const AdminLotView = ({ lot }) => {
  const [open, setOpen] = useState(false);
  const lotTotal = (lot.items ?? []).reduce((s, i) => s + calcAmount(i), 0);

  if (!lot.items || lot.items.length === 0) {
    return (
      <div style={{borderRadius:12,border:'1.5px solid #f1f5f9',overflow:'hidden'}}>
        <div style={{padding:'12px 16px',background:'#f8fafc',display:'flex',alignItems:'center',justifyContent:'space-between'}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:28,height:28,borderRadius:8,background:'#94a3b8',display:'flex',alignItems:'center',justifyContent:'center'}}>
              <span style={{fontSize:11,fontWeight:800,color:'#fff'}}>{lot.lotId}</span>
            </div>
            <span className="a" style={{fontSize:13,fontWeight:700,color:'#475569'}}>{lot.lotName}</span>
          </div>
          <span style={{fontSize:11,color:'#94a3b8',fontStyle:'italic'}}>No items</span>
        </div>
      </div>
    );
  }

  return (
    <div style={{borderRadius:12,border:'1.5px solid #f1f5f9',overflow:'hidden'}}>
      <button type="button" onClick={() => setOpen(o => !o)}
        style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 16px',background:'#f8fafc',border:'none',cursor:'pointer'}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:28,height:28,borderRadius:8,background:'#0f766e',display:'flex',alignItems:'center',justifyContent:'center'}}>
            <span style={{fontSize:11,fontWeight:800,color:'#fff'}}>{lot.lotId}</span>
          </div>
          <span className="a" style={{fontSize:13,fontWeight:700,color:'#1e293b'}}>{lot.lotName}</span>
          <span style={{fontSize:11,color:'#64748b'}}>{lot.items.length} items</span>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <span className="mono" style={{fontSize:12,fontWeight:800,color:'#0f766e'}}>{fmtMoney(lotTotal)}</span>
          {open ? <ChevronUp style={{width:14,height:14,color:'#94a3b8'}}/> : <ChevronDown style={{width:14,height:14,color:'#94a3b8'}}/>}
        </div>
      </button>

      {open && (
        <div style={{background:'#fff',padding:'12px 0'}}>
          {/* Header row */}
          <div style={{display:'grid',gridTemplateColumns:'2fr 70px 90px 100px 100px',gap:8,padding:'10px 16px',background:'#fafbfc',borderBottom:'1px solid #f1f5f9',fontSize:10,fontWeight:800,color:'#64748b',textTransform:'uppercase'}}>
            <span>Designation</span>
            <span>Qty</span>
            <span>Unit</span>
            <span>Unit Price</span>
            <span>Total</span>
          </div>
          
          {lot.items.map((item, idx) => (
            <div key={idx} style={{display:'grid',gridTemplateColumns:'2fr 70px 90px 100px 100px',gap:8,padding:'10px 16px',borderBottom:'1px solid #f8fafc',alignItems:'center'}}>
              <span className="a" style={{fontSize:13,fontWeight:600,color:'#334155'}}>{item.designation}</span>
              <span style={{fontSize:13,color:'#475569'}}>{item.quantity}</span>
              <span style={{fontSize:13,color:'#64748b'}}>{item.unit}</span>
              <span className="mono" style={{fontSize:12,fontWeight:600,color:'#0f766e'}}>{fmtMoney(item.price)}</span>
              <span className="mono" style={{fontSize:12,fontWeight:800,color:'#0f766e'}}>{fmtMoney(calcAmount(item))}</span>
            </div>
          ))}
          
          {lot.items.some(i => i.descriptiveBill) && (
            <div style={{padding:'12px 16px',borderTop:'1px solid #f1f5f9',background:'#fafbfc'}}>
              <p style={{fontSize:11,fontWeight:700,color:'#64748b',marginBottom:6}}>Descriptive Bills:</p>
              {lot.items.filter(i => i.descriptiveBill).map((item, idx) => (
                <p key={idx} style={{fontSize:11,color:'#475569',marginBottom:4,fontStyle:'italic'}}>
                  <strong>{item.designation}:</strong> {item.descriptiveBill}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Technical Docs Panel (read-only for admin) ─────────────────────────── */
const TECH_DISPLAY_FIELDS = [
  { key:'selectionCriteria', label:'Selection / Evaluation Criteria', span:true  },
  { key:'duration',          label:'Execution Duration',              span:false },
];

const TechnicalDocsPanel = ({ technicalDocs }) => {
  const [open, setOpen] = useState(true);
  const isDone = technicalDocs?.isCompleted;
  const lots = technicalDocs?.lots ?? [];
  const totalBudget = lots.reduce((s, l) => s + (l.items ?? []).reduce((ss, i) => ss + calcAmount(i), 0), 0);
  const totalItems = lots.reduce((s, l) => s + (l.items?.length ?? 0), 0);

  return (
    <div style={{borderRadius:16,overflow:'hidden',border: isDone ? '1.5px solid #99f6e4' : '1.5px solid #fde68a',boxShadow:'0 2px 8px rgba(15,23,42,.06)'}}>
      <button type="button" onClick={() => setOpen(o => !o)}
        style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'14px 18px',border:'none',cursor:'pointer',
          background: isDone ? 'linear-gradient(135deg,#0f766e,#0d9488)' : 'linear-gradient(135deg,#d97706,#f59e0b)'}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:34,height:34,background:'rgba(255,255,255,.2)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center'}}>
            <FlaskConical style={{width:15,height:15,color:'#fff'}}/>
          </div>
          <div style={{textAlign:'left'}}>
            <p className="a" style={{fontSize:13,fontWeight:800,color:'#fff'}}>Technical Documentation</p>
            <p style={{fontSize:11,color:'rgba(255,255,255,.7)',marginTop:2}}>
              {isDone ? 'Submitted by Technical Office · read-only' : 'Awaiting Technical Office'}
            </p>
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          {isDone
            ? <span className="a" style={{display:'flex',alignItems:'center',gap:4,fontSize:10,fontWeight:800,padding:'3px 10px',borderRadius:999,background:'#d1fae5',color:'#065f46'}}>
                <CheckCircle style={{width:11,height:11}}/>Done
              </span>
            : <span className="a" style={{display:'flex',alignItems:'center',gap:4,fontSize:10,fontWeight:800,padding:'3px 10px',borderRadius:999,background:'rgba(255,255,255,.2)',color:'#fff'}}>
                <Clock style={{width:11,height:11}}/>Pending
              </span>
          }
          {open ? <ChevronUp style={{width:14,height:14,color:'rgba(255,255,255,.6)'}}/> : <ChevronDown style={{width:14,height:14,color:'rgba(255,255,255,.6)'}}/>}
        </div>
      </button>

      {open && (
        <div style={{background:'#fff',padding:20,display:'flex',flexDirection:'column',gap:20}}>
          {isDone ? (
            <>
              {/* Criteria & Duration */}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                {TECH_DISPLAY_FIELDS.map(f => (
                  <div key={f.key} style={{gridColumn: f.span ? '1/-1' : 'auto',padding:'14px 16px',background:'#f8fafc',borderRadius:12,border:'1.5px solid #f1f5f9'}}>
                    <p style={{fontSize:10,fontWeight:800,color:'#64748b',textTransform:'uppercase',letterSpacing:'.07em',marginBottom:8}}>{f.label}</p>
                    <p className="a" style={{fontSize:13,color:'#334155',lineHeight:1.6,whiteSpace:'pre-wrap'}}>
                      {technicalDocs?.[f.key]?.trim() || <span style={{color:'#cbd5e1',fontStyle:'italic',fontSize:12}}>—</span>}
                    </p>
                  </div>
                ))}
              </div>

              {/* Lots summary with items */}
              {lots.length > 0 ? (
                <div>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
                    <div>
                      <p style={{fontSize:11,fontWeight:800,color:'#64748b',textTransform:'uppercase',letterSpacing:'.07em'}}>
                        Lots & Items ({lots.length} lots, {totalItems} items)
                      </p>
                    </div>
                    <span className="mono" style={{fontSize:14,fontWeight:800,color:'#0f766e'}}>{fmtMoney(totalBudget)}</span>
                  </div>
                  <div style={{display:'flex',flexDirection:'column',gap:8}}>
                    {lots.map(lot => (
                      <AdminLotView key={lot.lotId} lot={lot} />
                    ))}
                  </div>
                </div>
              ) : (
                <div style={{textAlign:'center',padding:'32px 0'}}>
                  <Package style={{width:32,height:32,color:'#94a3b8',margin:'0 auto 12px'}}/>
                  <p className="a" style={{fontSize:13,color:'#64748b'}}>No lots have been created yet</p>
                </div>
              )}
            </>
          ) : (
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',padding:'40px 0',textAlign:'center'}}>
              <div style={{width:56,height:56,background:'#fffbeb',borderRadius:16,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:12}}>
                <Lock style={{width:24,height:24,color:'#d97706'}}/>
              </div>
              <p className="a" style={{fontSize:13,fontWeight:800,color:'#334155',marginBottom:6}}>Waiting for Technical Office</p>
              <p style={{fontSize:12,color:'#94a3b8',maxWidth:240,lineHeight:1.6}}>
                Technical staff must submit lots, items, criteria and duration
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* ─── Readiness Row ──────────────────────────────────────────────────────── */
const ReadinessRow = ({ ok, label, sub }) => (
  <div style={{display:'flex',alignItems:'center',gap:12,padding:'10px 12px',borderRadius:10,border:`1.5px solid ${ok?'#bbf7d0':'#f1f5f9'}`,background:ok?'#f0fdf4':'#f8fafc'}}>
    <div style={{width:22,height:22,borderRadius:'50%',background:ok?'#22c55e':'#e2e8f0',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
      {ok
        ? <CheckCircle style={{width:13,height:13,color:'#fff'}}/>
        : <div style={{width:7,height:7,borderRadius:'50%',background:'#94a3b8'}}/>}
    </div>
    <div>
      <p className="a" style={{fontSize:12,fontWeight:800,color:ok?'#14532d':'#475569'}}>{label}</p>
      {sub && <p style={{fontSize:11,color:ok?'#16a34a':'#94a3b8',marginTop:1}}>{sub}</p>}
    </div>
  </div>
);

/* ─── Step Tracker ───────────────────────────────────────────────────────── */
const STEPS = [
  { label:'Lots & Items', icon:Layers      },
  { label:'Admin Info',   icon:ShieldCheck },
  { label:'Tech Docs',    icon:FlaskConical},
  { label:'Publish',      icon:Send        },
];
const StepTracker = ({ done }) => (
  <div style={{display:'flex',alignItems:'flex-start',justifyContent:'center',gap:0,width:'100%',maxWidth:500,margin:'0 auto'}}>
    {STEPS.map((step, i) => {
      const Icon   = step.icon;
      const isDone = done[i];
      const isNext = !isDone && (i === 0 || done[i - 1]);
      const isLast = i === STEPS.length - 1;
      return (
        <React.Fragment key={i}>
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:6}}>
            <div style={{
              width:40,height:40,borderRadius:14,display:'flex',alignItems:'center',justifyContent:'center',
              border:`2px solid ${isDone?'#22c55e':isNext?'#3b82f6':'#e2e8f0'}`,
              background: isDone?'#22c55e':isNext?'#3b82f6':'#fff',
              boxShadow: isDone?'0 4px 12px rgba(34,197,94,.25)':isNext?'0 4px 12px rgba(59,130,246,.25)':'none',
              transition:'all .3s',
            }}>
              {isDone
                ? <CheckCircle style={{width:18,height:18,color:'#fff'}}/>
                : <Icon style={{width:16,height:16,color:isDone||isNext?'#fff':'#cbd5e1'}}/>}
            </div>
            <span className="a" style={{fontSize:10,fontWeight:800,color:isDone?'#16a34a':isNext?'#2563eb':'#94a3b8',whiteSpace:'nowrap'}}>
              {step.label}
            </span>
          </div>
          {!isLast && (
            <div style={{height:2,width:60,marginTop:19,borderRadius:999,background:done[i]?'#86efac':'#e2e8f0',transition:'background .5s',margin:'19px 4px 0'}}/>
          )}
        </React.Fragment>
      );
    })}
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN — Admin Project Details
═══════════════════════════════════════════════════════════════════════════ */
export default function ProjectDetailsPage() {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [project,          setProject]          = useState(null);
  const [loading,          setLoading]          = useState(true);
  const [error,            setError]            = useState('');
  const [isPublishing,     setIsPublishing]     = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [toast,            setToast]            = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  /* ── Fetch ── */
  const fetchProject = useCallback(async () => {
    try {
      setLoading(true); setError('');
      const res = await api.get(`/projects/${id}`);
      if (res.data.status === 'success') setProject(res.data.data.project);
      else setError(res.data.message || 'Failed to load');
    } catch (e) { setError(e.response?.data?.message || 'Server error'); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetchProject(); }, [fetchProject]);

  /* ── Save admin info ── */
  const handleSaveAdminInfo = async formData => {
    const res     = await api.put(`/projects/${id}/admin-info`, formData);
    const updated = res.data?.data?.project ?? res.data?.project;
    if (updated) { setProject(updated); showToast('Admin info saved'); }
    else throw new Error(res.data?.message || 'Save failed');
  };

  /* ── Publish ── */
  const handlePublish = async publishData => {
    setIsPublishing(true);
    try {
      const res = await api.put(`/projects/${id}/publish`, publishData);
      if (res.data.status === 'success') {
        setProject(res.data.data.project);
        setShowPublishModal(false);
        showToast('Consultation published! Suppliers can now submit offers.');
      } else showToast(res.data.message || 'Publish failed', 'error');
    } catch (e) { showToast(e.response?.data?.message || 'Publish failed', 'error'); }
    finally { setIsPublishing(false); }
  };

  const handleUnpublish = async () => {
    if (!window.confirm('Unpublish this consultation?')) return;
    setIsPublishing(true);
    try {
      const res = await api.put(`/projects/${id}/unpublish`);
      if (res.data.status === 'success') {
        setProject(res.data.data.project);
        showToast('Unpublished');
      }
    } catch (e) { showToast(e.response?.data?.message || 'Failed', 'error'); }
    finally { setIsPublishing(false); }
  };

  /* ── Derived ── */
  const lots        = project?.technicalDocs?.lots ?? [];
  const totalLots   = lots.length;
  const totalItems  = lots.reduce((s, l) => s + (l.items?.length ?? 0), 0);
  const totalBudget = lots.reduce((s, l) => s + (l.items ?? []).reduce((ss, i) => ss + calcAmount(i), 0), 0);

  const rd = {
    lotsOk:    totalLots > 0 && lots.every(l => (l.items?.length ?? 0) > 0),
    adminOk:   project?.adminInfo?.isCompleted     === true,
    techOk:    project?.technicalDocs?.isCompleted === true,
    published: project?.status === 'published',
  };

  const canPublish     = rd.lotsOk && rd.adminOk && rd.techOk;
  const isConsultation = project?.type === 'consultation';
  const isPublished    = project?.status === 'published';
  const stepsDone      = [rd.lotsOk, rd.adminOk, rd.techOk, rd.published];

  /* ── Loading / Error ── */
  if (loading) return (
    <Layout>
      <Styles/>
      <div className="a" style={{minHeight:'100vh',background:'#f8fafc',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:12}}>
        <div className="spin" style={{width:44,height:44,borderRadius:'50%',border:'4px solid #e2e8f0',borderTopColor:'#3b82f6'}}/>
        <p style={{fontSize:13,fontWeight:700,color:'#94a3b8'}}>Loading project…</p>
      </div>
    </Layout>
  );

  if (!project) return (
    <Layout>
      <Styles/>
      <div className="a" style={{minHeight:'100vh',background:'#f8fafc',display:'flex',alignItems:'center',justifyContent:'center',padding:24}}>
        <div style={{maxWidth:360,background:'#fff',borderRadius:20,border:'1.5px solid #fecaca',padding:32,textAlign:'center'}}>
          <AlertCircle style={{width:32,height:32,color:'#dc2626',margin:'0 auto 12px'}}/>
          <p style={{fontSize:15,fontWeight:800,color:'#1e293b',marginBottom:8}}>Project Not Found</p>
          <p style={{fontSize:13,color:'#64748b',marginBottom:20}}>{error || 'This project may have been deleted.'}</p>
          <button onClick={() => navigate('/admin/projects')} className="btn-blue a"
            style={{display:'flex',alignItems:'center',justifyContent:'center',gap:7,width:'100%',padding:'11px 0',borderRadius:12,fontSize:13}}>
            <ArrowLeft style={{width:14,height:14}}/>Back to Projects
          </button>
        </div>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <Styles/>
      <div className="a" style={{minHeight:'100vh',background:'#f8fafc'}}>

        {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)}/>}

        {/* ── Sticky Top Bar ── */}
        <div style={{position:'sticky',top:0,zIndex:40,background:'rgba(255,255,255,.96)',backdropFilter:'blur(10px)',borderBottom:'1px solid #e2e8f0',boxShadow:'0 1px 8px rgba(15,23,42,.06)'}}>
          <div style={{maxWidth:1100,margin:'0 auto',padding:'0 24px',height:60,display:'flex',alignItems:'center',justifyContent:'space-between',gap:16}}>
            <div style={{display:'flex',alignItems:'center',gap:12,minWidth:0,flex:1}}>
              <button onClick={() => navigate('/admin/projects')}
                style={{padding:8,background:'#f1f5f9',border:'none',borderRadius:10,cursor:'pointer',display:'flex',alignItems:'center',color:'#475569'}}>
                <ArrowLeft style={{width:17,height:17}}/>
              </button>
              <div style={{width:1,height:22,background:'#e2e8f0'}}/>
              <div style={{minWidth:0}}>
                <h1 style={{fontSize:14,fontWeight:800,color:'#1e293b',overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'}}>{project.projectName}</h1>
                <div style={{display:'flex',alignItems:'center',gap:6,marginTop:2}}>
                  <span style={{fontSize:10,fontWeight:800,padding:'2px 8px',borderRadius:999,
                    background: isConsultation ? '#f3e8ff' : '#dbeafe',
                    color:      isConsultation ? '#7e22ce'  : '#1d4ed8'}}>
                    {isConsultation ? 'CONSULTATION' : 'BON COMMANDE'}
                  </span>
                  <span style={{fontSize:10,fontWeight:800,padding:'2px 8px',borderRadius:999,
                    background: isPublished ? '#dcfce7' : '#fef9c3',
                    color:      isPublished ? '#15803d' : '#a16207'}}>
                    {(project.status || 'draft').toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            <div style={{display:'flex',alignItems:'center',gap:8,flexShrink:0}}>
              {isConsultation && !isPublished && (
                <button onClick={() => setShowPublishModal(true)} disabled={!canPublish || isPublishing}
                  className="btn-green a"
                  style={{display:'flex',alignItems:'center',gap:7,padding:'9px 20px',borderRadius:11,fontSize:13}}>
                  <Send style={{width:14,height:14}}/>Publish
                </button>
              )}
              {isConsultation && isPublished && (
                <button onClick={handleUnpublish} disabled={isPublishing}
                  style={{display:'flex',alignItems:'center',gap:7,padding:'8px 16px',borderRadius:11,fontSize:12,fontWeight:800,color:'#dc2626',background:'#fef2f2',border:'1.5px solid #fecaca',cursor:'pointer'}}>
                  Unpublish
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{maxWidth:1100,margin:'0 auto',padding:'28px 24px',display:'flex',flexDirection:'column',gap:24}}>

          {/* Stats */}
          <div className="fu" style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:14}}>
            {[
              { icon:DollarSign, label:'Total Budget', val:fmtMoney(totalBudget), bg:'#f0fdf4', ic:'#16a34a' },
              { icon:Layers,     label:'Lots',         val:totalLots,              bg:'#eff6ff', ic:'#2563eb' },
              { icon:Package,    label:'Items',        val:totalItems,             bg:'#faf5ff', ic:'#7c3aed' },
              { icon:BarChart3,  label:'Status',       val:isPublished?'Published':'Draft', bg: isPublished?'#f0fdf4':'#fef9c3', ic: isPublished?'#16a34a':'#a16207' },
            ].map(({ icon:Icon, label, val, bg, ic }) => (
              <div key={label} style={{background:'#fff',borderRadius:14,border:'1.5px solid #f1f5f9',padding:'14px 16px',boxShadow:'0 2px 6px rgba(15,23,42,.04)'}}>
                <div style={{width:32,height:32,borderRadius:9,background:bg,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:10}}>
                  <Icon style={{width:15,height:15,color:ic}}/>
                </div>
                <p className="mono" style={{fontSize:19,fontWeight:800,color:'#1e293b',lineHeight:1}}>{val}</p>
                <p style={{fontSize:11,fontWeight:600,color:'#94a3b8',marginTop:4}}>{label}</p>
              </div>
            ))}
          </div>

          {/* Step Tracker */}
          {isConsultation && (
            <div className="fu" style={{background:'#fff',borderRadius:16,border:'1.5px solid #f1f5f9',padding:'22px 24px',boxShadow:'0 2px 6px rgba(15,23,42,.04)'}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
                <div>
                  <h2 style={{fontSize:13,fontWeight:800,color:'#1e293b'}}>Publication Progress</h2>
                  <p style={{fontSize:11,color:'#94a3b8',marginTop:2}}>Complete all 4 steps to publish</p>
                </div>
                <span className="a" style={{fontSize:11,fontWeight:800,color:'#64748b',background:'#f1f5f9',padding:'4px 12px',borderRadius:999}}>
                  {stepsDone.filter(Boolean).length}/4 done
                </span>
              </div>
              <StepTracker done={stepsDone}/>
            </div>
          )}

          {/* Two-column */}
          <div className="fu" style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:20,alignItems:'start'}}>

            {/* LEFT — Admin Info */}
            <AdminInfoSection adminInfo={project.adminInfo} onSave={handleSaveAdminInfo}/>

            {/* RIGHT — Technical Docs (read-only with full item details) */}
            <TechnicalDocsPanel technicalDocs={project.technicalDocs}/>

          </div>

          {/* Publish Readiness Panel */}
          {isConsultation && (
            <div className="fu" style={{borderRadius:16,border: canPublish ? '1.5px solid #bbf7d0' : '1.5px solid #e2e8f0',overflow:'hidden',boxShadow:'0 2px 6px rgba(15,23,42,.04)'}}>
              <div style={{padding:'14px 20px',background: canPublish ? 'linear-gradient(135deg,#15803d,#16a34a)' : 'linear-gradient(135deg,#475569,#64748b)'}}>
                <div style={{display:'flex',alignItems:'center',gap:10}}>
                  <div style={{width:34,height:34,background:'rgba(255,255,255,.2)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center'}}>
                    {canPublish ? <Zap style={{width:15,height:15,color:'#fff'}}/> : <FileCheck style={{width:15,height:15,color:'#fff'}}/>}
                  </div>
                  <div>
                    <p className="a" style={{fontSize:13,fontWeight:800,color:'#fff'}}>{canPublish ? 'Ready to Publish!' : 'Publication Requirements'}</p>
                    <p style={{fontSize:11,color:'rgba(255,255,255,.7)'}}>{canPublish ? 'All conditions met' : 'Complete all items below'}</p>
                  </div>
                </div>
              </div>

              <div style={{background:'#fff',padding:20,display:'flex',flexDirection:'column',gap:10}}>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:10}}>
                  <ReadinessRow ok={rd.lotsOk}  label="Lots & Items"   sub={rd.lotsOk  ? `${totalLots} lots · ${totalItems} items` : 'Add lots with items'}/>
                  <ReadinessRow ok={rd.adminOk}  label="Admin Info"     sub={rd.adminOk ? 'Legal details saved'                    : 'Fill admin section above'}/>
                  <ReadinessRow ok={rd.techOk}   label="Technical Docs" sub={rd.techOk  ? 'Submitted by tech office'               : 'Awaiting technical office'}/>
                </div>

                {isPublished ? (
                  <div style={{marginTop:4,display:'flex',gap:16,alignItems:'center',padding:'14px 16px',background:'#f0fdf4',borderRadius:12,border:'1.5px solid #bbf7d0'}}>
                    <div style={{flex:1,display:'flex',gap:24}}>
                      {[
                        ['Published',   project.publicationDate   ],
                        ['Deadline',    project.submissionDeadline],
                        ['Offers open', project.offersOpeningTime ],
                      ].map(([l, d]) => (
                        <div key={l}>
                          <p style={{fontSize:10,fontWeight:800,color:'#16a34a',textTransform:'uppercase',letterSpacing:'.06em'}}>{l}</p>
                          <p className="mono" style={{fontSize:12,fontWeight:800,color:'#14532d',marginTop:2}}>{fmtDate(d)}</p>
                        </div>
                      ))}
                    </div>
                    <button onClick={handleUnpublish} disabled={isPublishing}
                      style={{padding:'8px 16px',fontSize:12,fontWeight:800,color:'#dc2626',background:'#fef2f2',border:'1.5px solid #fecaca',borderRadius:10,cursor:'pointer'}}>
                      Unpublish
                    </button>
                  </div>
                ) : (
                  <div style={{marginTop:4,display:'flex',alignItems:'center',gap:14}}>
                    <button onClick={() => setShowPublishModal(true)} disabled={!canPublish}
                      className="btn-green a"
                      style={{display:'flex',alignItems:'center',gap:8,flex:1,justifyContent:'center',padding:'12px 0',borderRadius:12,fontSize:13}}>
                      <Send style={{width:15,height:15}}/>Publish Consultation
                    </button>
                    {!canPublish && (
                      <p style={{fontSize:11,color:'#94a3b8'}}>Complete all 3 requirements above to unlock</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>

      <PublishConsultationModal
        isOpen={showPublishModal}
        onClose={() => setShowPublishModal(false)}
        onSubmit={handlePublish}
        project={project}
      />
    </Layout>
  );
}