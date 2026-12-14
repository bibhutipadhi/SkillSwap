import React,{useMemo,useState} from 'react'
import {ArrowUpRight,BookOpen,Search,UsersRound,FileText} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {Avatar} from './Primitives'

export default function GlobalSearch({onClose,onSearchSkill,onSearchCommunity,onOpenProfile}) {
 const {data,memberId}=useApp()
 const [query,setQuery]=useState('')
 const normalized=query.trim().toLowerCase()
 const results=useMemo(()=>{
  const skills=data.offers.filter(offer=>offer.mentorId!==memberId&&`${offer.title} ${offer.category} ${data.members.find(person=>person.id===offer.mentorId)?.name}`.toLowerCase().includes(normalized)).slice(0,4)
  const people=data.members.filter(person=>person.id!==memberId&&data.preferences?.[person.id]?.privacy?.discoverable!==false&&`${data.profiles[person.id]?.name||person.name} ${data.profiles[person.id]?.interests?.join(' ')} ${person.skills.join(' ')}`.toLowerCase().includes(normalized)).slice(0,3)
  const posts=data.communityPosts.filter(post=>`${post.content} ${post.type} ${post.resourceUrl||''}`.toLowerCase().includes(normalized)).slice(0,3)
  return {skills,people,posts}
 },[data,memberId,normalized])
 const total=results.skills.length+results.people.length+results.posts.length
 return <div className="search-overlay" onMouseDown={event=>event.target===event.currentTarget&&onClose()}><section className="global-search-dialog" role="dialog" aria-modal="true" aria-labelledby="global-search-title">
  <div className="global-search-heading"><div><span className="eyebrow">DISCOVER YOUR NEXT STEP</span><h2 id="global-search-title">Search SkillSwap</h2></div><button className="icon-btn" onClick={onClose} aria-label="Close search">×</button></div>
  <label className="global-search-input"><Search size={18}/><input autoFocus value={query} onChange={event=>setQuery(event.target.value)} placeholder="Skills, students, mentors, posts, resources…" aria-label="Search all SkillSwap content"/></label>
  <div className="global-search-results">
   {!normalized?<div className="search-hint"><BookOpen size={17}/><span>Search across peer-taught skills, student profiles, and community resources.</span></div>:!total?<div className="search-hint"><Search size={17}/><span>No matches yet. Try a skill, category, or student name.</span></div>:<>
    {results.skills.length>0&&<div className="search-result-group"><span>SKILLS & MENTORS</span>{results.skills.map(offer=>{const mentor=data.members.find(person=>person.id===offer.mentorId);return <button key={offer.id} className="search-result" onClick={()=>onSearchSkill(offer.title)}><span className="search-result-icon"><BookOpen size={16}/></span><span><b>{offer.title}</b><small>{offer.category} · with {mentor?.name} · {offer.cost} credits</small></span><ArrowUpRight size={15}/></button>})}</div>}
    {results.people.length>0&&<div className="search-result-group"><span>STUDENTS</span>{results.people.map(person=><button key={person.id} className="search-result" onClick={()=>onOpenProfile(person.id)}><Avatar member={person} size="sm"/><span><b>{data.profiles[person.id]?.name||person.name}</b><small>{person.skills.slice(0,2).join(' · ')}</small></span><ArrowUpRight size={15}/></button>)}</div>}
    {results.posts.length>0&&<div className="search-result-group"><span>COMMUNITY POSTS & RESOURCES</span>{results.posts.map(post=><button key={post.id} className="search-result" onClick={()=>onSearchCommunity(query)}><span className="search-result-icon">{post.type==='resource'?<FileText size={16}/>:<UsersRound size={16}/>}</span><span><b>{post.type==='resource'?'Shared resource':post.type==='question'?'Community question':'Community post'}</b><small>{post.content}</small></span><ArrowUpRight size={15}/></button>)}</div>}
   </>}
  </div>
  <div className="search-disclaimer">Search results use demo content stored in this browser.</div>
 </section></div>
}
