// src/technical/components/TechnicalProjectCard.jsx
import React from 'react';
import {
  Building2, Calendar, CheckCircle, Clock,
  ChevronRight, ShieldCheck, FlaskConical,
  AlertCircle, Package, Layers, Activity
} from 'lucide-react';

/* ─── Tokens ─────────────────────────────────────────────────────────────── */
const C = {
  brand:'#406020', brandDark:'#304818', dark:'#202000',
  olive:'#808040', khaki:'#808060', sand:'#b4b478',
  light:'#80a060', bg:'#f4f3ec', border:'#d4d0a0', borderL:'#e8e8d0',
};

/* ─── Styles ─────────────────────────────────────────────────────────────── */
const FS = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    .tpc  { font-family:'Plus Jakarta Sans',sans-serif; }
    .tpc-mono { font-family:'JetBrains Mono',monospace; }

    .tpc-card {
      transition:box-shadow .22s, transform .2s, border-color .2s;
    }
    .tpc-card:hover {
      box-shadow:0 16px 48px rgba(32,32,0,.14);
      transform:translateY(-5px);
    }
    .tpc-card:active { transform:translateY(-2px); }

    .tpc-btn {
      background:linear-gradient(135deg,#304818,${C.brand});
      color:#fff; font-weight:800;
      font-family:'Plus Jakarta Sans',sans-serif;
      box-shadow:0 3px 10px rgba(64,96,32,.3);
      transition:all .15s ease;
      border:none; cursor:pointer;
    }
    .tpc-btn:hover {
      background:linear-gradient(135deg,#202000,#304818);
      box-shadow:0 6px 20px rgba(64,96,32,.4);
      transform:translateY(-1px);
    }
    .tpc-btn:active { transform:translateY(0); }

    .tpc-btn-soft {
      background:#eeeedd; color:#404020; font-weight:800;
      font-family:'Plus Jakarta Sans',sans-serif;
      transition:all .15s; border:none; cursor:pointer;
    }
    .tpc-btn-soft:hover { background:#e0dfc0; }
  `}</style>
);

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const fmtDate  = d => d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '—';
const fmtMoney = n => n ? new Intl.NumberFormat('fr-DZ').format(n)+' DA' : '—';

const typeMeta = t => t==='consultation'
  ? {label:'Consultation',bg:'#e8e4f0',text:'#4a2080'}
  : {label:'Bon Commande',bg:'#dde8f4',text:'#1a3a6a'};

const statusMeta = s => ({
  published:{label:'Published',bg:'#e0f0e0',text:'#1a5c1a',Icon:CheckCircle},
  closed:   {label:'Closed',   bg:'#f4e0e0',text:'#5c1a1a',Icon:AlertCircle},
  archived: {label:'Archived', bg:'#eeeedd',text:'#404020',Icon:Clock      },
  draft:    {label:'Draft',    bg:'#f4f0d8',text:'#5c5010',Icon:Clock      },
}[s] ?? {label:'Draft',bg:'#f4f0d8',text:'#5c5010',Icon:Clock});

/* ─── Completion Pill ────────────────────────────────────────────────────── */
const Pill = ({ labelEN, labelAR, done }) => (
  <span style={{
    display:'inline-flex',alignItems:'center',gap:5,
    padding:'4px 10px',borderRadius:999,
    fontSize:10,fontWeight:700,
    background:done?'rgba(64,96,32,.1)':'#f4f3ec',
    color:done?C.brand:C.khaki,
    border:done?`1px solid ${C.sand}`:`1px solid ${C.borderL}`,
  }}>
    {done
      ? <CheckCircle style={{width:10,height:10,color:C.brand}}/>
      : <Clock       style={{width:10,height:10,color:C.khaki}}/>}
    {labelEN}&nbsp;<span style={{opacity:.6,fontSize:9}}>/ {labelAR}</span>
  </span>
);

/* ─── Main Card ──────────────────────────────────────────────────────────── */
const TechnicalProjectCard = ({ project, onFill }) => {
  const type       = typeMeta(project.type);
  const status     = statusMeta(project.status);
  const StatusIcon = status.Icon;
  const adminDone  = project.adminInfo?.isCompleted     ?? false;
  const technDone  = project.technicalDocs?.isCompleted ?? false;
  const needsInput = !technDone;

  // Correctly reading from technicalDocs.lots
  const lots        = project.technicalDocs?.lots ?? [];
  const lotsCount   = lots.length;
  const totalItems  = lots.reduce((s,l) => s+(l.items?.length??0), 0);
  const totalBudget = lots.reduce((s,l) =>
    s+(l.items?.reduce((b,i) => b+(i.amount??i.montant??0),0)??0), 0);

  const steps       = [lotsCount>0, adminDone, technDone].filter(Boolean).length;
  const pct         = Math.round((steps/3)*100);

  return (
    <>
      <FS/>
      <div className="tpc tpc-card" style={{
        background:'#fff', borderRadius:20,
        border:needsInput?'1.5px solid #c8b870':`1.5px solid ${C.sand}`,
        overflow:'hidden', boxShadow:'0 3px 12px rgba(32,32,0,.07)',
        cursor:'pointer',
      }}>
        {/* Progress stripe */}
        <div style={{height:4,background:C.borderL,position:'relative'}}>
          <div style={{
            position:'absolute',top:0,left:0,height:'100%',
            width:`${pct}%`,transition:'width .5s',
            background:technDone
              ?`linear-gradient(90deg,${C.brandDark},${C.brand})`
              :'linear-gradient(90deg,#a08020,#d4b040)',
          }}/>
        </div>

        <div style={{padding:'17px 18px 18px'}}>

          {/* Name + date */}
          <div style={{display:'flex',alignItems:'flex-start',gap:10,marginBottom:14}}>
            <div style={{
              width:38,height:38,borderRadius:11,flexShrink:0,marginTop:1,
              background:needsInput?'#f8f0d0':'#eef2e4',
              display:'flex',alignItems:'center',justifyContent:'center',
              boxShadow:needsInput?'0 2px 6px rgba(160,120,20,.2)':'0 2px 6px rgba(64,96,32,.15)',
            }}>
              <Building2 style={{width:17,height:17,color:needsInput?'#8a7020':C.brand}}/>
            </div>
            <div style={{flex:1,minWidth:0}}>
              <h3 style={{fontSize:14,fontWeight:800,color:'#191900',lineHeight:1.35,
                display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden'}}>
                {project.projectName}
              </h3>
              <div style={{display:'flex',alignItems:'center',gap:5,marginTop:4,
                color:C.khaki,fontSize:11}}>
                <Calendar style={{width:10,height:10}}/>{fmtDate(project.updatedAt)}
              </div>
            </div>
          </div>

          {/* Type + Status */}
          <div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:12}}>
            <span style={{fontSize:10,fontWeight:700,padding:'3px 10px',borderRadius:999,
              background:type.bg,color:type.text}}>{type.label}</span>
            <span style={{fontSize:10,fontWeight:700,padding:'3px 10px',borderRadius:999,
              display:'flex',alignItems:'center',gap:4,
              background:status.bg,color:status.text}}>
              <StatusIcon style={{width:10,height:10}}/>{status.label}
            </span>
          </div>

          {/* Progress */}
          <div style={{marginBottom:14}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:5}}>
              <span style={{fontSize:9,fontWeight:700,color:C.khaki}}>
                Completion / الإتمام
              </span>
              <span style={{fontSize:9,fontWeight:800,
                color:technDone?C.brand:'#8a7020'}}>{pct}%</span>
            </div>
            <div style={{height:4,background:C.borderL,borderRadius:999,overflow:'hidden'}}>
              <div style={{height:'100%',width:`${pct}%`,borderRadius:999,
                background:technDone
                  ?`linear-gradient(90deg,${C.brandDark},${C.brand})`
                  :'linear-gradient(90deg,#a08020,#d4b040)',
                transition:'width .5s'}}/>
            </div>
          </div>

          {/* Stats */}
          {(totalItems>0||totalBudget>0) && (
            <div style={{display:'flex',alignItems:'center',gap:10,
              padding:'9px 12px',borderRadius:11,marginBottom:13,
              background:C.bg,border:`1px solid ${C.borderL}`}}>
              <div style={{display:'flex',alignItems:'center',gap:5,fontSize:12,color:C.khaki}}>
                <Layers style={{width:12,height:12}}/>
                <span><strong style={{color:'#404020'}}>{lotsCount}</strong> lots</span>
              </div>
              <div style={{width:1,height:12,background:C.borderL}}/>
              <div style={{display:'flex',alignItems:'center',gap:5,fontSize:12,color:C.khaki}}>
                <Package style={{width:12,height:12}}/>
                <span><strong style={{color:'#404020'}}>{totalItems}</strong> items</span>
              </div>
              {totalBudget>0 && (
                <>
                  <div style={{width:1,height:12,background:C.borderL}}/>
                  <span className="tpc-mono" style={{fontSize:11,fontWeight:700,color:C.brand}}>
                    {fmtMoney(totalBudget)}
                  </span>
                </>
              )}
            </div>
          )}

          {/* Completion pills */}
          <div style={{display:'flex',gap:5,marginBottom:16,flexWrap:'wrap'}}>
            <Pill labelEN="Admin"  labelAR="إداري"     done={adminDone}/>
            <Pill labelEN="Lots"   labelAR="الأقسام"   done={lotsCount>0}/>
            <Pill labelEN="Tech"   labelAR="تقني"      done={technDone}/>
          </div>

          {/* CTA */}
          <button onClick={onFill}
            className={needsInput?'tpc tpc-btn':'tpc tpc-btn-soft'}
            style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'center',
              gap:8,padding:'11px 16px',borderRadius:12,fontSize:12}}>
            <FlaskConical style={{width:14,height:14}}/>
            {needsInput
              ? 'Fill Technical Part / إملأ الجزء التقني'
              : 'View / Edit Docs — عرض / تعديل'}
            <ChevronRight style={{width:14,height:14,marginLeft:'auto'}}/>
          </button>
        </div>
      </div>
    </>
  );
};

export default TechnicalProjectCard;