import React,{useState} from 'react'
import {Plus,GraduationCap,Clock3,CalendarDays,CheckCircle2,Users,ArrowUpRight} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {Avatar,EmptyState} from '../components/Primitives'
import {moneyTime} from '../utils/logic'

const blank={title:'',category:'Programming',level:'Beginner',duration:60,cost:3,slots:[{start:'',end:''}]}
export default function MentorDesk() {
 const {data,memberId,actions}=useApp()
 const [form,setForm]=useState(blank)
 const [showForm,setShowForm]=useState(false)
 const myOffers=data.offers.filter(o=>o.mentorId===memberId)
 const bookings=data.bookings.filter(b=>b.mentorId===memberId).sort((a,b)=>new Date(a.start)-new Date(b.start))
 const updateSlot=(i,key,value)=>setForm(f=>({...f,slots:f.slots.map((s,n)=>n===i?{...s,[key]:value}:s)}))
 const addSlot=()=>setForm(f=>({...f,slots:[...f.slots,{start:'',end:''}]}))
 const submit=e=>{e.preventDefault();const result=actions.create(form);if(result){setForm(blank);setShowForm(false)}}
 return <div className="page-content"><div className="page-intro"><div><span className="eyebrow">SHARE WHAT YOU KNOW</span><h1>Mentor <em>desk.</em></h1><p>Turn your strengths into someone else's next big step.</p></div><button className="btn btn-primary" onClick={()=>setShowForm(v=>!v)}><Plus size={17}/> Create skill offer</button></div>
 {showForm&&<form className="panel offer-form" onSubmit={submit}><div className="panel-heading"><div><h3>Create a new offer</h3><p>Make your knowledge available to the community.</p></div><button type="button" className="text-link" onClick={()=>setShowForm(false)}>Close ×</button></div>
 <div className="form-grid"><label>Skill title<input required maxLength="60" placeholder="e.g. Python for beginners" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/></label><label>Category<select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))}>{['Programming','Development','Design','Creative','AI & Data','Personal Growth','Business'].map(x=><option key={x}>{x}</option>)}</select></label><label>Difficulty<select value={form.level} onChange={e=>setForm(f=>({...f,level:e.target.value}))}>{['Beginner','Intermediate','Advanced'].map(x=><option key={x}>{x}</option>)}</select></label><label>Duration<select value={form.duration} onChange={e=>setForm(f=>({...f,duration:Number(e.target.value)}))}><option value="30">30 minutes</option><option value="60">60 minutes</option></select></label><label>Credit cost (1–5)<input type="number" min="1" max="5" value={form.cost} onChange={e=>setForm(f=>({...f,cost:e.target.value}))}/></label></div>
 <div className="slot-form-head"><b>Available time slots</b><button type="button" className="text-link" onClick={addSlot}>+ Add another slot</button></div>
 {form.slots.map((s,i)=><div className="slot-input-row" key={i}><label>Start<input type="datetime-local" value={s.start} onChange={e=>updateSlot(i,'start',e.target.value)}/></label><label>End<input type="datetime-local" value={s.end} onChange={e=>updateSlot(i,'end',e.target.value)}/></label></div>)}
 <div className="form-actions"><span className="muted-note">At least one valid future slot is required.</span><button className="btn btn-primary" type="submit">Publish offer <ArrowUpRight size={15}/></button></div></form>}
 <div className="mentor-stats"><div className="mentor-stat"><GraduationCap/><div><b>{myOffers.length}</b><span>Your skill offers</span></div></div><div className="mentor-stat"><Users/><div><b>{bookings.length}</b><span>Mentor bookings</span></div></div><div className="mentor-stat"><CheckCircle2/><div><b>{bookings.filter(b=>b.status==='Completed').length}</b><span>Sessions completed</span></div></div></div>
 <section className="panel"><div className="panel-heading"><div><h3>Bookings on your offers</h3><p>Complete sessions after they have started to earn credits.</p></div><span className="ledger-count">{bookings.length} BOOKINGS</span></div>
 {bookings.length?<div className="mentor-booking-list">{bookings.map(b=>{const learner=data.members.find(m=>m.id===b.learnerId),offer=data.offers.find(o=>o.id===b.offerId);return <div className="mentor-booking" key={b.id}><Avatar member={learner}/><div className="mentor-booking-info"><b>{learner?.name} <span>booked</span> {offer?.title}</b><small>{b.id} · {moneyTime(b.start)} · {b.cost} credits to earn</small></div><span className={`status-badge ${b.status.toLowerCase()}`}>{b.status}</span>{b.status==='Booked'&&<button className="btn btn-primary btn-sm" onClick={()=>actions.complete(b.id)}>Mark completed</button>}</div>})}</div>:<EmptyState title="No mentor bookings yet" description="Publish a skill offer and learners can book a session with you."/>}</section>
 <section className="panel my-offers"><div className="panel-heading"><div><h3>Your published offers</h3><p>Skills currently listed in the marketplace</p></div></div>{myOffers.length?<div className="my-offer-list">{myOffers.map(o=><div key={o.id}><div><b>{o.title}</b><small>{o.category} · {o.level} · {o.duration} min</small></div><span>{o.cost} credits</span><span>{o.slots.filter(s=>!s.bookedBy&&new Date(s.start)>new Date()).length} open slots</span></div>)}</div>:<EmptyState title="No offers published" description="Create your first skill offer to start teaching peers."/>}</section>
 </div>
}
