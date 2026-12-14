import React,{useEffect,useMemo,useState} from 'react'
import {MessageCircle,Send,ShieldCheck} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {Avatar,EmptyState} from '../components/Primitives'

export default function Messages() {
 const {data,memberId,actions}=useApp()
 const peers=data.members.filter(person=>person.id!==memberId)
 const [selectedId,setSelectedId]=useState(peers[0]?.id||'')
 const [content,setContent]=useState('')
 const [peerQuery,setPeerQuery]=useState('')
 useEffect(()=>{if(selectedId===memberId||!data.members.some(person=>person.id===selectedId))setSelectedId(peers[0]?.id||'')},[memberId,peers,selectedId,data.members])
 const visiblePeers=useMemo(()=>peers.filter(person=>`${data.profiles[person.id]?.name||person.name} ${person.skills.join(' ')}`.toLowerCase().includes(peerQuery.toLowerCase())),[peers,peerQuery,data.profiles])
 const selected=data.members.find(person=>person.id===selectedId)
 const messages=data.messages.filter(message=>(message.senderId===memberId&&message.recipientId===selectedId)||(message.senderId===selectedId&&message.recipientId===memberId)).sort((a,b)=>new Date(a.createdAt)-new Date(b.createdAt))
 const send=event=>{event.preventDefault();const result=actions.sendMessage(selectedId,content);if(result)setContent('')}
 return <div className="page-content feature-page messages-page">
  <div className="page-intro"><div><span className="eyebrow">LEARNING HAPPENS BETWEEN PEOPLE</span><h1>Messages.</h1><p>Keep a note for a fellow learner or mentor in your local demo inbox.</p></div></div>
  <div className="local-message-notice"><ShieldCheck size={16}/> Demo messaging is stored only in this browser. Messages are not delivered to another person.</div>
  <section className="message-workspace">
   <aside className="panel conversation-list"><div className="panel-heading"><div><h2>Your learning circle</h2><p>Choose a demo student</p></div><MessageCircle size={17}/></div><label className="search-box"><input aria-label="Search students" placeholder="Find a student…" value={peerQuery} onChange={event=>setPeerQuery(event.target.value)}/></label>
    {visiblePeers.map(person=><button key={person.id} className={`conversation-person ${selectedId===person.id?'selected':''}`} onClick={()=>setSelectedId(person.id)}><Avatar member={person}/><span><b>{data.profiles[person.id]?.name||person.name}</b><small>{person.skills.slice(0,2).join(' · ')}</small></span></button>)}
   </aside>
   <section className="panel conversation-panel">{selected?<><header className="conversation-header"><Avatar member={selected}/><div><b>{data.profiles[selected.id]?.name||selected.name}</b><small>Peer learner · local demo</small></div></header>
    <div className="message-thread">{messages.length?messages.map(message=><article className={`message-bubble ${message.senderId===memberId?'sent':''}`} key={message.id}><p>{message.content}</p><small>{new Date(message.createdAt).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</small></article>):<EmptyState title="A fresh conversation" description="Write a note to keep in your local demo history. It will not reach the selected student."/>}</div>
    <form className="message-compose" onSubmit={send}><label className="sr-only" htmlFor="message-content">Write a message</label><textarea id="message-content" rows="2" maxLength={500} placeholder="Write a thoughtful note…" value={content} onChange={event=>setContent(event.target.value)}/><button className="btn btn-primary" type="submit" disabled={!content.trim()}><Send size={15}/> Save note</button></form>
   </>:<EmptyState title="Choose a learner" description="Select a peer to view or write a local demo message."/>}</section>
  </section>
 </div>
}
