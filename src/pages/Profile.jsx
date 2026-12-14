import React,{useEffect,useMemo,useState} from 'react'
import {ArrowUpRight,BookOpen,Edit3,GraduationCap,MapPin,Save,Star,Trophy,UsersRound,X} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {Avatar,EmptyState} from '../components/Primitives'
import StudentProfileFooter from '../components/StudentProfileFooter'
import {achievementBadges,learningStats} from '../utils/learning'

const splitList=value=>value.split(',').map(item=>item.trim()).filter(Boolean)

const resizeProfilePhoto=file=>new Promise((resolve,reject)=>{
 if(!file.type.startsWith('image/'))return reject(new Error('Choose a JPG, PNG, or other image file.'))
 if(file.size>5*1024*1024)return reject(new Error('Choose a photo smaller than 5 MB.'))
 const reader=new FileReader()
 reader.onerror=()=>reject(new Error('Could not read that photo.'))
 reader.onload=()=>{
  const image=new Image()
  image.onerror=()=>reject(new Error('That photo could not be opened.'))
  image.onload=()=>{
   const size=512
   const scale=Math.min(size/image.width,size/image.height)
   const width=Math.max(1,Math.round(image.width*scale))
   const height=Math.max(1,Math.round(image.height*scale))
   const canvas=document.createElement('canvas')
   canvas.width=size
   canvas.height=size
   const context=canvas.getContext('2d')
   context.fillStyle='#ffffff'
   context.fillRect(0,0,size,size)
   context.drawImage(image,(size-width)/2,(size-height)/2,width,height)
   resolve(canvas.toDataURL('image/jpeg',0.82))
  }
  image.src=reader.result
 }
 reader.readAsDataURL(file)
})

