import React,{useState} from 'react'
import {Check,ExternalLink,Link2,NotebookPen,X} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {Avatar} from './Primitives'
import {moneyTime} from '../utils/logic'

const objectives=['Set an intention for this session','Practice one useful concept','Write down a next step']

export default function SessionRoom({booking,onClose}) {
 const {data,memberId,actions}=useApp()
 const offer=data.offers.find(item=>item.id===booking.offerId)
 const otherId=booking.learnerId===memberId?booking.mentorId:booking.learnerId
 const other=data.members.find(person=>person.id===otherId)
 const room=data.rooms[booking.id]||{notes:'',checklist:[],resources:[]}
 const [notes,setNotes]=useState(room.notes||'')
 const [resourceUrl,setResourceUrl]=useState('')
 const completed=(room.checklist||[]).filter(Boolean).length
 return <div className="modal-backdrop" onMouseDown={event=>event.target===event.currentTarget&&onClose()}><section className="session-room-modal" role="dialog" aria-modal="true" aria-labelledby="room-title">
  <header className="room-header"><div><span className="eyebrow">YOUR PEER LEARNING ROOM</span><h2 id="room-title">{offer?.title||'Learning session'}</h2></div><button className="icon-btn" aria-label="Close learning room" onClick={onClose}><X size={17}/></button></header>
  <div className="room-session-meta"><Avatar member={other} size="sm"/><span><b>{data.profiles[otherId]?.name||other?.name}</b><small>{moneyTime(booking.start)} · {offer?.duration} minutes · {booking.cost} credits</small></span><span className={`status-badge ${booking.status.toLowerCase()}`}>{booking.status}</span></div>
  <div className="room-local-note"><NotebookPen size={15}/> A shared planning space saved in this browser. It does not provide video or live calling.</div>
  <div className="room-content-grid"><section className="room-objectives"><div className="panel-heading"><div><h3>Session checklist</h3><p>Choose a small intention for your time together.</p></div><span>{completed}/{objectives.length}</span></div>{objectives.map((objective,index)=><button key={objective} className={`room-objective ${(room.checklist||[])[index]?'done':''}`} aria-pressed={Boolean((room.checklist||[])[index])} onClick={()=>actions.toggleRoomMilestone(booking.id,index)}><span>{(room.checklist||[])[index]?<Check size={14}/>:index+1}</span>{objective}</button>)}</section>
   <section className="room-notes"><label htmlFor="room-notes">Shared notes <small>Saved when you leave this field</small></label><textarea id="room-notes" rows="7" placeholder="Capture a useful idea or your next step…" value={notes} onChange={event=>setNotes(event.target.value)} onBlur={()=>actions.updateRoom(booking.id,{notes})}/></section></div>
  <section className="room-resources"><div className="panel-heading"><div><h3>Helpful resources</h3><p>Share links you both want to keep.</p></div></div>{(room.resources||[]).map(resource=><a href={resource.url} key={resource.id} target="_blank" rel="noreferrer"><Link2 size={14}/>{resource.url}<ExternalLink size={12}/></a>)}<form onSubmit={event=>{event.preventDefault();const result=actions.addRoomResource(booking.id,resourceUrl);if(result)setResourceUrl('')}}><label className="sr-only" htmlFor="room-resource">Resource URL</label><input id="room-resource" type="url" required placeholder="https://…" value={resourceUrl} onChange={event=>setResourceUrl(event.target.value)}/><button className="btn btn-ghost btn-sm" type="submit">Add link <Link2 size={13}/></button></form></section>
  <footer className="room-footer"><span>Only participants using this browser can see saved room notes.</span><button className="btn btn-primary btn-sm" onClick={onClose}>Done for now</button></footer>
 </section></div>
}
