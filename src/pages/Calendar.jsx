import React,{useMemo,useState} from 'react'
import {CalendarDays,Clock3,ExternalLink} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {Avatar,EmptyState} from '../components/Primitives'
import {moneyTime} from '../utils/logic'
import SessionRoom from '../components/SessionRoom'

export default function Calendar({setPage}) {
 const {data,memberId}=useApp()
 const [filter,setFilter]=useState('Upcoming')
 const [roomBooking,setRoomBooking]=useState(null)
 const sessions=useMemo(()=>data.bookings.filter(item=>item.learnerId===memberId||item.mentorId===memberId).sort((a,b)=>new Date(a.start)-new Date(b.start)),[data.bookings,memberId])
 const now=Date.now()
 const filtered=sessions.filter(item=>filter==='Upcoming'?item.status==='Booked'&&new Date(item.start).getTime()>=now:filter==='Completed'?item.status==='Completed':filter==='Cancelled'?item.status==='Cancelled':true)
 return <div className="page-content feature-page calendar-page">
  <div className="page-intro"><div><span className="eyebrow">MAKE SPACE FOR LEARNING</span><h1>Your <em>calendar.</em></h1><p>All the sessions you’ve booked and taught, in one calm place.</p></div><div className="intro-stat"><b>{sessions.filter(item=>item.status==='Booked').length}</b><span>BOOKED SESSIONS</span></div></div>
  <section className="calendar-summary"><div className="calendar-summary-icon"><CalendarDays size={20}/></div><div><b>Sessions are planned peer time—not a video call.</b><p>Use a learning room for objectives, notes, and resource links. Your mentor can mark teaching sessions complete after they begin.</p></div></section>
  <div className="calendar-tabs" role="tablist" aria-label="Filter sessions">{['Upcoming','All sessions','Completed','Cancelled'].map(value=><button key={value} className={filter===value?'selected':''} role="tab" aria-selected={filter===value} onClick={()=>setFilter(value)}>{value}</button>)}</div>
  {filtered.length?<div className="calendar-agenda">{filtered.map(booking=>{
   const offer=data.offers.find(item=>item.id===booking.offerId)
   const isLearner=booking.learnerId===memberId
   const peerId=isLearner?booking.mentorId:booking.learnerId
   const peer=data.members.find(item=>item.id===peerId)
   const canOpen=booking.status==='Booked'||booking.status==='Completed'
   return <article className="calendar-event" key={booking.id}><div className="calendar-event-date"><b>{new Date(booking.start).getDate()}</b><span>{new Date(booking.start).toLocaleDateString([],{month:'short'})}</span></div><div className="calendar-event-body"><div className="calendar-event-heading"><span className="eyebrow">{isLearner?'LEARNING SESSION':'TEACHING SESSION'}</span><span className={`status-badge ${booking.status.toLowerCase()}`}>{booking.status}</span></div><h2>{offer?.title||'Session'}</h2><div className="calendar-event-meta"><span><Avatar member={peer} size="xs"/>{data.profiles[peerId]?.name||peer?.name}</span><span><Clock3 size={14}/>{moneyTime(booking.start)}</span><span>{offer?.duration} min · {booking.cost} credits</span></div></div>{canOpen&&<button className="btn btn-ghost btn-sm" onClick={()=>setRoomBooking(booking)}>Open learning room <ExternalLink size={13}/></button>}</article>
  })}</div>:<div className="panel"><EmptyState title={filter==='Upcoming'?'No upcoming sessions yet':'Nothing in this view yet'} description={filter==='Upcoming'?'When you book or teach a peer session, it will appear here.':'Your session history will be organized here as you learn and teach.'} action={filter==='Upcoming'?'Explore skills':undefined} onAction={()=>setPage('Marketplace')}/></div>}
  <p className="local-note">Calendar entries come from your saved SkillSwap bookings. Automatic device reminders are not enabled in this demo.</p>
  {roomBooking&&<SessionRoom booking={roomBooking} onClose={()=>setRoomBooking(null)}/>}
 </div>
}
