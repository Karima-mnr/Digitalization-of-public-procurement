import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import {
  ArrowLeft, Plus, Trash2, Save, Package, Layers,
  CheckCircle, AlertCircle, Loader2, ChevronDown, ChevronUp,
  X, FlaskConical, DollarSign, Edit3,
} from 'lucide-react';

/* ─── Design tokens ──────────────────────────────────────────────────────── */
const C = {
  800:'#202000', 700:'#404020', 600:'#406020', 500:'#608040',
  400:'#80a060', 300:'#808060', 200:'#b4b478', 100:'#e8e8d0',
  50:'#f4f3ec', border:'#d4d0a0', borderL:'#e8e8d0',
};

const Styles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
    .t    { font-family:'Plus Jakarta Sans',sans-serif; }
    .mono { font-family:'JetBrains Mono',monospace; }
    @keyframes fadeUp  { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
    @keyframes toastIn { from{transform:translateX(110%);opacity:0} to{transform:translateX(0);opacity:1} }
    @keyframes spin    { to{transform:rotate(360deg)} }
    .fu   { animation:fadeUp  .4s cubic-bezier(.22,1,.36,1) both }
    .ti   { animation:toastIn .35s cubic-bezier(.34,1.56,.64,1) both }
    .spin { animation:spin .8s linear infinite }

    .btn-p {
      background:linear-gradient(135deg,#304818,${C[600]});
      color:#fff; font-weight:800; border:none; cursor:pointer;
      transition:all .15s; box-shadow:0 2px 8px rgba(64,96,32,.3);
    }
    .btn-p:hover:not(:disabled) { filter:brightness(1.1); transform:translateY(-1px); }
    .btn-p:disabled { opacity:.45; cursor:not-allowed; }

    .btn-g { background:transparent; border:1.5px solid ${C.border}; color:${C[700]}; font-weight:700; cursor:pointer; transition:all .15s; }
    .btn-g:hover { background:${C[50]}; border-color:${C[300]}; }

    .field {
      background:#faf9f2; border:1.5px solid ${C.border};
      border-radius:10px; padding:10px 13px; font-size:13px;
      font-family:'Plus Jakarta Sans',sans-serif; width:100%;
      outline:none; transition:all .15s; color:${C[800]};
    }
    .field:hover { border-color:${C[300]}; background:#fff; }
    .field:focus { border-color:${C[600]}; box-shadow:0 0 0 3px rgba(64,96,32,.12); background:#fff; }
    textarea.field { resize:vertical; }

    .row:hover { background:#f0f4e8; }
    input[type=number]::-webkit-inner-spin-button { opacity:.6; }
  `}</style>
);

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const calcAmount = i => (i.quantity ?? 0) * (i.price ?? 0);
const fmtMoney   = n => new Intl.NumberFormat('fr-DZ').format(n ?? 0) + ' DA';

/* ─── Toast ──────────────────────────────────────────────────────────────── */
const Toast = ({ msg, type, onClose }) => (
  <div className="ti t" style={{
    position:'fixed',top:20,right:20,zIndex:300,
    display:'flex',alignItems:'center',gap:10,
    padding:'12px 18px',borderRadius:14,
    background: type === 'error' ? '#991b1b' : `linear-gradient(135deg,${C[700]},${C[600]})`,
    color:'#fff',boxShadow:'0 8px 28px rgba(0,0,0,.25)',fontSize:13,fontWeight:700,
  }}>
    {type === 'error'
      ? <AlertCircle style={{width:16,height:16,flexShrink:0}}/>
      : <CheckCircle style={{width:16,height:16,flexShrink:0}}/>}
    <span>{msg}</span>
    <button onClick={onClose} style={{marginLeft:6,background:'rgba(255,255,255,.2)',border:'none',borderRadius:6,padding:'3px 6px',cursor:'pointer',color:'#fff',display:'flex',alignItems:'center'}}>
      <X style={{width:12,height:12}}/>
    </button>
  </div>
);

/* ─── Modal shell ────────────────────────────────────────────────────────── */
const Modal = ({ title, icon:Icon, onClose, children }) => (
  <div style={{position:'fixed',inset:0,zIndex:200,background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
    <div className="t fu" style={{width:'100%',maxWidth:480,background:'#fff',borderRadius:20,boxShadow:'0 20px 60px rgba(0,0,0,.2)',overflow:'hidden'}}>
      <div style={{padding:'16px 20px',background:`linear-gradient(135deg,${C[700]},${C[600]})`,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <Icon style={{width:17,height:17,color:'#fff'}}/>
          <span style={{fontWeight:800,color:'#fff',fontSize:14}}>{title}</span>
        </div>
        <button onClick={onClose} style={{background:'rgba(255,255,255,.2)',border:'none',borderRadius:8,padding:6,cursor:'pointer',color:'#fff',display:'flex',alignItems:'center'}}>
          <X style={{width:13,height:13}}/>
        </button>
      </div>
      <div style={{padding:22}}>{children}</div>
    </div>
  </div>
);

/* ─── Add Lot Modal ──────────────────────────────────────────────────────── */
const AddLotModal = ({ onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [err,  setErr]  = useState('');
  const submit = e => {
    e.preventDefault();
    if (!name.trim()) { setErr('Lot name is required'); return; }
    onAdd(name.trim());
  };
  return (
    <Modal title="Add Lot" icon={Layers} onClose={onClose}>
      <form onSubmit={submit} style={{display:'flex',flexDirection:'column',gap:16}}>
        {err && <Err msg={err}/>}
        <div>
          <Label text="Lot Name" required/>
          <input value={name} onChange={e=>{setName(e.target.value);setErr('');}}
            className="field" placeholder="e.g., Civil Works, Electrical…" autoFocus/>
        </div>
        <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
          <button type="button" onClick={onClose} className="btn-g t" style={{padding:'9px 20px',borderRadius:10,fontSize:13}}>Cancel</button>
          <button type="submit" className="btn-p t" style={{padding:'9px 22px',borderRadius:10,fontSize:13}}>Create Lot</button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Add Item Modal ─────────────────────────────────────────────────────── */
const AddItemModal = ({ onClose, onAdd }) => {
  const [f, setF] = useState({ designation:'', unit:'', quantity:'', price:'', descriptiveBill:'' });
  const [err, setErr] = useState('');
  const ch = e => { setF(p=>({...p,[e.target.name]:e.target.value})); setErr(''); };

  const submit = e => {
    e.preventDefault();
    if (!f.designation.trim()) { setErr('Designation is required'); return; }
    if (!f.unit.trim())        { setErr('Unit is required'); return; }
    if (f.quantity === '' || +f.quantity < 0) { setErr('Valid quantity required'); return; }
    if (f.price    === '' || +f.price    < 0) { setErr('Valid unit price required'); return; }
    onAdd({ designation:f.designation.trim(), unit:f.unit.trim(), quantity:+f.quantity, price:+f.price, descriptiveBill:f.descriptiveBill.trim() });
  };

  return (
    <Modal title="Add Item" icon={Package} onClose={onClose}>
      <form onSubmit={submit} style={{display:'flex',flexDirection:'column',gap:16}}>
        {err && <Err msg={err}/>}

        <div>
          <Label text="Designation" required/>
          <input name="designation" value={f.designation} onChange={ch} className="field" placeholder="e.g., Reinforced concrete column"/>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <div>
            <Label text="Unit" required/>
            <input name="unit" value={f.unit} onChange={ch} className="field" placeholder="m², kg, unit…"/>
          </div>
          <div>
            <Label text="Quantity" required/>
            <input name="quantity" value={f.quantity} onChange={ch} type="number" min="0" step="any" className="field" placeholder="0"/>
          </div>
        </div>

        <div>
          <Label text="Unit Price (DA)" required/>
          <input name="price" value={f.price} onChange={ch} type="number" min="0" step="any" className="field" placeholder="0"/>
          {f.quantity !== '' && f.price !== '' && +f.quantity > 0 && +f.price > 0 && (
            <p className="mono" style={{fontSize:11,color:C[600],fontWeight:800,marginTop:6}}>
              Total: {fmtMoney(+f.quantity * +f.price)}
            </p>
          )}
        </div>

        <div>
          <Label text="Descriptive Bill / Standards"/>
          <textarea name="descriptiveBill" value={f.descriptiveBill} onChange={ch} rows={3}
            className="field" placeholder="Technical norms, specifications, standards…"/>
        </div>

        <div style={{display:'flex',gap:10,justifyContent:'flex-end'}}>
          <button type="button" onClick={onClose} className="btn-g t" style={{padding:'9px 20px',borderRadius:10,fontSize:13}}>Cancel</button>
          <button type="submit" className="btn-p t" style={{padding:'9px 22px',borderRadius:10,fontSize:13}}>Add Item</button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Tiny shared helpers ────────────────────────────────────────────────── */
const Label = ({ text, required }) => (
  <label style={{display:'block',fontSize:10,fontWeight:800,color:C[300],textTransform:'uppercase',letterSpacing:'.08em',marginBottom:6}}>
    {text}{required && <span style={{color:'#dc2626',marginLeft:3}}>*</span>}
  </label>
);
const Err = ({ msg }) => (
  <div style={{background:'#fef2f2',border:'1.5px solid #fecaca',borderRadius:10,padding:'10px 14px',fontSize:12,color:'#dc2626',display:'flex',gap:8,alignItems:'center'}}>
    <AlertCircle style={{width:14,height:14,flexShrink:0}}/>{msg}
  </div>
);

/* ─── Lot Block ──────────────────────────────────────────────────────────── */
const LotBlock = ({ lot, onAddItem, onDeleteLot, onDeleteItem, onUpdateItem }) => {
  const [open, setOpen] = useState(true);
  const [showItemModal, setShowItemModal] = useState(false);
  const lotTotal = (lot.items ?? []).reduce((s, i) => s + calcAmount(i), 0);

  return (
    <>
      {showItemModal && (
        <AddItemModal
          onClose={() => setShowItemModal(false)}
          onAdd={item => { onAddItem(lot.lotId, item); setShowItemModal(false); }}
        />
      )}
      <div style={{borderRadius:14,border:`1.5px solid ${C.borderL}`,overflow:'hidden',background:'#fff',boxShadow:'0 2px 8px rgba(32,32,0,.05)'}}>

        {/* Lot header */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'11px 16px',background:C[50],borderBottom:`1px solid ${C.borderL}`}}>
          <button type="button" onClick={() => setOpen(o => !o)}
            style={{display:'flex',alignItems:'center',gap:10,background:'none',border:'none',cursor:'pointer',flex:1,textAlign:'left'}}>
            <div style={{width:28,height:28,borderRadius:8,background:C[600],display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
              <span style={{fontSize:11,fontWeight:800,color:'#fff'}}>{lot.lotId}</span>
            </div>
            <div>
              <p className="t" style={{fontSize:13,fontWeight:800,color:C[700]}}>{lot.lotName}</p>
              <p className="t" style={{fontSize:11,color:C[300]}}>
                {lot.items?.length ?? 0} items ·{' '}
                <span className="mono" style={{fontWeight:700,color:C[600]}}>{fmtMoney(lotTotal)}</span>
              </p>
            </div>
            {open
              ? <ChevronUp   style={{width:14,height:14,color:C[300],marginLeft:4}}/>
              : <ChevronDown style={{width:14,height:14,color:C[300],marginLeft:4}}/>}
          </button>
          <div style={{display:'flex',gap:8}}>
            <button className="btn-p t" onClick={() => setShowItemModal(true)}
              style={{display:'flex',alignItems:'center',gap:6,padding:'6px 14px',borderRadius:9,fontSize:12}}>
              <Plus style={{width:13,height:13}}/>Add Item
            </button>
            <button onClick={() => onDeleteLot(lot.lotId)}
              style={{display:'flex',alignItems:'center',padding:'6px 10px',borderRadius:9,background:'#fef2f2',border:'1.5px solid #fecaca',color:'#dc2626',cursor:'pointer',transition:'background .15s'}}
              onMouseEnter={e=>e.currentTarget.style.background='#fee2e2'}
              onMouseLeave={e=>e.currentTarget.style.background='#fef2f2'}>
              <Trash2 style={{width:13,height:13}}/>
            </button>
          </div>
        </div>

        {open && (
          <div>
            {(!lot.items || lot.items.length === 0) ? (
              <div style={{padding:'32px 0',textAlign:'center'}}>
                <Package style={{width:26,height:26,color:C[200],margin:'0 auto 8px'}}/>
                <p className="t" style={{fontSize:12,color:C[300],fontStyle:'italic'}}>No items yet — click Add Item</p>
              </div>
            ) : (
              <>
                {/* Column headers */}
                <div style={{display:'grid',gridTemplateColumns:'3fr 70px 80px 120px 130px 36px',gap:8,padding:'8px 16px',background:'#faf9f2',borderBottom:`1px solid ${C.borderL}`}}>
                  {['Designation','Qty','Unit','Unit Price (DA)','Total (DA)',''].map(h => (
                    <span key={h} style={{fontSize:10,fontWeight:800,color:C[300],textTransform:'uppercase',letterSpacing:'.06em'}}>{h}</span>
                  ))}
                </div>

                {lot.items.map((item, idx) => (
                  <div key={idx} className="t row"
                    style={{display:'grid',gridTemplateColumns:'3fr 70px 80px 120px 130px 36px',gap:8,padding:'9px 16px',borderBottom:`1px solid ${C.borderL}`,alignItems:'center',transition:'background .12s'}}>

                    {/* designation */}
                    <input
                      value={item.designation}
                      onChange={e => onUpdateItem(lot.lotId, idx, 'designation', e.target.value)}
                      className="field"
                      style={{padding:'6px 10px',fontSize:13,borderRadius:8}}
                    />

                    {/* quantity */}
                    <input
                      type="number" min="0" step="any"
                      value={item.quantity}
                      onChange={e => onUpdateItem(lot.lotId, idx, 'quantity', parseFloat(e.target.value) || 0)}
                      className="field"
                      style={{padding:'6px 8px',fontSize:13,borderRadius:8,textAlign:'right'}}
                    />

                    {/* unit — read-only, set at creation */}
                    <span style={{fontSize:13,color:C[400],fontWeight:600}}>{item.unit}</span>

                    {/* price */}
                    <input
                      type="number" min="0" step="any"
                      value={item.price}
                      onChange={e => onUpdateItem(lot.lotId, idx, 'price', parseFloat(e.target.value) || 0)}
                      className="field"
                      style={{padding:'6px 8px',fontSize:13,borderRadius:8,textAlign:'right'}}
                    />

                    {/* total = virtual: quantity * price */}
                    <span className="mono" style={{fontSize:13,fontWeight:800,color:C[600]}}>{fmtMoney(calcAmount(item))}</span>

                    {/* delete */}
                    <button onClick={() => onDeleteItem(lot.lotId, idx)}
                      style={{background:'none',border:'none',cursor:'pointer',padding:4,borderRadius:6,display:'flex',alignItems:'center',justifyContent:'center',color:'#dc2626',opacity:.5,transition:'opacity .15s'}}
                      onMouseEnter={e=>e.currentTarget.style.opacity=1}
                      onMouseLeave={e=>e.currentTarget.style.opacity=.5}>
                      <Trash2 style={{width:13,height:13}}/>
                    </button>
                  </div>
                ))}

                {/* Lot footer total */}
                <div style={{display:'flex',justifyContent:'flex-end',alignItems:'center',gap:10,padding:'10px 16px',background:C[50]}}>
                  <span style={{fontSize:11,fontWeight:700,color:C[300]}}>Lot Total</span>
                  <span className="mono" style={{fontSize:16,fontWeight:800,color:C[700]}}>{fmtMoney(lotTotal)}</span>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN — Technical Project Details
═══════════════════════════════════════════════════════════════════════════ */
export default function TechnicalProjectDetails() {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [project,      setProject]      = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [fetchErr,     setFetchErr]     = useState('');
  const [saving,       setSaving]       = useState(false);
  const [toast,        setToast]        = useState(null);
  const [showLotModal, setShowLotModal] = useState(false);

  const [criteria, setCriteria] = useState('');
  const [duration, setDuration] = useState('');

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  /* ── Fetch ── */
  const fetchProject = useCallback(async () => {
    setLoading(true); setFetchErr('');
    try {
      const res = await api.get(`/projects/${id}`);
      if (res.data.status === 'success') {
        const p = res.data.data.project;
        setProject(p);
        setCriteria(p.technicalDocs?.selectionCriteria ?? '');
        setDuration(p.technicalDocs?.duration ?? '');
      } else setFetchErr('Failed to load project.');
    } catch (e) { setFetchErr(e.response?.data?.message || 'Unable to connect.'); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetchProject(); }, [fetchProject]);

  /* ── Lot / item helpers (optimistic local state) ── */
  const patchLots = fn =>
    setProject(prev => ({
      ...prev,
      technicalDocs: { ...prev.technicalDocs, lots: fn(prev.technicalDocs?.lots ?? []) },
    }));

  const getLots = () => project?.technicalDocs?.lots ?? [];

  const handleAddLot = name => {
    const lots  = getLots();
    const newId = lots.length > 0 ? Math.max(...lots.map(l => l.lotId)) + 1 : 1;
    patchLots(ls => [...ls, { lotId: newId, lotName: name, items: [] }]);
    setShowLotModal(false);
    showToast('Lot added');
  };

  const handleDeleteLot = lotId => {
    if (!window.confirm('Delete this lot and all its items?')) return;
    patchLots(ls => ls.filter(l => l.lotId !== lotId));
    showToast('Lot deleted');
  };

  const handleAddItem = (lotId, item) => {
    patchLots(ls => ls.map(l => l.lotId === lotId ? { ...l, items: [...(l.items ?? []), item] } : l));
    showToast('Item added');
  };

  const handleDeleteItem = (lotId, idx) => {
    if (!window.confirm('Delete this item?')) return;
    patchLots(ls => ls.map(l => l.lotId === lotId ? { ...l, items: l.items.filter((_, i) => i !== idx) } : l));
    showToast('Item deleted');
  };

  const handleUpdateItem = (lotId, idx, field, value) => {
    const allowed = ['designation', 'quantity', 'price', 'descriptiveBill'];
    if (!allowed.includes(field)) return;
    patchLots(ls => ls.map(l => {
      if (l.lotId !== lotId) return l;
      const items = [...l.items];
      items[idx] = { ...items[idx], [field]: value };
      return { ...l, items };
    }));
  };

  /* ── Save all to server ── */
  const handleSave = async () => {
    // Validate required fields
    if (!criteria.trim()) { 
      showToast('Selection criteria is required', 'error'); 
      return; 
    }
    if (!duration.trim()) { 
      showToast('Execution duration is required', 'error'); 
      return; 
    }

    setSaving(true);
    try {
      // Prepare the data to save
      const technicalData = {
        lots: getLots(),
        selectionCriteria: criteria.trim(),
        duration: duration.trim(),
        isCompleted: true // Mark as completed when saving
      };

      console.log('Saving technical data:', technicalData); // Debug log

      const res = await api.put(`/projects/${id}/technical-docs`, technicalData);
      
      if (res.data.status === 'success') {
        const updatedProject = res.data.data?.project || res.data.project;
        if (updatedProject) {
          setProject(updatedProject);
          // Update local state with saved data
          setCriteria(updatedProject.technicalDocs?.selectionCriteria ?? '');
          setDuration(updatedProject.technicalDocs?.duration ?? '');
        }
        showToast('Technical documentation saved successfully!');
      } else {
        showToast(res.data.message || 'Save failed', 'error');
      }
    } catch (error) {
      console.error('Save error:', error);
      showToast(error.response?.data?.message || 'Failed to save. Please check your connection.', 'error');
    } finally {
      setSaving(false);
    }
  };

  /* ── Derived ── */
  const lots        = getLots();
  const totalLots   = lots.length;
  const totalItems  = lots.reduce((s, l) => s + (l.items?.length ?? 0), 0);
  const totalBudget = lots.reduce((s, l) => s + (l.items ?? []).reduce((ss, i) => ss + calcAmount(i), 0), 0);
  const technDone   = project?.technicalDocs?.isCompleted ?? false;

  /* ── States ── */
  if (loading) return (
    <>
      <Styles/>
      <div className="t" style={{minHeight:'100vh',background:C[50],display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:12}}>
        <div className="spin" style={{width:44,height:44,borderRadius:'50%',border:`4px solid ${C[100]}`,borderTopColor:C[600]}}/>
        <p style={{fontSize:13,fontWeight:700,color:C[300]}}>Loading project…</p>
      </div>
    </>
  );

  if (fetchErr || !project) return (
    <>
      <Styles/>
      <div className="t" style={{minHeight:'100vh',background:C[50],display:'flex',alignItems:'center',justifyContent:'center',padding:24}}>
        <div style={{maxWidth:360,background:'#fff',borderRadius:20,border:'1.5px solid #fecaca',padding:32,textAlign:'center'}}>
          <AlertCircle style={{width:32,height:32,color:'#dc2626',margin:'0 auto 12px'}}/>
          <p style={{fontSize:15,fontWeight:800,color:C[800],marginBottom:8}}>Failed to load</p>
          <p style={{fontSize:13,color:C[300],marginBottom:20}}>{fetchErr}</p>
          <button onClick={fetchProject} className="btn-p t" style={{padding:'10px 24px',borderRadius:12,fontSize:13}}>Retry</button>
        </div>
      </div>
    </>
  );

  return (
    <>
      <Styles/>
      <div className="t" style={{minHeight:'100vh',background:C[50]}}>

        {toast        && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)}/>}
        {showLotModal && <AddLotModal onClose={() => setShowLotModal(false)} onAdd={handleAddLot}/>}

        {/* ── Header ── */}
        <header style={{
          position:'sticky',top:0,zIndex:40,
          background:'rgba(32,32,0,.97)',backdropFilter:'blur(12px)',
          borderBottom:'1px solid rgba(128,128,64,.2)',
          boxShadow:'0 2px 16px rgba(0,0,0,.3)',
        }}>
          <div style={{maxWidth:1100,margin:'0 auto',padding:'0 24px',height:60,display:'flex',alignItems:'center',gap:14}}>
            <button onClick={() => navigate(-1)}
              style={{padding:8,background:'rgba(255,255,255,.08)',border:'none',borderRadius:10,cursor:'pointer',display:'flex',alignItems:'center',color:'rgba(255,255,255,.7)'}}>
              <ArrowLeft style={{width:18,height:18}}/>
            </button>
            <div style={{width:1,height:24,background:'rgba(255,255,255,.15)'}}/>
            <div style={{width:34,height:34,borderRadius:10,background:`linear-gradient(135deg,${C[600]},${C[500]})`,display:'flex',alignItems:'center',justifyContent:'center'}}>
              <FlaskConical style={{width:16,height:16,color:'#fff'}}/>
            </div>
            <div style={{flex:1,minWidth:0}}>
              <h1 style={{fontSize:14,fontWeight:800,color:'#f4f3ec',overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'}}>{project.projectName}</h1>
              <p style={{fontSize:10,fontWeight:700,color:C[300],letterSpacing:'.05em'}}>TECHNICAL OFFICE</p>
            </div>
            {technDone && (
              <span style={{display:'flex',alignItems:'center',gap:5,fontSize:10,fontWeight:800,padding:'4px 12px',borderRadius:999,background:'rgba(64,96,32,.25)',color:C[400]}}>
                <CheckCircle style={{width:11,height:11}}/>COMPLETED
              </span>
            )}
            <button onClick={handleSave} disabled={saving} className="btn-p t"
              style={{display:'flex',alignItems:'center',gap:7,padding:'9px 20px',borderRadius:12,fontSize:13}}>
              {saving
                ? <><Loader2 style={{width:14,height:14}} className="spin"/>Saving…</>
                : <><Save style={{width:14,height:14}}/>Save All</>}
            </button>
          </div>
        </header>

        {/* ── Body ── */}
        <div style={{maxWidth:1100,margin:'0 auto',padding:'28px 24px',display:'flex',flexDirection:'column',gap:24}}>

          {/* Stats */}
          <div className="fu" style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16}}>
            {[
              { icon:DollarSign, label:'Estimated Budget', val:fmtMoney(totalBudget), bg:'rgba(64,96,32,.1)',   ic:C[600] },
              { icon:Layers,     label:'Lots',             val:totalLots,              bg:'rgba(64,64,32,.1)',   ic:C[700] },
              { icon:Package,    label:'Items',            val:totalItems,             bg:'rgba(128,128,64,.1)', ic:C[300] },
            ].map(({ icon:Icon, label, val, bg, ic }) => (
              <div key={label} style={{background:'#fff',borderRadius:14,border:`1.5px solid ${C.border}`,padding:'16px 18px',boxShadow:'0 2px 6px rgba(32,32,0,.05)'}}>
                <div style={{width:34,height:34,borderRadius:9,background:bg,display:'flex',alignItems:'center',justifyContent:'center',marginBottom:10}}>
                  <Icon style={{width:16,height:16,color:ic}}/>
                </div>
                <p className="mono" style={{fontSize:20,fontWeight:800,color:C[800],lineHeight:1}}>{val}</p>
                <p style={{fontSize:11,fontWeight:600,color:C[300],marginTop:5}}>{label}</p>
              </div>
            ))}
          </div>

          {/* Two-column */}
          <div className="fu" style={{display:'grid',gridTemplateColumns:'2fr 1fr',gap:24,alignItems:'start'}}>

            {/* LEFT — Lots & Items */}
            <div style={{display:'flex',flexDirection:'column',gap:16}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                <div>
                  <h2 style={{fontSize:15,fontWeight:800,color:C[800]}}>Lots &amp; Items</h2>
                  <p style={{fontSize:11,color:C[300],marginTop:3}}>{totalLots} lot{totalLots!==1?'s':''} · {totalItems} item{totalItems!==1?'s':''}</p>
                </div>
                <button onClick={() => setShowLotModal(true)} className="btn-p t"
                  style={{display:'flex',alignItems:'center',gap:7,padding:'9px 18px',borderRadius:11,fontSize:13}}>
                  <Plus style={{width:14,height:14}}/>Add Lot
                </button>
              </div>

              {totalLots === 0 ? (
                <div style={{background:'#fff',borderRadius:16,border:`1.5px dashed ${C.border}`,padding:'52px 24px',textAlign:'center'}}>
                  <Layers style={{width:32,height:32,color:C[200],margin:'0 auto 12px'}}/>
                  <p style={{fontSize:13,fontWeight:700,color:C[300],marginBottom:6}}>No lots yet</p>
                  <p style={{fontSize:12,color:C[200],marginBottom:20}}>Create your first lot to start adding items</p>
                  <button onClick={() => setShowLotModal(true)} className="btn-p t"
                    style={{display:'inline-flex',alignItems:'center',gap:7,padding:'10px 22px',borderRadius:11,fontSize:13}}>
                    <Plus style={{width:14,height:14}}/>Create First Lot
                  </button>
                </div>
              ) : (
                lots.map(lot => (
                  <LotBlock
                    key={lot.lotId}
                    lot={lot}
                    onAddItem={handleAddItem}
                    onDeleteLot={handleDeleteLot}
                    onDeleteItem={handleDeleteItem}
                    onUpdateItem={handleUpdateItem}
                  />
                ))
              )}
            </div>

            {/* RIGHT — Criteria & Duration */}
            <div style={{background:'#fff',borderRadius:16,border:`1.5px solid ${C.border}`,overflow:'hidden',boxShadow:'0 2px 8px rgba(32,32,0,.06)',position:'sticky',top:76}}>
              <div style={{padding:'16px 20px',background:`linear-gradient(135deg,${C[700]},${C[600]})`}}>
                <div style={{display:'flex',alignItems:'center',gap:10}}>
                  <div style={{width:34,height:34,background:'rgba(255,255,255,.18)',borderRadius:10,display:'flex',alignItems:'center',justifyContent:'center'}}>
                    <Edit3 style={{width:15,height:15,color:'#fff'}}/>
                  </div>
                  <div>
                    <p style={{fontSize:13,fontWeight:800,color:'#fff'}}>Technical Documentation</p>
                    <p style={{fontSize:11,color:'rgba(255,255,255,.65)'}}>Evaluation criteria &amp; duration</p>
                  </div>
                </div>
              </div>

              <div style={{padding:20,display:'flex',flexDirection:'column',gap:18}}>
                <div>
                  <Label text="Selection / Evaluation Criteria" required/>
                  <textarea
                    value={criteria}
                    onChange={e => setCriteria(e.target.value)}
                    rows={8}
                    className="field"
                    placeholder={
                      'Criteria to evaluate supplier offers:\n\n' +
                      '• Technical capacity\n' +
                      '• Experience on similar projects\n' +
                      '• Proposed methodology\n' +
                      '• Compliance with specifications\n' +
                      '• References…'
                    }
                  />
                </div>

                <div>
                  <Label text="Execution Duration" required/>
                  <textarea
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                    rows={3}
                    className="field"
                    placeholder="e.g., 90 calendar days from contract notification"
                  />
                </div>

                <div style={{borderTop:`1px solid ${C.borderL}`,paddingTop:16}}>
                  <button onClick={handleSave} disabled={saving} className="btn-p t"
                    style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'center',gap:8,padding:'11px 0',borderRadius:11,fontSize:13}}>
                    {saving
                      ? <><Loader2 style={{width:14,height:14}} className="spin"/>Saving…</>
                      : <><Save style={{width:14,height:14}}/>Save Technical Docs</>}
                  </button>
                  <p style={{fontSize:10,color:C[200],textAlign:'center',marginTop:8}}>
                    Fields marked <span style={{color:'#dc2626'}}>*</span> are required
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}