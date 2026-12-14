import React,{useEffect,useMemo,useState} from 'react'
import {ArrowUpRight,Bookmark,Flag,Heart,MessageCircle,Plus,Search,Send,ShieldCheck,UsersRound} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {Avatar,EmptyState} from '../components/Primitives'

const postLabels={reflection:'Learning reflection',question:'Question for peers',resource:'Shared resource',achievement:'Learning win'}

export default function Community({initialQuery=''}) {
 const {data,memberId,actions}=useApp()
 const [query,setQuery]=useState(initialQuery)
 const [kind,setKind]=useState('all')
 const [followingOnly,setFollowingOnly]=useState(false)
 const [showComposer,setShowComposer]=useState(false)
 const [form,setForm]=useState({type:'reflection',content:'',resourceUrl:''})
 const [comments,setComments]=useState({})
 useEffect(()=>setQuery(initialQuery),[initialQuery])
 const follows=data.follows?.[memberId]||[]
 const posts=useMemo(()=>data.communityPosts.filter(post=>{
  const author=data.members.find(item=>item.id===post.memberId)
  const matches=`${post.content} ${post.type} ${post.resourceUrl||''} ${data.profiles[post.memberId]?.name||author?.name||''}`.toLowerCase().includes(query.toLowerCase())
  return matches&&(kind==='all'||post.type===kind)&&(!followingOnly||follows.includes(post.memberId)||post.memberId===memberId)
 }).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)),[data,query,kind,followingOnly,follows,memberId])
 const submitPost=event=>{
  event.preventDefault()
  const result=actions.createPost(form)
  if(result){setForm({type:'reflection',content:'',resourceUrl:''});setShowComposer(false)}
 }
 return <div className="page-content feature-page community-page">
  <div className="page-intro"><div><span className="eyebrow">LEARNERS MAKE A COMMUNITY</span><h1>Learn out <em>loud.</em></h1><p>Share a small win, ask a good question, or pass along something useful.</p></div><button className="btn btn-primary" onClick={()=>setShowComposer(value=>!value)}><Plus size={16}/> Share with peers</button></div>
  <section className="community-banner"><div className="community-banner-icon"><UsersRound size={22}/></div><div><b>Curiosity is better when it’s shared.</b><p>This is a browser-local demo feed. Posts and reactions stay on this device—there is no live social network or moderation service.</p></div><span className="demo-label">LOCAL DEMO</span></section>
  {showComposer&&<form className="panel community-composer" onSubmit={submitPost}><div className="panel-heading"><div><h2>What would you like to share?</h2><p>A useful question or small learning note is always welcome.</p></div><button className="text-link" type="button" onClick={()=>setShowComposer(false)}>Close ×</button></div>
   <label>Post type<select value={form.type} onChange={event=>setForm(value=>({...value,type:event.target.value}))}>{Object.entries(postLabels).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
   <label>Your post<textarea required maxLength={600} rows="4" placeholder="Share a question, idea, learning win, or resource…" value={form.content} onChange={event=>setForm(value=>({...value,content:event.target.value}))}/><small>{form.content.length} / 600</small></label>
   {form.type==='resource'&&<label>Resource link (optional)<input type="url" maxLength="300" placeholder="https://…" value={form.resourceUrl} onChange={event=>setForm(value=>({...value,resourceUrl:event.target.value}))}/></label>}
   <div className="form-actions"><span className="muted-note">Be kind. Keep personal information private.</span><button className="btn btn-primary" type="submit">Post to the demo feed <Send size={14}/></button></div>
  </form>}
  <div className="community-toolbar"><label className="search-box"><Search size={16}/><input aria-label="Search community posts" placeholder="Search conversations and resources" value={query} onChange={event=>setQuery(event.target.value)}/></label><div className="community-filters">{['all','question','resource','achievement','reflection'].map(value=><button key={value} className={kind===value?'selected':''} aria-pressed={kind===value} onClick={()=>setKind(value)}>{value==='all'?'All posts':postLabels[value]}</button>)}</div><button className={`saved-filter ${followingOnly?'selected':''}`} aria-pressed={followingOnly} onClick={()=>setFollowingOnly(value=>!value)}><Bookmark size={14}/> Following</button></div>
  <div className="community-feed-layout"><div className="community-feed">
   {posts.length?posts.map(post=>{
    const author=data.members.find(person=>person.id===post.memberId)
    const liked=(post.likes||[]).includes(memberId)
    const alreadyReported=data.reports.some(report=>report.postId===post.id&&report.memberId===memberId)
    const isFollowing=follows.includes(post.memberId)
    return <article className="panel community-post" key={post.id}>
     <div className="post-author"><Avatar member={author}/><div><b>{data.profiles[post.memberId]?.name||author?.name}</b><small>{new Date(post.createdAt).toLocaleDateString([],{month:'short',day:'numeric'})} · {postLabels[post.type]||'Community post'}{post.sample?' · Sample':''}</small></div>{post.memberId!==memberId&&<button className={`follow-button ${isFollowing?'following':''}`} onClick={()=>actions.toggleFollow(post.memberId)}>{isFollowing?'Following':'Follow'}</button>}</div>
     <p className="post-content">{post.content}</p>
     {post.resourceUrl&&<a className="post-resource" href={post.resourceUrl} target="_blank" rel="noreferrer"><Bookmark size={14}/>{post.resourceUrl}<ArrowUpRight size={13}/></a>}
     {post.sample&&<span className="sample-post-label">Example content · demo profile</span>}
     {(post.comments||[]).length>0&&<div className="post-comments">{post.comments.map(comment=><div className="post-comment" key={comment.id}><Avatar member={data.members.find(person=>person.id===comment.memberId)} size="xs"/><span><b>{data.profiles[comment.memberId]?.name||data.members.find(person=>person.id===comment.memberId)?.name}</b> {comment.content}</span></div>)}</div>}
     <div className="post-actions"><button className={liked?'liked':''} aria-pressed={liked} onClick={()=>actions.togglePostLike(post.id)}><Heart size={15} fill={liked?'currentColor':'none'}/> {post.likes?.length||0} {post.likes?.length===1?'appreciation':'appreciations'}</button><span><MessageCircle size={15}/> {(post.comments||[]).length} replies</span><button className="post-report" disabled={alreadyReported} onClick={()=>actions.reportPost(post.id)}><Flag size={14}/>{alreadyReported?'Flagged':'Report'}</button></div>
     <form className="comment-form" onSubmit={event=>{event.preventDefault();const result=actions.addPostComment(post.id,comments[post.id]);if(result)setComments(values=>({...values,[post.id]:''}))}}><input aria-label={`Reply to ${data.profiles[post.memberId]?.name||author?.name}`} placeholder="Add a thoughtful reply…" maxLength={300} value={comments[post.id]||''} onChange={event=>setComments(values=>({...values,[post.id]:event.target.value}))}/><button type="submit" disabled={!comments[post.id]?.trim()} aria-label="Send reply"><Send size={15}/></button></form>
    </article>
   }):<div className="panel"><EmptyState title={followingOnly?'Your circle is quiet for now':'No posts found'} description={followingOnly?'Follow a learner to see their posts here.':'Start a conversation or change your filters.'} action={followingOnly?'Show all posts':'Write a post'} onAction={()=>followingOnly?setFollowingOnly(false):setShowComposer(true)}/></div>}
  </div>
  <aside className="panel community-guidelines"><div className="guideline-icon"><ShieldCheck size={19}/></div><span className="eyebrow">OUR COMMUNITY PROMISE</span><h2>Make room for every learner.</h2><ul><li>Be generous with feedback; everyone starts somewhere.</li><li>Share resources you have permission to share.</li><li>Keep private details and contact information off the feed.</li><li>Use Report to flag a concern in this local demo.</li></ul><p>Reports are recorded only in this browser and are not sent to a moderation team.</p></aside></div>
 </div>
}
