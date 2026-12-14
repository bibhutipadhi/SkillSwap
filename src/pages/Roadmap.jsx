import React,{useState} from 'react'
import {ArrowUpRight,CalendarDays,Check,Plus,Route,Sparkles} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {EmptyState} from '../components/Primitives'

const starterSteps='Explore the foundations\nPractice with a real example\nShare what you learned'

export default function Roadmap({onExplore}) {
 const {data,memberId,actions}=useApp()
 const [showForm,setShowForm]=useState(false)
 const [form,setForm]=useState({title:'',skill:'',targetDate:'',milestones:starterSteps})
 const goals=data.learningGoals.filter(goal=>goal.memberId===memberId)
 const submit=event=>{
  event.preventDefault()
  const result=actions.addGoal({...form,milestones:form.milestones.split('\n')})
  if(result){setForm({title:'',skill:'',targetDate:'',milestones:starterSteps});setShowForm(false)}
 }
 return <div className="page-content feature-page roadmap-page">
  <div className="page-intro"><div><span className="eyebrow">YOUR NEXT STEP, MADE CLEAR</span><h1>Learning <em>roadmap.</em></h1><p>Turn something you’re curious about into a few kind, achievable steps.</p></div><button className="btn btn-primary" onClick={()=>setShowForm(value=>!value)}><Plus size={16}/> Create a goal</button></div>
  <section className="feature-hero roadmap-hero"><div className="feature-hero-icon"><Route size={24}/></div><div><span className="eyebrow">A GENTLE PLAN, NOT A DEADLINE</span><h2>Progress happens one small step at a time.</h2><p>Your milestones stay here in this browser. You choose the pace and can edit your goals whenever they change.</p></div><Sparkles className="feature-hero-spark" size={30}/></section>
  {showForm&&<form className="panel goal-form" onSubmit={submit}><div className="panel-heading"><div><h3>What would you love to learn?</h3><p>Start with a goal. Break it into steps that feel doable.</p></div><button type="button" className="text-link" onClick={()=>setShowForm(false)}>Close ×</button></div>
   <div className="goal-form-grid"><label>Goal title<input required maxLength="80" placeholder="Build confidence with frontend development" value={form.title} onChange={event=>setForm(value=>({...value,title:event.target.value}))}/></label><label>Related skill<input maxLength="60" placeholder="e.g. React.js" value={form.skill} onChange={event=>setForm(value=>({...value,skill:event.target.value}))}/></label><label>Target date (optional)<input type="date" value={form.targetDate} min={new Date().toISOString().slice(0,10)} onChange={event=>setForm(value=>({...value,targetDate:event.target.value}))}/></label></div>
   <label className="goal-milestones-label">Milestones <small>One per line · 2–8 steps</small><textarea required rows="4" value={form.milestones} onChange={event=>setForm(value=>({...value,milestones:event.target.value}))}/></label>
   <div className="form-actions"><span className="muted-note">You can adjust your plan as you learn.</span><button className="btn btn-primary" type="submit">Add to my roadmap <ArrowUpRight size={15}/></button></div>
  </form>}
  {goals.length?<div className="roadmap-list">{goals.map(goal=>{
   const complete=goal.milestones.filter(item=>item.completed).length
   const progress=goal.milestones.length?complete/goal.milestones.length*100:0
   const related=data.offers.filter(offer=>offer.mentorId!==memberId).find(offer=>`${offer.title} ${offer.category}`.toLowerCase().includes(goal.skill.toLowerCase()))
   return <article className="panel roadmap-card" key={goal.id}>
    <div className="roadmap-card-top"><div><span className={`goal-state ${progress===100?'complete':''}`}>{progress===100?'GOAL REACHED':'IN PROGRESS'}</span><h2>{goal.title}</h2><p>{goal.skill}{goal.targetDate?` · Target ${new Date(`${goal.targetDate}T12:00:00`).toLocaleDateString([],{month:'short',day:'numeric'})}`:''}</p></div><div className="goal-progress-ring" style={{'--progress':`${progress}%`}}><span>{Math.round(progress)}<small>%</small></span></div></div>
    <div className="progress-track" role="progressbar" aria-label={`${goal.title} progress`} aria-valuenow={complete} aria-valuemin="0" aria-valuemax={goal.milestones.length}><span style={{width:`${progress}%`}}/></div>
    <div className="roadmap-steps">{goal.milestones.map((milestone,index)=><button key={milestone.id} className={`roadmap-step ${milestone.completed?'done':''}`} aria-pressed={milestone.completed} onClick={()=>actions.completeGoalMilestone(goal.id,milestone.id)}><span className="roadmap-step-number">{milestone.completed?<Check size={14}/>:String(index+1).padStart(2,'0')}</span><span>{milestone.label}</span><small>{milestone.completed?'Complete':'Mark complete'}</small></button>)}</div>
    <div className="next-activity"><span className="next-activity-icon"><Sparkles size={16}/></span><div><b>Your next gentle step</b><small>{goal.milestones.find(item=>!item.completed)?.label||'Take a moment to enjoy what you have learned.'}</small></div>{related&&<button className="btn btn-ghost btn-sm" onClick={()=>onExplore(related.title)}>Find a peer <ArrowUpRight size={14}/></button>}</div>
   </article>
  })}</div>:!showForm&&<div className="panel roadmap-empty"><EmptyState title="A goal gives curiosity somewhere to go." description="Choose one skill you’d like to grow, then shape it into milestones that work for you." action="Create your first goal" onAction={()=>setShowForm(true)}/></div>}
  <p className="local-note"><CalendarDays size={14}/> Roadmaps are saved locally in this browser. No account sync or external reminders are enabled.</p>
 </div>
}
