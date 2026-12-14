import React from 'react'
import {ArrowDownLeft,ArrowUpRight,BookOpen,GraduationCap,TrendingDown,TrendingUp,Wallet as WalletIcon} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {balanceOf,totalsOf,moneyTime} from '../utils/logic'
import {StatCard,EmptyState} from '../components/Primitives'

export default function WalletPage({setPage}) {
 const {data,memberId}=useApp()
 const balance=balanceOf(data,memberId),totals=totalsOf(data,memberId)
 const tx=[...data.transactions].filter(item=>item.memberId===memberId).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt))
 const weekStart=new Date()
 weekStart.setHours(0,0,0,0)
 weekStart.setDate(weekStart.getDate()-6)
 const weekActivity=Array.from({length:7},(_,index)=>{
  const day=new Date(weekStart)
  day.setDate(day.getDate()+index)
  const movements=tx.filter(item=>{
   const date=new Date(item.createdAt)
   return date.getFullYear()===day.getFullYear()&&date.getMonth()===day.getMonth()&&date.getDate()===day.getDate()
  })
  return {day,earned:movements.filter(item=>item.amount>0).reduce((sum,item)=>sum+item.amount,0),spent:movements.filter(item=>item.amount<0).reduce((sum,item)=>sum+Math.abs(item.amount),0)}
 })
 const maxMovement=Math.max(1,...weekActivity.map(day=>day.earned+day.spent))
 return <div className="page-content wallet-page">
  <div className="page-intro"><div><span className="eyebrow">YOUR TIME ECONOMY</span><h1>Credit <em>wallet.</em></h1><p>Your credits make learning a two-way street. Spend them to learn; earn them when you teach.</p></div></div>
  <div className="wallet-hero"><div><span className="eyebrow">AVAILABLE BALANCE</span><div className="big-balance">{balance}<small>credits</small></div><p>Your learning power, ready when you are.</p></div><div className="wallet-symbol"><WalletIcon size={54}/><span>SHARE KNOWLEDGE · EARN CREDITS</span></div><div className="wallet-foot"><span>Starting credits <b>{data.members.find(member=>member.id===memberId)?.startingCredits ?? 10}</b></span><span>Ledger entries <b>{tx.length}</b></span></div></div>
  <div className="stats-grid three"><StatCard label="Total earned" value={totals.earned} sub="From completed sessions" icon={TrendingUp} accent="green"/><StatCard label="Total spent" value={totals.spent} sub="On session bookings" icon={TrendingDown} accent="orange"/><StatCard label="Refunded" value={totals.refunded} sub="From cancellations" icon={ArrowDownLeft} accent="blue"/></div>
  <div className="dashboard-grid wallet-insights">
   <section className="panel wallet-activity"><div className="panel-heading"><div><h3>Credit activity</h3><p>Your earned and spent credits over the last 7 days.</p></div><span className="activity-legend"><i/> Earned <i className="spent-dot"/> Spent</span></div>
    <div className="wallet-chart" role="img" aria-label="Credit activity over the last seven days">{weekActivity.map(({day,earned,spent})=><div className="wallet-chart-day" key={day.toISOString()}><div className="wallet-chart-track"><span className="earned-bar" style={{height:`${earned?Math.max(10,earned/maxMovement*100):3}%`}}/><span className="spent-bar" style={{height:`${spent?Math.max(10,spent/maxMovement*100):3}%`}}/></div><b>{day.toLocaleDateString([],{weekday:'short'})}</b></div>)}</div>
   </section>
   <section className="panel credit-guide"><div className="panel-heading"><div><span className="eyebrow">A FAIR EXCHANGE</span><h3>How credits work</h3><p>Clear terms, no money changing hands.</p></div></div>
    <div className="credit-step"><span className="credit-step-icon learn"><BookOpen size={16}/></span><div><b>Book a session</b><small>The listed credits are reserved from your balance.</small></div></div>
    <div className="credit-step"><span className="credit-step-icon teach"><GraduationCap size={16}/></span><div><b>Teach a skill</b><small>Credits move to your wallet when you complete the lesson.</small></div></div>
    <div className="credit-guide-actions"><button className="btn btn-ghost btn-sm" onClick={()=>setPage('Marketplace')}>Find a skill <ArrowUpRight size={14}/></button><button className="btn btn-primary btn-sm" onClick={()=>setPage('Mentor Desk')}>Teach a skill <ArrowUpRight size={14}/></button></div>
   </section>
  </div>
  <section className="panel ledger-panel"><div className="panel-heading"><div><h3>Transaction ledger</h3><p>A transparent record of every credit movement</p></div><span className="ledger-count">{tx.length} RECORDS</span></div>{tx.length?<div className="ledger-table"><div className="ledger-head"><span>TRANSACTION</span><span>TYPE</span><span>DATE</span><span>AMOUNT</span></div>{tx.map(item=><div className="ledger-row" key={item.id}><div><b>{item.description}</b><small>{item.id}</small></div><span className={`type-pill ${item.type.toLowerCase()}`}>{item.type}</span><span>{moneyTime(item.createdAt)}</span><strong className={item.amount>0?'positive':'negative'}>{item.amount>0?'+':''}{item.amount} cr</strong></div>)}</div>:<EmptyState title="No transactions yet" description="Book a session or complete a teaching session to start your ledger."/>}</section>
 </div>
}
