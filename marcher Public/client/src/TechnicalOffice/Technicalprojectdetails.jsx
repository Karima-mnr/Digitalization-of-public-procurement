// src/technical/pages/TechnicalProjectDetails.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import {
  ArrowLeft, Plus, Trash2, Save, Package, Layers,
  CheckCircle, AlertCircle, Loader2, ChevronDown, ChevronUp,
  X, FlaskConical, DollarSign, Edit3, ShieldCheck, Clock,
  FileText, Info, Eye, EyeOff,
} from 'lucide-react';

/* ─── Tokens ─────────────────────────────────────────────────────────────── */
const C = {
  800:'#202000', 700:'#404020', 600:'#406020', 500:'#608040',
  400:'#80a060', 300:'#808060', 200:'#b4b478', 100:'#e8e8d0',
  50:'#f4f3ec', border:'#d4d0a0', borderL:'#e8e8d0',
};

/* ─── Styles ─────────────────────────────────────────────────────────────── */
const Styles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
    .t    { font-family:'Plus Jakarta Sans',sans-serif; }
    .mono { font-family:'JetBrains Mono',monospace; }

    @keyframes fadeUp  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
    @keyframes toastIn { from{transform:translateX(115%);opacity:0} to{transform:translateX(0);opacity:1} }
    @keyframes spin    { to{transform:rotate(360deg)} }
    @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
    @keyframes scaleIn { from{opacity:0;transform:scale(.95)} to{opacity:1;transform:scale(1)} }

    .fu   { animation:fadeUp  .42s cubic-bezier(.22,1,.36,1) both; }
    .ti   { animation:toastIn .38s cubic-bezier(.34,1.56,.64,1) both; }
    .spin { animation:spin .8s linear infinite; }
    .fi   { animation:fadeIn .25s ease both; }
    .si   { animation:scaleIn .28s cubic-bezier(.22,1,.36,1) both; }

    .btn-primary {
      background:linear-gradient(135deg,#304818,${C[600]});
      color:#fff; font-weight:800; border:none; cursor:pointer;
      transition:all .15s; box-shadow:0 2px 8px rgba(64,96,32,.3);
      font-family:'Plus Jakarta Sans',sans-serif;
    }
    .btn-primary:hover:not(:disabled) {
      filter:brightness(1.08); transform:translateY(-1px);
      box-shadow:0 6px 20px rgba(64,96,32,.4);
    }
    .btn-primary:active:not(:disabled) { transform:translateY(0); }
    .btn-primary:disabled { opacity:.42; cursor:not-allowed; }

    .btn-ghost {
      background:transparent; border:1.5px solid ${C.border};
      color:${C[700]}; font-weight:700; cursor:pointer;
      transition:all .15s; font-family:'Plus Jakarta Sans',sans-serif;
    }
    .btn-ghost:hover { background:${C[50]}; border-color:${C[300]}; }

    .field {
      background:#faf9f2; border:1.5px solid ${C.border};
      border-radius:10px; padding:10px 13px; font-size:13px;
      font-family:'Plus Jakarta Sans',sans-serif; width:100%;
      outline:none; transition:all .15s; color:${C[800]};
    }
    .field:hover { border-color:${C[300]}; background:#fff; }
    .field:focus { border-color:${C[600]}; box-shadow:0 0 0 3px rgba(64,96,32,.1); background:#fff; }
    textarea.field { resize:vertical; }
    input[type=number]::-webkit-inner-spin-button { opacity:.6; }

    .item-row { transition:background .14s; }
    .item-row:hover { background:#f0f5e8; }
    .item-row:hover .del-btn { opacity:1 !important; }

    .lot-card {
      border-radius:16px; border:1.5px solid ${C.borderL};
      overflow:hidden; background:#fff;
      box-shadow:0 2px 10px rgba(32,32,0,.05);
      transition:box-shadow .2s, border-color .2s;
    }
    .lot-card:hover { box-shadow:0 6px 24px rgba(32,32,0,.08); border-color:${C.border}; }

    .panel {
      border-radius:16px; border:1.5px solid ${C.border};
      overflow:hidden; background:#fff;
      box-shadow:0 2px 10px rgba(32,32,0,.06);
    }

    ::-webkit-scrollbar { width:5px; }
    ::-webkit-scrollbar-track { background:${C[100]}; border-radius:10px; }
    ::-webkit-scrollbar-thumb { background:${C[300]}; border-radius:10px; }

    @media (max-width:900px) {
      .main-grid { grid-template-columns:1fr !important; }
      .stats-row  { grid-template-columns:1fr 1fr !important; }
    }
  `}</style>
);

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const calcAmount = i => (i.quantity??0)*(i.price??0);
const fmtMoney   = n => new Intl.NumberFormat('fr-DZ').format(n??0)+' DA';
const fmtDate    = d => d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '—';

/* ─── Toast ──────────────────────────────────────────────────────────────── */
const Toast = ({ msg, type, onClose }) => (
  <div className="ti t" style={{
    position:'fixed',top:20,right:20,zIndex:400,
    display:'flex',alignItems:'center',gap:10,
    padding:'13px 18px',borderRadius:14,maxWidth:360,
    background: type==='error' ? '#991b1b' : `linear-gradient(135deg,${C[700]},${C[600]})`,
    color:'#fff',boxShadow:'0 10px 32px rgba(0,0,0,.25)',
    fontSize:13,fontWeight:700,
  }}>
    {type==='error'
      ? <AlertCircle style={{width:16,height:16,flexShrink:0}}/>
      : <CheckCircle style={{width:16,height:16,flexShrink:0}}/>}
    <span style={{flex:1}}>{msg}</span>
    <button onClick={onClose}
      style={{background:'rgba(255,255,255,.2)',border:'none',borderRadius:6,
        padding:'3px 6px',cursor:'pointer',color:'#fff',display:'flex',alignItems:'center'}}>
      <X style={{width:12,height:12}}/>
    </button>
  </div>
);

/* ─── Confirm Dialog ─────────────────────────────────────────────────────── */
const ConfirmDialog = ({ msg, msgAR, onConfirm, onCancel }) => (
  <div className="fi" style={{position:'fixed',inset:0,zIndex:300,
    background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}>
    <div className="si t" style={{background:'#fff',borderRadius:18,padding:28,
      maxWidth:360,width:'100%',boxShadow:'0 20px 60px rgba(0,0,0,.2)',textAlign:'center'}}>
      <div style={{width:52,height:52,borderRadius:14,background:'#fef2f2',
        display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px'}}>
        <AlertCircle style={{width:26,height:26,color:'#dc2626'}}/>
      </div>
      <p style={{fontSize:14,fontWeight:800,color:C[800],marginBottom:4}}>{msg}</p>
      <p style={{fontSize:11,fontWeight:600,color:C[300],marginBottom:22,direction:'rtl'}}>{msgAR}</p>
      <div style={{display:'flex',gap:10}}>
        <button onClick={onCancel} className="btn-ghost t"
          style={{flex:1,padding:'10px',borderRadius:11,fontSize:13}}>
          Cancel / إلغاء
        </button>
        <button onClick={onConfirm}
          style={{flex:1,padding:'10px',borderRadius:11,fontSize:13,fontWeight:800,
            background:'#dc2626',color:'#fff',border:'none',cursor:'pointer',
            fontFamily:'Plus Jakarta Sans,sans-serif'}}>
          Delete / حذف
        </button>
      </div>
    </div>
  </div>
);

/* ─── Modal Shell ────────────────────────────────────────────────────────── */
const Modal = ({ title, titleAR, icon:Icon, onClose, children }) => (
  <div className="fi" style={{position:'fixed',inset:0,zIndex:300,
    background:'rgba(0,0,0,.45)',display:'flex',alignItems:'center',
    justifyContent:'center',padding:16}}>
    <div className="si t" style={{width:'100%',maxWidth:500,background:'#fff',
      borderRadius:20,overflow:'hidden',boxShadow:'0 24px 64px rgba(0,0,0,.2)'}}>
      <div style={{padding:'16px 20px',
        background:`linear-gradient(135deg,${C[700]},${C[600]})`,
        display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:30,height:30,background:'rgba(255,255,255,.18)',borderRadius:9,
            display:'flex',alignItems:'center',justifyContent:'center'}}>
            <Icon style={{width:15,height:15,color:'#fff'}}/>
          </div>
          <div>
            <p style={{fontWeight:800,color:'#fff',fontSize:14,lineHeight:1.2}}>{title}</p>
            <p style={{fontSize:10,color:'rgba(255,255,255,.6)',direction:'rtl',textAlign:'right'}}>{titleAR}</p>
          </div>
        </div>
        <button onClick={onClose}
          style={{background:'rgba(255,255,255,.18)',border:'none',borderRadius:8,
            padding:6,cursor:'pointer',color:'#fff',display:'flex',alignItems:'center'}}>
          <X style={{width:13,height:13}}/>
        </button>
      </div>
      <div style={{padding:22}}>{children}</div>
    </div>
  </div>
);

/* ─── Mini components ────────────────────────────────────────────────────── */
const Label = ({ en, ar, required }) => (
  <label style={{display:'block',fontSize:10,fontWeight:800,color:C[300],
    textTransform:'uppercase',letterSpacing:'.08em',marginBottom:6}}>
    {en}
    {ar && <span style={{fontSize:9,fontWeight:600,color:C[200],marginLeft:6,direction:'rtl',
      textTransform:'none',letterSpacing:0}}>/ {ar}</span>}
    {required && <span style={{color:'#dc2626',marginLeft:3}}>*</span>}
  </label>
);

const Err = ({ msg }) => (
  <div style={{background:'#fef2f2',border:'1.5px solid #fecaca',borderRadius:10,
    padding:'10px 14px',fontSize:12,color:'#dc2626',display:'flex',gap:8,alignItems:'center'}}>
    <AlertCircle style={{width:14,height:14,flexShrink:0}}/>{msg}
  </div>
);

/* ─── Add Lot Modal ──────────────────────────────────────────────────────── */
const AddLotModal = ({ onClose, onAdd }) => {
  const [name, setName] = useState('');
  const [err,  setErr]  = useState('');

  const submit = e => {
    e.preventDefault();
    if (!name.trim()) { setErr('Lot name is required / اسم القسم مطلوب'); return; }
    onAdd(name.trim());
  };

  return (
    <Modal title="Add Lot" titleAR="إضافة قسم" icon={Layers} onClose={onClose}>
      <form onSubmit={submit} style={{display:'flex',flexDirection:'column',gap:16}}>
        {err && <Err msg={err}/>}
        <div>
          <Label en="Lot Name" ar="اسم القسم" required/>
          <input value={name} onChange={e=>{setName(e.target.value);setErr('');}}
            className="field t" placeholder="e.g., Civil Works / الأعمال المدنية" autoFocus/>
        </div>
        <div style={{display:'flex',gap:10,justifyContent:'flex-end',marginTop:4}}>
          <button type="button" onClick={onClose}
            className="btn-ghost t" style={{padding:'9px 20px',borderRadius:11,fontSize:13}}>
            Cancel / إلغاء
          </button>
          <button type="submit"
            className="btn-primary t" style={{padding:'9px 22px',borderRadius:11,fontSize:13}}>
            <span style={{display:'flex',alignItems:'center',gap:6}}>
              <Plus style={{width:13,height:13}}/>Create / إنشاء
            </span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Add Item Modal ─────────────────────────────────────────────────────── */
const AddItemModal = ({ onClose, onAdd }) => {
  const [f, setF] = useState({designation:'',unit:'',quantity:'',price:'',descriptiveBill:''});
  const [err, setErr] = useState('');
  const ch = e => { setF(p=>({...p,[e.target.name]:e.target.value})); setErr(''); };
  const preview = f.quantity!==''&&f.price!==''&&+f.quantity>0&&+f.price>0;

  const submit = e => {
    e.preventDefault();
    if (!f.designation.trim()) { setErr('Designation is required'); return; }
    if (!f.unit.trim())        { setErr('Unit is required');        return; }
    if (f.quantity===''||+f.quantity<0) { setErr('Valid quantity required'); return; }
    if (f.price   ===''||+f.price   <0) { setErr('Valid unit price required'); return; }
    onAdd({
      designation:f.designation.trim(), unit:f.unit.trim(),
      quantity:+f.quantity, price:+f.price,
      descriptiveBill:f.descriptiveBill.trim()
    });
  };

  return (
    <Modal title="Add Item" titleAR="إضافة عنصر" icon={Package} onClose={onClose}>
      <form onSubmit={submit} style={{display:'flex',flexDirection:'column',gap:15}}>
        {err && <Err msg={err}/>}

        <div>
          <Label en="Designation" ar="التسمية" required/>
          <input name="designation" value={f.designation} onChange={ch}
            className="field t" placeholder="e.g., Reinforced concrete column / عمود خرساني مسلح"/>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          <div>
            <Label en="Unit" ar="الوحدة" required/>
            <input name="unit" value={f.unit} onChange={ch}
              className="field t" placeholder="m², kg, unit…"/>
          </div>
          <div>
            <Label en="Quantity" ar="الكمية" required/>
            <input name="quantity" value={f.quantity} onChange={ch}
              type="number" min="0" step="any" className="field t" placeholder="0"/>
          </div>
        </div>

        <div>
          <Label en="Unit Price (DA)" ar="السعر الوحدوي" required/>
          <input name="price" value={f.price} onChange={ch}
            type="number" min="0" step="any" className="field t" placeholder="0"/>
          {preview && (
            <div style={{display:'flex',alignItems:'center',gap:6,marginTop:7,
              padding:'6px 10px',background:'rgba(64,96,32,.07)',borderRadius:8}}>
              <Info style={{width:12,height:12,color:C[600]}}/>
              <span style={{fontSize:11,fontWeight:800,color:C[600],fontFamily:'JetBrains Mono,monospace'}}>
                Total: {fmtMoney(+f.quantity * +f.price)}
              </span>
            </div>
          )}
        </div>

        <div>
          <Label en="Descriptive Bill / Standards" ar="الوصف التقني"/>
          <textarea name="descriptiveBill" value={f.descriptiveBill} onChange={ch}
            rows={3} className="field t"
            placeholder="Technical norms, specifications, standards… / المواصفات التقنية"/>
        </div>

        <div style={{display:'flex',gap:10,justifyContent:'flex-end',marginTop:4}}>
          <button type="button" onClick={onClose}
            className="btn-ghost t" style={{padding:'9px 20px',borderRadius:11,fontSize:13}}>
            Cancel / إلغاء
          </button>
          <button type="submit"
            className="btn-primary t" style={{padding:'9px 22px',borderRadius:11,fontSize:13}}>
            <span style={{display:'flex',alignItems:'center',gap:6}}>
              <Plus style={{width:13,height:13}}/>Add Item / إضافة
            </span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

/* ─── Lot Block ──────────────────────────────────────────────────────────── */
const LotBlock = ({ lot, onAddItem, onDeleteLot, onDeleteItem, onUpdateItem }) => {
  const [open,    setOpen]    = useState(true);
  const [modal,   setModal]   = useState(false);
  const [confirm, setConfirm] = useState(null); // {type:'lot'} or {type:'item',idx}
  const lotTotal = (lot.items??[]).reduce((s,i) => s+calcAmount(i), 0);
  const count    = lot.items?.length??0;

  const doDelete = () => {
    if (confirm?.type==='lot')  { onDeleteLot(lot.lotId); }
    if (confirm?.type==='item') { onDeleteItem(lot.lotId, confirm.idx); }
    setConfirm(null);
  };

  return (
    <>
      {modal && (
        <AddItemModal onClose={()=>setModal(false)}
          onAdd={item=>{ onAddItem(lot.lotId,item); setModal(false); }}/>
      )}
      {confirm && (
        <ConfirmDialog
          msg={confirm.type==='lot'?'Delete this lot and all its items?':'Delete this item?'}
          msgAR={confirm.type==='lot'?'حذف هذا القسم وجميع عناصره؟':'حذف هذا العنصر؟'}
          onConfirm={doDelete} onCancel={()=>setConfirm(null)}/>
      )}

      <div className="lot-card">
        {/* Lot header */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',
          padding:'13px 16px',background:C[50],borderBottom:`1px solid ${C.borderL}`}}>

          <button type="button" onClick={()=>setOpen(o=>!o)}
            style={{display:'flex',alignItems:'center',gap:10,background:'none',
              border:'none',cursor:'pointer',flex:1,textAlign:'left'}}>
            <div style={{width:30,height:30,borderRadius:9,flexShrink:0,
              background:`linear-gradient(135deg,${C[700]},${C[600]})`,
              display:'flex',alignItems:'center',justifyContent:'center',
              boxShadow:`0 3px 8px rgba(64,96,32,.3)`}}>
              <span style={{fontSize:11,fontWeight:800,color:'#fff'}}>{lot.lotId}</span>
            </div>
            <div style={{minWidth:0}}>
              <p className="t" style={{fontSize:13,fontWeight:800,color:C[700],
                overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'}}>
                {lot.lotName}
              </p>
              <div style={{display:'flex',alignItems:'center',gap:8,marginTop:2}}>
                <span style={{fontSize:10,fontWeight:600,color:C[300]}}>
                  {count} item{count!==1?'s':''} / عنصر
                </span>
                {lotTotal>0 && (
                  <>
                    <span style={{fontSize:10,color:C[200]}}>·</span>
                    <span className="mono" style={{fontSize:10,fontWeight:800,color:C[600]}}>
                      {fmtMoney(lotTotal)}
                    </span>
                  </>
                )}
              </div>
            </div>
            <div style={{marginLeft:6}}>
              {open
                ? <ChevronUp   style={{width:14,height:14,color:C[300]}}/>
                : <ChevronDown style={{width:14,height:14,color:C[300]}}/>}
            </div>
          </button>

          <div style={{display:'flex',gap:8,marginLeft:12}}>
            <button className="btn-primary t" onClick={()=>setModal(true)}
              style={{display:'flex',alignItems:'center',gap:6,
                padding:'6px 14px',borderRadius:9,fontSize:12}}>
              <Plus style={{width:12,height:12}}/>Add / إضافة
            </button>
            <button onClick={()=>setConfirm({type:'lot'})}
              style={{display:'flex',alignItems:'center',padding:'6px 10px',borderRadius:9,
                background:'#fef2f2',border:'1.5px solid #fecaca',color:'#dc2626',
                cursor:'pointer',transition:'background .15s'}}
              onMouseEnter={e=>e.currentTarget.style.background='#fee2e2'}
              onMouseLeave={e=>e.currentTarget.style.background='#fef2f2'}>
              <Trash2 style={{width:13,height:13}}/>
            </button>
          </div>
        </div>

        {open && (
          <div>
            {(!lot.items||lot.items.length===0) ? (
              <div style={{padding:'36px 0',textAlign:'center'}}>
                <div style={{width:48,height:48,borderRadius:14,background:C[100],
                  display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 12px'}}>
                  <Package style={{width:22,height:22,color:C[300]}}/>
                </div>
                <p className="t" style={{fontSize:12,fontWeight:700,color:C[300],marginBottom:4}}>
                  No items yet / لا توجد عناصر بعد
                </p>
                <p className="t" style={{fontSize:11,color:C[200],marginBottom:16}}>
                  Add items to build the bill of quantities
                </p>
                <button className="btn-primary t" onClick={()=>setModal(true)}
                  style={{display:'inline-flex',alignItems:'center',gap:6,
                    padding:'8px 18px',borderRadius:10,fontSize:12}}>
                  <Plus style={{width:12,height:12}}/>Add First Item / أضف أول عنصر
                </button>
              </div>
            ) : (
              <>
                {/* Table header */}
                <div style={{display:'grid',gridTemplateColumns:'minmax(0,3fr) 72px 80px 130px 140px 36px',
                  gap:8,padding:'8px 16px',background:'#faf9f2',
                  borderBottom:`1px solid ${C.borderL}`}}>
                  {[
                    {en:'Designation',ar:'التسمية'},
                    {en:'Qty',        ar:'الكمية'},
                    {en:'Unit',       ar:'الوحدة'},
                    {en:'Unit Price', ar:'السعر'},
                    {en:'Total (DA)', ar:'المجموع'},
                    {en:'',ar:''},
                  ].map((h,i) => (
                    <div key={i} style={{display:'flex',flexDirection:'column',gap:1}}>
                      <span style={{fontSize:9,fontWeight:800,color:C[300],
                        textTransform:'uppercase',letterSpacing:'.06em'}}>{h.en}</span>
                      {h.ar && <span style={{fontSize:8,color:C[200],direction:'rtl'}}>{h.ar}</span>}
                    </div>
                  ))}
                </div>

                {lot.items.map((item,idx) => (
                  <div key={idx} className="t item-row"
                    style={{display:'grid',
                      gridTemplateColumns:'minmax(0,3fr) 72px 80px 130px 140px 36px',
                      gap:8,padding:'9px 16px',
                      borderBottom:`1px solid ${C.borderL}`,alignItems:'center',
                      transition:'background .12s'}}>

                    <input value={item.designation||''} placeholder="Item name"
                      onChange={e=>onUpdateItem(lot.lotId,idx,'designation',e.target.value)}
                      className="field t"
                      style={{padding:'6px 10px',fontSize:13,borderRadius:8}}/>

                    <input type="number" min="0" step="any" value={item.quantity}
                      onChange={e=>onUpdateItem(lot.lotId,idx,'quantity',parseFloat(e.target.value)||0)}
                      className="field t"
                      style={{padding:'6px 8px',fontSize:13,borderRadius:8,textAlign:'right'}}/>

                    <span style={{fontSize:12,color:C[400],fontWeight:700,
                      padding:'0 4px',overflow:'hidden',whiteSpace:'nowrap',
                      textOverflow:'ellipsis'}}>{item.unit||'—'}</span>

                    <input type="number" min="0" step="any" value={item.price}
                      onChange={e=>onUpdateItem(lot.lotId,idx,'price',parseFloat(e.target.value)||0)}
                      className="field t"
                      style={{padding:'6px 8px',fontSize:13,borderRadius:8,textAlign:'right'}}/>

                    <span className="mono"
                      style={{fontSize:13,fontWeight:800,color:C[600]}}>
                      {fmtMoney(calcAmount(item))}
                    </span>

                    <button className="del-btn"
                      onClick={()=>setConfirm({type:'item',idx})}
                      style={{background:'none',border:'none',cursor:'pointer',
                        padding:'5px',borderRadius:7,display:'flex',
                        alignItems:'center',justifyContent:'center',
                        color:'#dc2626',opacity:.35,transition:'opacity .15s',
                        flexShrink:0}}
                      onMouseEnter={e=>e.currentTarget.style.opacity=1}
                      onMouseLeave={e=>e.currentTarget.style.opacity=.35}>
                      <Trash2 style={{width:13,height:13}}/>
                    </button>
                  </div>
                ))}

                {/* Lot total */}
                <div style={{display:'flex',alignItems:'center',justifyContent:'flex-end',
                  gap:12,padding:'10px 16px',background:C[50]}}>
                  <span style={{fontSize:10,fontWeight:700,color:C[300]}}>
                    Lot Total / إجمالي القسم
                  </span>
                  <span className="mono t" style={{fontSize:16,fontWeight:800,color:C[700]}}>
                    {fmtMoney(lotTotal)}
                  </span>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
};

/* ─── Admin Info Panel (read-only) ──────────────────────────────────────── */
const AdminInfoPanel = ({ adminInfo }) => {
  const [open, setOpen] = useState(false);
  const done = adminInfo?.isCompleted ?? false;

  if (!done) return (
    <div className="panel t" style={{borderColor:'#e8b090'}}>
      <div style={{padding:'14px 18px',background:'linear-gradient(135deg,#604010,#805020)',
        display:'flex',alignItems:'center',gap:10}}>
        <ShieldCheck style={{width:16,height:16,color:'rgba(255,255,255,.7)'}}/>
        <div>
          <p style={{fontSize:13,fontWeight:800,color:'rgba(255,255,255,.9)'}}>Admin Info</p>
          <p style={{fontSize:10,color:'rgba(255,255,255,.5)',direction:'rtl'}}>المعلومات الإدارية</p>
        </div>
        <span style={{marginLeft:'auto',fontSize:10,fontWeight:800,color:'rgba(255,255,255,.5)',
          background:'rgba(255,255,255,.12)',padding:'3px 10px',borderRadius:999}}>
          <Clock style={{width:10,height:10,display:'inline',marginRight:4}}/>Pending / معلق
        </span>
      </div>
      <div style={{padding:'20px',textAlign:'center',color:C[300]}}>
        <ShieldCheck style={{width:28,height:28,color:C[200],margin:'0 auto 8px'}}/>
        <p style={{fontSize:12,fontWeight:700,marginBottom:3}}>Awaiting Admin Completion</p>
        <p style={{fontSize:10,direction:'rtl'}}>في انتظار الإكمال من قِبل الإدارة</p>
      </div>
    </div>
  );

  const fields = [
    {lEN:'Legal Clauses',       lAR:'البنود القانونية',       val:adminInfo?.legalClauses},
    {lEN:'Procurement Method',  lAR:'طريقة الإسناد',           val:adminInfo?.procurementMethod},
    {lEN:'Payment Method',      lAR:'طريقة الدفع',             val:adminInfo?.paymentMethod},
    {lEN:'Performance Guarantee',lAR:'ضمان الأداء',            val:adminInfo?.performanceGuarantee},
    {lEN:'Delay Penalties',     lAR:'غرامات التأخير',          val:adminInfo?.delayPenalties},
  ];

  return (
    <div className="panel t">
      <button type="button" onClick={()=>setOpen(o=>!o)}
        style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',
          padding:'14px 18px',border:'none',cursor:'pointer',
          background:`linear-gradient(135deg,${C[700]},#505030)`,
          fontFamily:'Plus Jakarta Sans,sans-serif'}}>
        <div style={{display:'flex',alignItems:'center',gap:10}}>
          <div style={{width:30,height:30,background:'rgba(255,255,255,.18)',borderRadius:9,
            display:'flex',alignItems:'center',justifyContent:'center'}}>
            <ShieldCheck style={{width:14,height:14,color:'#fff'}}/>
          </div>
          <div style={{textAlign:'left'}}>
            <p style={{fontSize:13,fontWeight:800,color:'#fff',lineHeight:1.2}}>Admin Info (Read-only)</p>
            <p style={{fontSize:9,color:'rgba(255,255,255,.5)',direction:'rtl',textAlign:'right'}}>
              معلومات إدارية — للاطلاع فقط
            </p>
          </div>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:8}}>
          <span style={{fontSize:10,fontWeight:800,color:'rgba(255,255,255,.9)',
            background:'rgba(64,96,32,.4)',padding:'3px 10px',borderRadius:999,
            display:'flex',alignItems:'center',gap:4}}>
            <CheckCircle style={{width:10,height:10}}/>Saved / محفوظ
          </span>
          {open ? <EyeOff style={{width:14,height:14,color:'rgba(255,255,255,.5)'}}/>
                : <Eye   style={{width:14,height:14,color:'rgba(255,255,255,.5)'}}/>}
        </div>
      </button>
      {open && (
        <div style={{padding:16,display:'flex',flexDirection:'column',gap:10}}>
          {fields.map(({lEN,lAR,val}) => (
            <div key={lEN} style={{padding:'10px 12px',background:C[50],
              borderRadius:10,border:`1px solid ${C.borderL}`}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                <span style={{fontSize:9,fontWeight:800,color:C[300],
                  textTransform:'uppercase',letterSpacing:'.07em'}}>{lEN}</span>
                <span style={{fontSize:9,color:C[200],direction:'rtl'}}>{lAR}</span>
              </div>
              <p style={{fontSize:12,color:C[700],lineHeight:1.5,whiteSpace:'pre-wrap'}}>
                {val?.trim() || <span style={{color:C[200],fontStyle:'italic'}}>Not provided</span>}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ─── Tech Docs Form Panel ───────────────────────────────────────────────── */
const TechDocsPanel = ({ criteria, duration, technDone, onCriteriaChange, onDurationChange, onSave, saving }) => {
  const filled = [criteria,duration].filter(v=>v.trim()).length;
  return (
    <div className="panel t" style={{position:'sticky',top:76}}>
      {/* Header */}
      <div style={{padding:'16px 20px',
        background:`linear-gradient(135deg,${C[700]},${C[600]})`}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:12}}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{width:34,height:34,background:'rgba(255,255,255,.18)',borderRadius:10,
              display:'flex',alignItems:'center',justifyContent:'center'}}>
              <Edit3 style={{width:15,height:15,color:'#fff'}}/>
            </div>
            <div>
              <p style={{fontSize:13,fontWeight:800,color:'#fff',lineHeight:1.2}}>
                Technical Documentation
              </p>
              <p style={{fontSize:10,color:'rgba(255,255,255,.6)',direction:'rtl',textAlign:'right'}}>
                الوثائق التقنية
              </p>
            </div>
          </div>
          {technDone && (
            <span style={{fontSize:10,fontWeight:800,color:'rgba(255,255,255,.9)',
              background:'rgba(255,255,255,.15)',padding:'4px 10px',borderRadius:999,
              display:'flex',alignItems:'center',gap:4}}>
              <CheckCircle style={{width:10,height:10}}/>Completed / مكتمل
            </span>
          )}
        </div>
        {/* Fill indicator */}
        <div style={{display:'flex',gap:4}}>
          {['Selection Criteria','Duration'].map((f,i) => (
            <div key={f} style={{flex:1,height:3,borderRadius:999,
              transition:'background .3s',
              background:[criteria,duration][i].trim()
                ? 'rgba(255,255,255,.7)':'rgba(255,255,255,.2)'}}/>
          ))}
        </div>
        <p style={{fontSize:10,color:'rgba(255,255,255,.5)',marginTop:5}}>
          {filled}/2 fields filled / {filled}/2 حقول مملوءة
        </p>
      </div>

      {/* Form */}
      <div style={{padding:20,display:'flex',flexDirection:'column',gap:18}}>
        <div>
          <Label en="Selection / Evaluation Criteria" ar="معايير التقييم والاختيار" required/>
          <textarea value={criteria} onChange={e=>onCriteriaChange(e.target.value)}
            rows={8} className="field t"
            placeholder={
              'Criteria to evaluate supplier offers:\n\n' +
              '• Technical capacity / الطاقة التقنية\n' +
              '• Experience on similar projects / خبرة مشابهة\n' +
              '• Proposed methodology / المنهجية المقترحة\n' +
              '• Compliance with specifications / الامتثال للمواصفات'
            }
          />
        </div>

        <div>
          <Label en="Execution Duration" ar="مدة الإنجاز" required/>
          <textarea value={duration} onChange={e=>onDurationChange(e.target.value)}
            rows={3} className="field t"
            placeholder="e.g., 90 calendar days from contract notification / 90 يوما من تاريخ الإشعار"/>
        </div>

        <div style={{borderTop:`1px solid ${C.borderL}`,paddingTop:16}}>
          <button onClick={onSave} disabled={saving}
            className="btn-primary t"
            style={{width:'100%',display:'flex',alignItems:'center',
              justifyContent:'center',gap:8,padding:'12px',borderRadius:11,fontSize:13}}>
            {saving
              ? <><Loader2 style={{width:14,height:14}} className="spin"/>Saving… / جارٍ الحفظ</>
              : <><Save style={{width:14,height:14}}/>Save Technical Docs / حفظ الوثائق</>}
          </button>
          <p style={{fontSize:10,color:C[200],textAlign:'center',marginTop:8}}>
            Fields marked <span style={{color:'#dc2626'}}>*</span> are required
            &nbsp;·&nbsp;
            <span style={{direction:'rtl',display:'inline-block'}}>الحقول المعلّمة مطلوبة</span>
          </p>
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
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
  const [criteria,     setCriteria]     = useState('');
  const [duration,     setDuration]     = useState('');

  const showToast = (msg, type='success') => {
    setToast({msg,type}); setTimeout(()=>setToast(null),3500);
  };

  const fetchProject = useCallback(async () => {
    setLoading(true); setFetchErr('');
    try {
      const res = await api.get(`/projects/${id}`);
      if (res.data.status==='success') {
        const p = res.data.data.project;
        setProject(p);
        setCriteria(p.technicalDocs?.selectionCriteria ?? '');
        setDuration(p.technicalDocs?.duration ?? '');
      } else setFetchErr('Failed to load project.');
    } catch(e) { setFetchErr(e.response?.data?.message || 'Unable to connect.'); }
    finally { setLoading(false); }
  }, [id]);

  useEffect(()=>{ fetchProject(); },[fetchProject]);

  /* ── Optimistic lot/item state ── */
  const patchLots = fn => setProject(prev=>({
    ...prev,
    technicalDocs:{ ...prev.technicalDocs, lots:fn(prev.technicalDocs?.lots??[]) }
  }));
  const getLots = () => project?.technicalDocs?.lots ?? [];

  const handleAddLot = name => {
    const lots = getLots();
    const newId = lots.length>0 ? Math.max(...lots.map(l=>l.lotId))+1 : 1;
    patchLots(ls=>[...ls,{lotId:newId,lotName:name,items:[]}]);
    setShowLotModal(false);
    showToast('Lot added / تمت إضافة القسم');
  };

  const handleDeleteLot = lotId => {
    patchLots(ls=>ls.filter(l=>l.lotId!==lotId));
    showToast('Lot deleted / تم حذف القسم');
  };

  const handleAddItem = (lotId, item) => {
    patchLots(ls=>ls.map(l=>l.lotId===lotId?{...l,items:[...(l.items??[]),item]}:l));
    showToast('Item added / تمت إضافة العنصر');
  };

  const handleDeleteItem = (lotId, idx) => {
    patchLots(ls=>ls.map(l=>l.lotId===lotId?{...l,items:l.items.filter((_,i)=>i!==idx)}:l));
    showToast('Item deleted / تم حذف العنصر');
  };

  const handleUpdateItem = (lotId, idx, field, value) => {
    patchLots(ls=>ls.map(l=>{
      if(l.lotId!==lotId) return l;
      const items=[...l.items];
      items[idx]={...items[idx],[field]:value};
      return {...l,items};
    }));
  };

  /* ── Save ── */
  const handleSave = async () => {
    if (!criteria.trim()) { showToast('Selection criteria is required / معايير التقييم مطلوبة','error'); return; }
    if (!duration.trim()) { showToast('Execution duration is required / مدة الإنجاز مطلوبة','error'); return; }
    setSaving(true);
    try {
      const res = await api.put(`/projects/${id}/technical-docs`,{
        lots: getLots(),
        selectionCriteria: criteria.trim(),
        duration: duration.trim(),
        isCompleted: true,
      });
      if (res.data.status==='success') {
        const updated = res.data.data?.project || res.data.project;
        if (updated) {
          setProject(updated);
          setCriteria(updated.technicalDocs?.selectionCriteria ?? '');
          setDuration(updated.technicalDocs?.duration ?? '');
        }
        showToast('Technical documentation saved! / تم حفظ الوثائق التقنية');
      } else showToast(res.data.message||'Save failed','error');
    } catch(e) {
      showToast(e.response?.data?.message||'Failed to save. Check your connection.','error');
    } finally { setSaving(false); }
  };

  /* ── Derived ── */
  const lots        = getLots();
  const totalLots   = lots.length;
  const totalItems  = lots.reduce((s,l)=>s+(l.items?.length??0),0);
  const totalBudget = lots.reduce((s,l)=>s+(l.items??[]).reduce((ss,i)=>ss+calcAmount(i),0),0);
  const technDone   = project?.technicalDocs?.isCompleted ?? false;
  const adminDone   = project?.adminInfo?.isCompleted ?? false;
  const isConsult   = project?.type === 'consultation';

  /* ── Loading ── */
  if (loading) return (
    <>
      <Styles/>
      <div className="t" style={{minHeight:'100vh',background:C[50],
        display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:12}}>
        <div className="spin" style={{width:44,height:44,borderRadius:'50%',
          border:`4px solid ${C[100]}`,borderTopColor:C[600]}}/>
        <p style={{fontSize:13,fontWeight:700,color:C[300]}}>
          Loading project… / جارٍ تحميل المشروع
        </p>
      </div>
    </>
  );

  if (fetchErr||!project) return (
    <>
      <Styles/>
      <div className="t" style={{minHeight:'100vh',background:C[50],
        display:'flex',alignItems:'center',justifyContent:'center',padding:24}}>
        <div style={{maxWidth:380,background:'#fff',borderRadius:20,
          border:'1.5px solid #fecaca',padding:32,textAlign:'center',
          boxShadow:'0 8px 32px rgba(0,0,0,.1)'}}>
          <div style={{width:56,height:56,borderRadius:16,background:'#fef2f2',
            display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px'}}>
            <AlertCircle style={{width:28,height:28,color:'#dc2626'}}/>
          </div>
          <p style={{fontSize:16,fontWeight:800,color:C[800],marginBottom:6}}>Failed to load</p>
          <p style={{fontSize:11,direction:'rtl',color:C[300],marginBottom:8}}>
            فشل في تحميل المشروع
          </p>
          <p style={{fontSize:13,color:C[300],marginBottom:24}}>{fetchErr}</p>
          <div style={{display:'flex',gap:10,justifyContent:'center'}}>
            <button onClick={()=>navigate(-1)} className="btn-ghost t"
              style={{padding:'10px 20px',borderRadius:12,fontSize:13}}>
              ← Back / رجوع
            </button>
            <button onClick={fetchProject} className="btn-primary t"
              style={{padding:'10px 22px',borderRadius:12,fontSize:13}}>
              Retry / إعادة
            </button>
          </div>
        </div>
      </div>
    </>
  );

  /* ── Main Render ── */
  return (
    <>
      <Styles/>
      <div className="t" style={{minHeight:'100vh',background:C[50]}}>

        {toast        && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}
        {showLotModal && <AddLotModal onClose={()=>setShowLotModal(false)} onAdd={handleAddLot}/>}

        {/* ── Sticky Header ── */}
        <header style={{
          position:'sticky',top:0,zIndex:40,
          background:'rgba(32,32,0,.97)',backdropFilter:'blur(14px)',
          borderBottom:'1px solid rgba(128,128,64,.2)',
          boxShadow:'0 2px 20px rgba(0,0,0,.3)',
        }}>
          <div style={{maxWidth:1200,margin:'0 auto',padding:'0 24px',height:62,
            display:'flex',alignItems:'center',gap:14}}>

            <button onClick={()=>navigate(-1)}
              style={{padding:8,background:'rgba(255,255,255,.08)',border:'none',borderRadius:10,
                cursor:'pointer',display:'flex',alignItems:'center',
                color:'rgba(255,255,255,.7)',transition:'background .15s'}}
              onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,.15)'}
              onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,.08)'}>
              <ArrowLeft style={{width:18,height:18}}/>
            </button>

            <div style={{width:1,height:24,background:'rgba(255,255,255,.12)'}}/>

            <div style={{width:36,height:36,borderRadius:10,flexShrink:0,
              background:`linear-gradient(135deg,${C[600]},${C[500]})`,
              display:'flex',alignItems:'center',justifyContent:'center',
              boxShadow:`0 3px 10px rgba(64,96,32,.5)`}}>
              <FlaskConical style={{width:17,height:17,color:'#fff'}}/>
            </div>

            <div style={{flex:1,minWidth:0}}>
              <h1 style={{fontSize:14,fontWeight:800,color:'#f4f3ec',
                overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'}}>
                {project.projectName}
              </h1>
              <p style={{fontSize:10,fontWeight:600,color:C[300],letterSpacing:'.05em'}}>
                TECHNICAL OFFICE&nbsp;·&nbsp;
                <span style={{direction:'rtl',display:'inline-block',
                  letterSpacing:0,fontWeight:500}}>المكتب التقني</span>
              </p>
            </div>

            {/* Status chips */}
            <div style={{display:'flex',alignItems:'center',gap:6}}>
              <span style={{fontSize:10,fontWeight:800,padding:'4px 10px',borderRadius:999,
                background:isConsult?'rgba(74,32,128,.25)':'rgba(26,58,106,.25)',
                color:isConsult?'#c8a8f8':'#90b8f8'}}>
                {isConsult?'CONSULTATION':'BON COMMANDE'}
              </span>
              {technDone && (
                <span style={{display:'flex',alignItems:'center',gap:4,fontSize:10,
                  fontWeight:800,padding:'4px 12px',borderRadius:999,
                  background:'rgba(64,96,32,.25)',color:C[400]}}>
                  <CheckCircle style={{width:11,height:11}}/>COMPLETED / مكتمل
                </span>
              )}
            </div>

            <button onClick={handleSave} disabled={saving}
              className="btn-primary t"
              style={{display:'flex',alignItems:'center',gap:7,
                padding:'9px 20px',borderRadius:12,fontSize:13,flexShrink:0}}>
              {saving
                ? <><Loader2 style={{width:14,height:14}} className="spin"/>Saving…</>
                : <><Save    style={{width:14,height:14}}/>Save All / حفظ الكل</>}
            </button>
          </div>
        </header>

        {/* ── Body ── */}
        <div style={{maxWidth:1200,margin:'0 auto',padding:'28px 24px',
          display:'flex',flexDirection:'column',gap:24}}>

          {/* Stats Row */}
          <div className="fu stats-row"
            style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:16}}>
            {[
              {icon:DollarSign,lEN:'Estimated Budget',lAR:'الميزانية التقديرية',
                val:fmtMoney(totalBudget),bg:'rgba(64,96,32,.1)',ic:C[600],mono:true},
              {icon:Layers,    lEN:'Lots',            lAR:'الأقسام',
                val:totalLots,bg:'rgba(64,64,32,.1)',ic:C[700],mono:false},
              {icon:Package,   lEN:'Items',           lAR:'العناصر',
                val:totalItems,bg:'rgba(128,128,64,.1)',ic:C[300],mono:false},
              {icon:technDone?CheckCircle:Clock,
                lEN:'Tech Status',lAR:'الحالة التقنية',
                val:technDone?'Done / مكتمل':'Pending / معلق',
                bg:technDone?'rgba(64,96,32,.1)':'rgba(180,150,30,.1)',
                ic:technDone?C[600]:'#8a7020',mono:false},
            ].map(({icon:Icon,lEN,lAR,val,bg,ic,mono})=>(
              <div key={lEN} style={{background:'#fff',borderRadius:14,
                border:`1.5px solid ${C.border}`,padding:'16px 18px',
                boxShadow:'0 2px 8px rgba(32,32,0,.05)'}}>
                <div style={{width:34,height:34,borderRadius:9,background:bg,
                  display:'flex',alignItems:'center',justifyContent:'center',marginBottom:10}}>
                  <Icon style={{width:16,height:16,color:ic}}/>
                </div>
                <p className={mono?'mono t':'t'}
                  style={{fontSize:mono&&totalBudget>0?13:20,fontWeight:800,
                    color:C[800],lineHeight:1,wordBreak:'break-all'}}>{val}</p>
                <p style={{fontSize:11,fontWeight:600,color:C[300],marginTop:5}}>{lEN}</p>
                <p style={{fontSize:9,color:C[200],direction:'rtl',textAlign:'right'}}>{lAR}</p>
              </div>
            ))}
          </div>

          {/* Two-column layout */}
          <div className="fu main-grid"
            style={{display:'grid',gridTemplateColumns:'2fr 1fr',gap:24,alignItems:'start'}}>

            {/* LEFT — Lots & Items */}
            <div style={{display:'flex',flexDirection:'column',gap:16}}>

              {/* Section heading */}
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12}}>
                <div>
                  <h2 style={{fontSize:16,fontWeight:800,color:C[800]}}>
                    Lots &amp; Items
                    <span style={{fontSize:12,fontWeight:600,color:C[300],
                      marginLeft:10,direction:'rtl',display:'inline-block'}}>
                      الأقسام والعناصر
                    </span>
                  </h2>
                  <p style={{fontSize:11,color:C[300],marginTop:3}}>
                    {totalLots} lot{totalLots!==1?'s':''} · {totalItems} item{totalItems!==1?'s':''}
                    &nbsp;·&nbsp;{fmtMoney(totalBudget)}
                  </p>
                </div>
                <button onClick={()=>setShowLotModal(true)} className="btn-primary t"
                  style={{display:'flex',alignItems:'center',gap:7,
                    padding:'9px 18px',borderRadius:11,fontSize:13,flexShrink:0}}>
                  <Plus style={{width:14,height:14}}/>Add Lot / إضافة قسم
                </button>
              </div>

              {totalLots===0 ? (
                <div style={{background:'#fff',borderRadius:16,
                  border:`1.5px dashed ${C.border}`,
                  padding:'56px 24px',textAlign:'center'}}>
                  <div style={{width:60,height:60,borderRadius:16,background:C[100],
                    display:'flex',alignItems:'center',justifyContent:'center',
                    margin:'0 auto 16px'}}>
                    <Layers style={{width:28,height:28,color:C[300]}}/>
                  </div>
                  <p style={{fontSize:14,fontWeight:800,color:C[700],marginBottom:4}}>
                    No lots yet / لا توجد أقسام بعد
                  </p>
                  <p style={{fontSize:12,color:C[300],marginBottom:22,maxWidth:300,margin:'0 auto 22px'}}>
                    Create lots to organise the bill of quantities for this project
                  </p>
                  <button onClick={()=>setShowLotModal(true)} className="btn-primary t"
                    style={{display:'inline-flex',alignItems:'center',gap:7,
                      padding:'10px 22px',borderRadius:11,fontSize:13}}>
                    <Plus style={{width:14,height:14}}/>Create First Lot / إنشاء أول قسم
                  </button>
                </div>
              ) : (
                <>
                  {lots.map(lot => (
                    <LotBlock key={lot.lotId} lot={lot}
                      onAddItem={handleAddItem}
                      onDeleteLot={handleDeleteLot}
                      onDeleteItem={handleDeleteItem}
                      onUpdateItem={handleUpdateItem}
                    />
                  ))}
                  {/* Grand Total */}
                  {totalBudget>0 && (
                    <div style={{display:'flex',alignItems:'center',justifyContent:'flex-end',
                      gap:14,padding:'14px 20px',background:'#fff',borderRadius:14,
                      border:`1.5px solid ${C.border}`,
                      boxShadow:'0 2px 10px rgba(32,32,0,.06)'}}>
                      <span style={{fontSize:11,fontWeight:700,color:C[300]}}>
                        Grand Total / الإجمالي الكلي
                      </span>
                      <span className="mono t"
                        style={{fontSize:20,fontWeight:800,color:C[700]}}>
                        {fmtMoney(totalBudget)}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* RIGHT — Form + Admin read-only */}
            <div style={{display:'flex',flexDirection:'column',gap:16}}>
              <TechDocsPanel
                criteria={criteria} duration={duration}
                technDone={technDone}
                onCriteriaChange={setCriteria}
                onDurationChange={setDuration}
                onSave={handleSave} saving={saving}
              />
              <AdminInfoPanel adminInfo={project.adminInfo}/>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}