export default function Profile({setPage}) {
 const {data,memberId,actions}=useApp()
 const member=data.members.find(item=>item.id===memberId)
 const profile=data.profiles[memberId]||{name:member.name,bio:'',interests:[],skillsToTeach:member.skills,skillsToLearn:[],experienceLevel:'Beginner',learningGoal:''}
 const [editing,setEditing]=useState(false)
 const [form,setForm]=useState(null)
 const [photoError,setPhotoError]=useState('')
 const stats=learningStats(data,memberId)
 const badges=achievementBadges(stats,data.communityPosts.filter(post=>post.memberId===memberId).length).filter(badge=>badge.earned)
 const showStats=data.preferences?.[memberId]?.privacy?.showStats!==false
 const completeness=useMemo(()=>[profile.name,profile.bio,profile.interests?.length,profile.skillsToTeach?.length,profile.skillsToLearn?.length,profile.learningGoal].filter(Boolean).length/6*100,[profile])
 useEffect(()=>{if(editing)setForm({...profile,interests:profile.interests.join(', '),skillsToTeach:profile.skillsToTeach.join(', '),skillsToLearn:profile.skillsToLearn.join(', ')})},[editing,memberId])
 const save=event=>{
  event.preventDefault()
  const result=actions.updateProfile({...form,interests:splitList(form.interests),skillsToTeach:splitList(form.skillsToTeach),skillsToLearn:splitList(form.skillsToLearn)})
  if(result!==null)setEditing(false)
 }
  const changePhoto=async event=>{
   const file=event.target.files?.[0]
   if(!file)return
   setPhotoError('')
   try{
    const photo=await resizeProfilePhoto(file)
    setForm(value=>({...value,photo}))
   }catch(error){
    setPhotoError(error.message)
   }finally{
    event.target.value=''
   }
  }
 return <div className="page-content feature-page profile-page">
  <div className="page-intro"><div><span className="eyebrow">YOUR STORY, YOUR SKILLS</span><h1>Learning <em>profile.</em></h1><p>A place for other learners to see what you’re curious about and what you can share.</p></div><button className="btn btn-primary" onClick={()=>setEditing(value=>!value)}>{editing?<X size={15}/>:<Edit3 size={15}/>} {editing?'Cancel editing':'Edit profile'}</button></div>
  {editing&&form&&<form className="panel profile-edit-form" onSubmit={save}><div className="panel-heading"><div><h2>Make this profile yours</h2><p>Changes are saved in this browser.</p></div><button className="icon-btn" type="button" aria-label="Close profile editor" onClick={()=>setEditing(false)}><X size={16}/></button></div>
    <div className="profile-photo-editor"><Avatar member={{...member,photo:form.photo}} size="profile"/><div><b>Profile photo</b><p>Choose a JPG or PNG up to 5 MB. It will be resized and saved privately in this browser.</p><div className="profile-photo-actions"><label className="btn btn-secondary btn-sm profile-photo-upload">Choose photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={changePhoto}/></label>{form.photo&&<button type="button" className="text-link" onClick={()=>setForm(value=>({...value,photo:''}))}>Remove photo</button>}</div>{photoError&&<small className="form-error">{photoError}</small>}</div></div>
   <div className="goal-form-grid"><label>Display name<input required maxLength={40} value={form.name} onChange={event=>setForm(value=>({...value,name:event.target.value}))}/></label><label>Experience level<select value={form.experienceLevel} onChange={event=>setForm(value=>({...value,experienceLevel:event.target.value}))}>{['Beginner','Intermediate','Advanced'].map(item=><option key={item}>{item}</option>)}</select></label><label>Skills I can teach<input placeholder="Python, Figma…" value={form.skillsToTeach} onChange={event=>setForm(value=>({...value,skillsToTeach:event.target.value}))}/></label><label>Skills I want to learn<input placeholder="React, public speaking…" value={form.skillsToLearn} onChange={event=>setForm(value=>({...value,skillsToLearn:event.target.value}))}/></label><label>Interests<input placeholder="Design, technology…" value={form.interests} onChange={event=>setForm(value=>({...value,interests:event.target.value}))}/></label><label>Learning goal<input maxLength={140} placeholder="What are you working toward?" value={form.learningGoal} onChange={event=>setForm(value=>({...value,learningGoal:event.target.value}))}/></label></div>
   <label className="profile-bio-label">A little about me<textarea rows="3" maxLength={320} value={form.bio} onChange={event=>setForm(value=>({...value,bio:event.target.value}))}/></label>
   <div className="form-actions"><span className="muted-note">Comma-separate skills and interests.</span><button className="btn btn-primary" type="submit"><Save size={14}/> Save profile</button></div>
  </form>}
  <section className="profile-cover"><div className="profile-main-info"><Avatar member={member} size="profile"/><div><span className="profile-level"><GraduationCap size={13}/>{profile.experienceLevel||'Beginner'} learner</span><h2>{profile.name}</h2><p>{profile.bio||'Add a short bio to tell the community what you’re curious about.'}</p><div className="profile-metadata"><span><MapPin size={13}/> SkillSwap learning community</span><span><UsersRound size={13}/> Peer-to-peer learner</span></div></div></div><div className="profile-completion"><span>PROFILE DETAILS</span><b>{Math.round(completeness)}%</b><div className="progress-track"><span style={{width:`${completeness}%`}}/></div><small>Add interests and goals to make recommendations more relevant.</small></div></section>
  {showStats&&<section className="profile-stat-grid"><div><b>{stats.learned}</b><span>Sessions learned</span></div><div><b>{stats.taught}</b><span>Sessions taught</span></div><div><b>{stats.streak}</b><span>Day learning streak</span></div><div><b>{stats.xp}</b><span>Experience points</span></div></section>}
  <div className="profile-grid">
   <section className="panel profile-skills"><div className="panel-heading"><div><h2>Skills I can teach</h2><p>Knowledge you’re happy to share.</p></div><button className="text-link" onClick={()=>setPage('Mentor Desk')}>Create an offer <ArrowUpRight size={14}/></button></div><div className="profile-chip-list">{(profile.skillsToTeach||[]).length?profile.skillsToTeach.map(skill=><span className="profile-skill-chip teach" key={skill}><GraduationCap size={13}/>{skill}</span>):<EmptyState title="Nothing listed yet" description="Add a skill to your profile or publish a mentor offer."/>}</div></section>
   <section className="panel profile-skills"><div className="panel-heading"><div><h2>Skills I want to learn</h2><p>Little sparks for future sessions.</p></div><button className="text-link" onClick={()=>setPage('Marketplace')}>Explore <ArrowUpRight size={14}/></button></div><div className="profile-chip-list">{(profile.skillsToLearn||[]).length?profile.skillsToLearn.map(skill=><span className="profile-skill-chip learn" key={skill}><BookOpen size={13}/>{skill}</span>):<EmptyState title="Your next curiosity goes here" description="Edit your profile with a few skills you’d love to explore."/>}</div></section>
  </div>
  <div className="profile-grid profile-lower"><section className="panel"><div className="panel-heading"><div><h2>Interests & learning goal</h2><p>What feels exciting right now?</p></div></div><div className="profile-chip-list">{(profile.interests||[]).map(interest=><span className="interest-chip" key={interest}>{interest}</span>)}</div>{profile.learningGoal&&<blockquote className="profile-goal-quote">“{profile.learningGoal}”</blockquote>}<button className="text-link profile-roadmap-link" onClick={()=>setPage('Roadmap')}>Build a learning roadmap <ArrowUpRight size={14}/></button></section>
   <section className="panel profile-badges"><div className="panel-heading"><div><h2>Achievement showcase</h2><p>Badges are earned through completed learning.</p></div><button className="text-link" onClick={()=>setPage('Achievements')}>See all <ArrowUpRight size={14}/></button></div>{badges.length?badges.slice(0,3).map(badge=><div className="profile-badge-row" key={badge.id}><span><Trophy size={14}/></span><b>{badge.title}</b><Star size={13}/></div>):<EmptyState title="Your first badge awaits" description="Complete a peer lesson or share a useful community post."/>}</section></div>
  <section className="about-project" id="about-project"><div><span className="eyebrow">ABOUT THIS STUDENT PROJECT</span><h2>SkillSwap</h2><p>Teach One Hour. Learn One Hour.</p><small>A local-first peer learning exchange for students to teach, learn, and share time credits.</small></div><div className="project-id-grid"><span>Student name<b>Bibhuti</b></span><span>Exam roll number<b>2601010013</b></span><span>Project<b>SkillSwap</b></span><span>Learning model<b>Peer-to-peer</b></span></div></section>
  <StudentProfileFooter onAbout={()=>document.getElementById('about-project')?.scrollIntoView({behavior:'smooth'})}/>
 </div>
}
