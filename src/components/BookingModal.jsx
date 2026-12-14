import React,{useState} from 'react'
import {X,CalendarClock,Coins} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {Avatar} from './Primitives'
import {balanceOf,moneyTime} from '../utils/logic'

export default function BookingModal({offer,onClose}) {
 const {data,memberId,actions}=useApp()
 const [slotId,setSlotId]=useState('')
 const mentor=data.members.find(m=>m.id===offer.mentorId)
 const slots=offer.slots.filter(s=>!s.bookedBy && new Date(s.start)>new Date())
 const balance=balanceOf(data,memberId)
 const submit=()=>{if(!slotId)return;const result=actions.book(offer.id,slotId);if(result)onClose()}
 return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
  <div className="modal-head"><div><span className="eyebrow">BOOK A LEARNING SESSION</span><h2 id="booking-title">{offer.title}</h2></div><button className="icon-btn" aria-label="Close booking dialog" onClick={onClose}><X/></button></div>
  <div className="modal-mentor"><Avatar member={mentor}/><div><b>{mentor.name}</b><span>{offer.level} · {offer.duration} minutes</span></div><strong>{offer.cost} credits</strong></div>
  <label className="field-label">Choose an available time</label>
  <div className="slot-list">{slots.map(s=><button type="button" key={s.id} className={`slot-option ${slotId===s.id?'selected':''}`} aria-pressed={slotId===s.id} onClick={()=>setSlotId(s.id)}><CalendarClock size={17}/><span>{moneyTime(s.start)}</span><i>{new Date(s.end).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</i></button>)}</div>
  {!slots.length&&<p className="form-error">No future slots available for this offer.</p>}
  <div className="booking-summary"><span>Wallet balance</span><b>{balance} credits</b><span>After booking</span><b>{balance-offer.cost} credits</b></div>
  {balance<offer.cost&&<p className="form-error">Insufficient credits. You need {offer.cost-balance} more.</p>}
  <div className="modal-actions"><button className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!slotId||balance<offer.cost} onClick={submit}>Confirm booking <Coins size={16}/></button></div>
 </div></div>
}
