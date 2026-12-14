import React from 'react'
import {ArrowUpRight,CalendarCheck,CheckCircle2,Coins,Compass,GraduationCap,Wallet} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {Avatar,EmptyState,OfferCard,RecentTransaction,StatCard} from '../components/Primitives'
import {balanceOf,moneyTime} from '../utils/logic'

export default function Dashboard({setPage,onBook}) {
 const {data,memberId}=useApp()
 const member=data.members.find(item=>item.id===memberId)
 const profile=data.profiles[memberId]
 const sessions=data.bookings.filter(item=>item.learnerId===memberId||item.mentorId===memberId)
 const active=sessions.filter(item=>item.status==='Booked')
 const completed=sessions.filter(item=>item.status==='Completed')
 const upcoming=active.filter(item=>new Date(item.start)>new Date()).sort((a,b)=>new Date(a.start)-new Date(b.start)).slice(0,3)
 const transactions=data.transactions.filter(item=>item.memberId===memberId).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,4)
 const profileTerms=[...(profile?.interests||[]),...(profile?.skillsToLearn||[]),...(member?.skills||[])].flatMap(value=>value.toLowerCase().split(/\s+/).filter(word=>word.length>2))
 const preferredCategories=new Set(data.offers.filter(offer=>profileTerms.some(term=>`${offer.title} ${offer.category}`.toLowerCase().includes(term))).map(offer=>offer.category))
 const recommendations=data.offers.filter(offer=>offer.mentorId!==memberId).sort((a,b)=>{
  const categoryMatch=Number(preferredCategories.has(b.category))-Number(preferredCategories.has(a.category))
  const levelMatch=Number(b.level===profile?.experienceLevel)-Number(a.level===profile?.experienceLevel)
  return categoryMatch||levelMatch||b.rating-a.rating
 }).slice(0,3)
 const greeting=new Date().getHours()<12?'Good morning':new Date().getHours()<18?'Good afternoon':'Good evening'
 const displayName=profile?.name||member?.name||'Learner'

 return <div className="page-content dashboard-page">
  <section className="welcome-banner">
   <div className="welcome-copy">
    <span className="eyebrow">WELCOME TO SKILLSWAP</span>
    <h1>{greeting}, {displayName.split(' ')[0]}!</h1>
    <p>Learn something new. Share what you know.</p>
    <div className="roll-badge"><span>Exam Roll Number</span><b>2601010013</b></div>
    <div className="welcome-actions">
     <button className="btn btn-primary" onClick={()=>setPage('Marketplace')}>Explore Skills <ArrowUpRight size={15}/></button>
     <button className="btn btn-secondary" onClick={()=>setPage('Mentor Desk')}><GraduationCap size={15}/> Teach a Skill</button>
     <button className="btn btn-ghost" onClick={()=>setPage('Wallet')}><Wallet size={15}/> View Wallet</button>
    </div>
   </div>
  </section>

  <div className="section-heading"><div><span className="eyebrow">YOUR LEARNING AT A GLANCE</span><h2>Dashboard</h2></div></div>
  <div className="stats-grid">
   <StatCard label="Current Credits" value={balanceOf(data,memberId)} sub="Available to book sessions" icon={Coins}/>
   <StatCard label="Skills Available" value={data.offers.filter(offer=>offer.mentorId!==memberId).length} sub="Peer-led opportunities" icon={Compass} accent="blue"/>
   <StatCard label="Active Sessions" value={active.length} sub="Booked and upcoming" icon={CalendarCheck} accent="orange"/>
   <StatCard label="Completed Sessions" value={completed.length} sub="Learning and teaching" icon={CheckCircle2} accent="green"/>
  </div>

  <div className="dashboard-grid dashboard-core-grid">
   <section className="panel">
    <div className="panel-heading"><div><h3>Upcoming Sessions</h3><p>Your next booked learning and teaching time.</p></div><button className="text-link" onClick={()=>setPage('My Sessions')}>My Sessions <ArrowUpRight size={14}/></button></div>
    {upcoming.length?upcoming.map(booking=>{
     const offer=data.offers.find(item=>item.id===booking.offerId)
     const peerId=booking.learnerId===memberId?booking.mentorId:booking.learnerId
     const peer=data.members.find(item=>item.id===peerId)
     return <div className="upcoming-row" key={booking.id}><div className="date-tile"><b>{new Date(booking.start).getDate()}</b><span>{new Date(booking.start).toLocaleDateString([],{month:'short'})}</span></div><div className="upcoming-info"><b>{offer?.title||'Learning session'}</b><span>{booking.learnerId===memberId?'Mentor':'Learner'}: {data.profiles[peerId]?.name||peer?.name} · {moneyTime(booking.start)}</span><small>{offer?.duration} minutes · {booking.cost} credits</small></div><span className="status-badge booked">Booked</span></div>
    }):<EmptyState title="No upcoming sessions" description="Explore the marketplace and book a time that works for you." action="Explore Skills" onAction={()=>setPage('Marketplace')}/>}
   </section>
   <section className="panel">
    <div className="panel-heading"><div><h3>Recent Activity</h3><p>Your latest wallet transactions.</p></div><button className="text-link" onClick={()=>setPage('Wallet')}>Open Wallet <ArrowUpRight size={14}/></button></div>
    {transactions.length?transactions.map(transaction=><RecentTransaction key={transaction.id} tx={transaction}/>):<EmptyState title="No recent activity" description="Bookings, refunds, and teaching earnings will appear here."/>}
   </section>
  </div>

  <section className="panel popular-panel"><div className="panel-heading"><div><span className="eyebrow">A GOOD PLACE TO START</span><h3>Recommended Skills</h3><p>Suggestions based on your interests and experience level.</p></div><button className="text-link" onClick={()=>setPage('Marketplace')}>Browse all skills <ArrowUpRight size={14}/></button></div><div className="offer-grid compact">{recommendations.map(offer=><OfferCard key={offer.id} offer={offer} onBook={onBook} actionLabel="View Details"/>)}</div></section>
 </div>
}
