import React,{useState} from 'react'
import {CalendarDays,Clock3,Star,CheckCircle2} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {moneyTime} from '../utils/logic'
import {Avatar,EmptyState} from '../components/Primitives'

export default function Sessions({setPage}) {
 const {data,memberId,actions}=useApp()
 const [rating,setRating]=useState({})
 const [feedback,setFeedback]=useState({})
 const mine=data.bookings.filter(b=>b.learnerId===memberId).sort((a,b)=>new Date(b.start)-new Date(a.start))
 const rated=id=>data.ratings.some(r=>r.bookingId===id)
 return <div className="page-content"><div className="page-intro"><div><span className="eyebrow">YOUR LEARNING CALENDAR</span><h1>My <em>sessions.</em></h1><p>Keep track of every lesson you book and every skill you complete.</p></div><div className="intro-stat"><b>{mine.length}</b><span>TOTAL SESSIONS</span></div></div>
 {mine.length?<div className="session-list">{mine.map(b=>{const offer=data.offers.find(o=>o.id===b.offerId),mentor=data.members.find(m=>m.id===b.mentorId),review=data.ratings.find(r=>r.bookingId===b.id);return <article className="session-card" key={b.id}><div className="session-date"><b>{new Date(b.start).getDate()}</b><span>{new Date(b.start).toLocaleDateString([],{month:'short'})}</span><small>{new Date(b.start).toLocaleDateString([],{weekday:'short'})}</small></div><div className="session-main"><div className="session-title-row"><div><span className="eyebrow">{offer?.category} · {b.id}</span><h3>{offer?.title}</h3></div><span className={`status-badge ${b.status.toLowerCase()}`}>{b.status}</span></div><div className="session-details"><span><Avatar member={mentor} size="xs"/>{mentor?.name}</span><span><Clock3 size={14}/>{moneyTime(b.start)} – {new Date(b.end).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</span><span><CalendarDays size={14}/>{offer?.duration} min</span><b>{b.cost} credits</b></div>
 {b.status==='Booked'&&<div className="session-actions"><span className="muted-note">Credits are reserved until this session is cancelled or completed.</span><button className="btn btn-danger-ghost btn-sm" onClick={()=>{if(window.confirm('Cancel this session? The applicable refund will be returned to your wallet.'))actions.cancel(b.id)}}>Cancel session</button></div>}
 {b.status==='Completed'&&!rated(b.id)&&<div className="rate-row"><span>How was your learning experience?</span><div className="stars" role="group" aria-label="Rate your learning experience">{[1,2,3,4,5].map(n=><button type="button" key={n} className={n<=(rating[b.id]||0)?'chosen':''} aria-label={`${n} out of 5 stars`} aria-pressed={rating[b.id]===n} onClick={()=>setRating(r=>({...r,[b.id]:n}))}><Star size={19} fill="currentColor"/></button>)}</div><label className="review-input">Share a note (optional)<input maxLength={300} placeholder="What helped you learn?" value={feedback[b.id]||''} onChange={event=>setFeedback(value=>({...value,[b.id]:event.target.value}))}/></label><button className="btn btn-primary btn-sm" disabled={!rating[b.id]} onClick={()=>actions.rate(b.id,rating[b.id],feedback[b.id]||'')}>Submit verified review</button></div>}
 {b.status==='Completed'&&rated(b.id)&&<div className="rated-note"><CheckCircle2 size={15}/> Verified review · {review?.score}/5 {review?.comment&&<span>“{review.comment}”</span>}</div>}
 </div></article>})}</div>:<EmptyState title="Your calendar is clear" description="Explore the marketplace and book your first learning session." action="Discover a skill" onAction={()=>setPage('Marketplace')}/>}
 </div>
}
