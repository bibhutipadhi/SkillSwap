import React,{useEffect} from 'react'
import { ArrowUpRight, Star, Clock3, Coins, Sparkles, Inbox, Bookmark, Code2, Palette, WandSparkles, BrainCircuit, MessageCircle, BriefcaseBusiness, Globe2, Scale } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { balanceOf, moneyTime } from '../utils/logic'

export function Avatar({member,size='md'}) {
  const fallbackPhotos={
    'M-1001':'/images/aanya.jpg',
    'M-1002':'/images/rohan.jpg',
    'M-1003':'/images/meera.jpg',
    'M-1004':'/images/kabir.jpg',
    'M-1005':'/images/bibhuti.jpg'
  }
  const fallback=fallbackPhotos[member?.id]
  const photo=member?.photo===undefined ? fallback : member.photo
  return <div className={`avatar ${size}`} style={{'--avatar':member?.color || '#8290ad'}}>{photo?<img src={photo} alt="" />:<span>{member?.initials || '??'}</span>}</div>
}
export function StatCard({label,value,sub,icon:Icon,accent='violet'}) {
  return <div className="stat-card"><div className={`stat-icon ${accent}`}><Icon size={19}/></div><div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-sub">{sub}</div></div></div>
}
export function EmptyState({title,description,action,onAction}) {
  return <div className="empty-state"><div className="empty-icon"><Inbox size={22}/></div><b>{title}</b><span>{description}</span>{action&&<button className="btn btn-primary btn-sm" onClick={onAction}>{action}<ArrowUpRight size={14}/></button>}</div>
}
export function Toast() {
  const {toast,setToast}=useApp()
  useEffect(()=>{
    if(!toast)return
    const timer=setTimeout(()=>setToast(null),4200)
    return ()=>clearTimeout(timer)
  },[toast,setToast])
  if(!toast) return null
  return <div className={`toast ${toast.type}`} role="status" aria-live="polite"><span className="toast-mark">{toast.type==='success'?'✓':'!'}</span>{toast.message}<button aria-label="Dismiss notification" onClick={()=>setToast(null)}>×</button></div>
}
export function OfferCard({offer,onBook,onCompare,compareSelected=false,actionLabel='Book Session'}) {
  const {data,memberId,actions}=useApp()
  const mentor=data.members.find(m=>m.id===offer.mentorId)
  const available=offer.slots.filter(s=>!s.bookedBy && new Date(s.start)>new Date()).length
  const own=offer.mentorId===memberId
  const saved=(data.savedOffers?.[memberId] || []).includes(offer.id)
  const art={
    Programming:[Code2,'art-purple'],
    Development:[Globe2,'art-blue'],
    Design:[Palette,'art-orange'],
    Creative:[WandSparkles,'art-pink'],
    'AI & Data':[BrainCircuit,'art-blue'],
    'Personal Growth':[MessageCircle,'art-green'],
    Business:[BriefcaseBusiness,'art-orange']
  }
  const [ArtIcon,artTone]=art[offer.category] || [Sparkles,'art-purple']
  const categoryPhoto={
    Programming:'/images/programming.jpg',
    Development:'/images/development.jpg',
    Design:'/images/design.jpg',
    Creative:'/images/creative.jpg',
    'AI & Data':'/images/ai.jpg',
    'Personal Growth':'/images/personal-growth.jpg',
    Business:'/images/business.jpg'
  }[offer.category]
  return <article className="offer-card">
    <div className={`offer-art ${artTone}`}>{categoryPhoto&&<img className="offer-art-photo" src={categoryPhoto} alt={`${offer.category} learning`} />}<span className="offer-art-orbit"/><span className="offer-art-icon"><ArtIcon size={20}/></span><span className="offer-art-label">{offer.level} · {offer.duration} MIN</span><button className={`save-skill ${saved?'saved':''}`} aria-label={saved?'Remove saved skill':'Save skill'} aria-pressed={saved} title={saved?'Remove from saved':'Save for later'} onClick={()=>actions.toggleSaved(offer.id)}><Bookmark size={16} fill={saved?'currentColor':'none'}/></button></div>
    <div className="offer-card-body"><div className="offer-top"><span className="category-tag">{offer.category}</span><span className="rating" aria-label={`${offer.rating ? offer.rating.toFixed(1):'New'} rating`}><Star size={13} fill="currentColor"/> {offer.rating ? offer.rating.toFixed(1):'New'} <small>({offer.ratingCount})</small></span></div>
      <h3>{offer.title}</h3><p className="offer-description">A peer-led session to build practical {offer.title.toLowerCase()} skills.</p>
      <div className="mentor-line"><Avatar member={mentor} size="sm"/><span>{mentor?.name}</span><span className="mentor-label">PEER MENTOR</span></div>
      <div className="offer-bottom"><div><b className="credit-cost">{offer.cost} <Coins size={15}/></b><small>{available ? `${available} times to choose`:'Fully booked'}</small></div><div className="offer-actions">{onCompare&&<button className={`compare-skill ${compareSelected?'selected':''}`} aria-pressed={compareSelected} onClick={()=>onCompare(offer.id)}><Scale size={13}/>{compareSelected?'Selected':'Compare'}</button>}<button className="btn btn-primary btn-sm" disabled={!available||own} onClick={()=>onBook(offer)}>{own?'Your offer':available?actionLabel:'Fully booked'} <ArrowUpRight size={14}/></button></div></div>
    </div>
  </article>
}
export function RecentTransaction({tx}) {
  const {data}=useApp()
  const m=data.members.find(x=>x.id===tx.memberId)
  return <div className="transaction-row"><div className={`transaction-icon ${tx.type.toLowerCase()}`}>{tx.type==='Earning'?'+':tx.type==='Refund'?'↩':'−'}</div><div className="transaction-info"><b>{tx.description}</b><span>{m?.name} · {moneyTime(tx.createdAt)}</span></div><strong className={tx.amount>0?'positive':'negative'}>{tx.amount>0?'+':''}{tx.amount} cr</strong></div>
}
