// src/technical/components/TechnicalProjectCard.jsx
import React from 'react';
import {
  Building2, Calendar, CheckCircle, Clock,
  ChevronRight, ShieldCheck, FlaskConical,
  AlertCircle, Package, Layers
} from 'lucide-react';

/* ─── Colour tokens (camo palette) ──────────────────────────────────────── */
const C = {
  brand:     '#406020',
  brandDark: '#304818',
  dark:      '#202000',
  olive:     '#808040',
  khaki:     '#808060',
  sand:      '#b4b478',
  light:     '#80a060',
  bg:        '#f4f3ec',
  border:    '#d4d0a0',
  borderL:   '#e8e8d0',
};

/* ─── FontStyle ──────────────────────────────────────────────────────────── */
const FS = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    .tpc { font-family:'Plus Jakarta Sans',sans-serif; }
    .tpc-mono { font-family:'JetBrains Mono',monospace; }
    .tpc-card { transition:box-shadow .2s,transform .18s,border-color .18s; }
    .tpc-card:hover { box-shadow:0 10px 32px rgba(32,32,0,.12); transform:translateY(-3px); }
    .tpc-btn {
      background:linear-gradient(135deg,#304818 0%,${C.brand} 100%);
      color:#fff; font-weight:800; font-family:'Plus Jakarta Sans',sans-serif;
      box-shadow:0 2px 6px rgba(64,96,32,.3);
      transition:all .15s ease;
    }
    .tpc-btn:hover { background:linear-gradient(135deg,#202000,#304818); box-shadow:0 6px 18px rgba(64,96,32,.4); transform:translateY(-1px); }
    .tpc-btn-soft { background:#eeeedd; color:#404020; font-weight:800; transition:all .15s; }
    .tpc-btn-soft:hover { background:#e0dfc8; }
  `}</style>
);

/* ─── Helpers ────────────────────────────────────────────────────────────── */
const fmtDate = d =>
  d ? new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) : '—';

const typeMeta = t => t === 'consultation'
  ? { label:'Consultation', bg:'#e8e4f0', text:'#4a2080' }
  : { label:'Bon Commande', bg:'#dde8f4', text:'#1a3a6a' };

const statusMeta = s => ({
  published: { label:'Published', bg:'#e0f0e0', text:'#1a5c1a', Icon:CheckCircle  },
  closed:    { label:'Closed',    bg:'#f4e0e0', text:'#5c1a1a', Icon:AlertCircle  },
  archived:  { label:'Archived',  bg:'#eeeedd', text:'#404020', Icon:Clock        },
  draft:     { label:'Draft',     bg:'#f4f0d8', text:'#5c5010', Icon:Clock        },
}[s] ?? { label:'Draft', bg:'#f4f0d8', text:'#5c5010', Icon:Clock });

/* ─── Completion Pill ────────────────────────────────────────────────────── */
const Pill = ({ label, done }) => (
  <span style={{
    display:'inline-flex', alignItems:'center', gap:5,
    padding:'4px 10px', borderRadius:999,
    fontSize:11, fontWeight:700,
    background: done ? 'rgba(64,96,32,.1)' : '#f4f3ec',
    color:       done ? C.brand : C.khaki,
    border:      done ? `1px solid ${C.sand}` : `1px solid ${C.borderL}`,
  }}>
    {done
      ? <CheckCircle style={{width:11,height:11,color:C.brand}}/>
      : <Clock       style={{width:11,height:11,color:C.khaki}}/>
    }
    {label}
  </span>
);

/* ─── Main Card ──────────────────────────────────────────────────────────── */
const TechnicalProjectCard = ({ project, onFill }) => {
  const type      = typeMeta(project.type);
  const status    = statusMeta(project.status);
  const StatusIcon = status.Icon;
  const adminDone  = project.adminInfo?.isCompleted     ?? false;
  const technDone  = project.technicalDocs?.isCompleted ?? false;
  const needsInput = !technDone;

  const totalItems  = project.lots?.reduce((s,l)=>s+(l.items?.length??0),0)??0;
  const totalBudget = project.lots?.reduce((s,l)=>s+(l.items?.reduce((ss,i)=>ss+(i.montant??0),0)??0),0)??0;

  return (
    <>
      <FS/>
      <div className="tpc tpc-card" style={{
        background:'#fff', borderRadius:18,
        border: needsInput ? `1.5px solid #c8b870` : `1.5px solid ${C.sand}`,
        overflow:'hidden', boxShadow:'0 2px 8px rgba(32,32,0,.07)',
      }}>
        {/* top accent stripe */}
        <div style={{
          height:4,
          background: needsInput
            ? 'linear-gradient(90deg,#a08020,#c8b040)'
            : `linear-gradient(90deg,${C.brandDark},${C.brand})`,
        }}/>

        <div style={{padding:'18px 20px 20px'}}>

          {/* name + date */}
          <div style={{display:'flex',alignItems:'flex-start',gap:10,marginBottom:14}}>
            <div style={{
              width:36,height:36,borderRadius:10,flexShrink:0,marginTop:2,
              background: needsInput ? '#f8f0d0' : '#eef2e4',
              display:'flex',alignItems:'center',justifyContent:'center',
            }}>
              <Building2 style={{width:16,height:16,color: needsInput ? '#8a7020' : C.brand}}/>
            </div>
            <div style={{flex:1,minWidth:0}}>
              <h3 style={{fontSize:14,fontWeight:800,color:'#191900',lineHeight:1.3,
                overflow:'hidden',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical'}}>
                {project.projectName}
              </h3>
              <div style={{display:'flex',alignItems:'center',gap:4,marginTop:4,color:C.khaki,fontSize:11}}>
                <Calendar style={{width:11,height:11}}/>{fmtDate(project.updatedAt)}
              </div>
            </div>
          </div>

          {/* type + status badges */}
          <div style={{display:'flex',flexWrap:'wrap',gap:6,marginBottom:12}}>
            <span style={{fontSize:11,fontWeight:700,padding:'3px 10px',borderRadius:999,
              background:type.bg,color:type.text}}>
              {type.label}
            </span>
            <span style={{fontSize:11,fontWeight:700,padding:'3px 10px',borderRadius:999,
              display:'flex',alignItems:'center',gap:4,
              background:status.bg,color:status.text}}>
              <StatusIcon style={{width:11,height:11}}/>{status.label}
            </span>
          </div>

          {/* budget / items */}
          {(totalItems > 0 || totalBudget > 0) && (
            <div style={{
              display:'flex',alignItems:'center',gap:10,
              padding:'8px 12px',borderRadius:10,marginBottom:14,
              background:C.bg, border:`1px solid ${C.borderL}`,
            }}>
              <div style={{display:'flex',alignItems:'center',gap:5,fontSize:12,color:C.khaki}}>
                <Package style={{width:13,height:13}}/>
                <span><strong style={{color:'#404020'}}>{totalItems}</strong> items</span>
              </div>
              {totalBudget > 0 && <>
                <div style={{width:1,height:12,background:C.borderL}}/>
                <span className="tpc-mono" style={{fontSize:12,fontWeight:700,color:C.brand}}>
                  {totalBudget.toLocaleString('fr-DZ')} DA
                </span>
              </>}
            </div>
          )}

          {/* completion pills */}
          <div style={{display:'flex',gap:6,marginBottom:18,flexWrap:'wrap'}}>
            <Pill label="Admin"     done={adminDone}/>
            <Pill label="Technical" done={technDone}/>
          </div>

          {/* CTA */}
          <button onClick={onFill} className={needsInput ? 'tpc tpc-btn' : 'tpc tpc-btn-soft'}
            style={{width:'100%',display:'flex',alignItems:'center',justifyContent:'center',
              gap:8,padding:'10px 16px',borderRadius:12,fontSize:13,border:'none',cursor:'pointer'}}>
            <FlaskConical style={{width:15,height:15}}/>
            {needsInput ? 'Fill Technical Part' : 'View / Edit Docs'}
            <ChevronRight style={{width:15,height:15,marginLeft:'auto'}}/>
          </button>
        </div>
      </div>
    </>
  );
};

export default TechnicalProjectCard;