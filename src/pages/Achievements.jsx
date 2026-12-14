import React from 'react'
import {ArrowUpRight,BookOpen,Flame,GraduationCap,Medal,Sparkles,Trophy,UsersRound} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {achievementBadges,completedThisWeek,learningStats} from '../utils/learning'

const icons={book:BookOpen,teach:GraduationCap,spark:Sparkles,streak:Flame,community:UsersRound}

export default function Achievements({setPage}) {
 const {data,memberId}=useApp()
 const stats=learningStats(data,memberId)
 const badges=achievementBadges(stats,data.communityPosts.filter(post=>post.memberId===memberId).length)
 const weekCount=completedThisWeek(data.bookings,memberId).length
 const leaderboard=data.members.map(member=>({member,stats:learningStats(data,member.id)})).sort((a,b)=>b.stats.xp-a.stats.xp||b.stats.total-a.stats.total)
 const rank=leaderboard.findIndex(item=>item.member.id===memberId)+1
 return <div className="page-content feature-page achievements-page">
  <div className="page-intro"><div><span className="eyebrow">MILESTONES THAT MEAN SOMETHING</span><h1>Your <em>achievements.</em></h1><p>Earned through completed learning and teaching—not clicks or time spent here.</p></div></div>
  <section className="achievement-overview">
   <div className="xp-card"><div className="xp-card-icon"><Sparkles size={20}/></div><span className="eyebrow">EXPERIENCE POINTS</span><b>{stats.xp}<small> XP</small></b><p>50 XP for a completed lesson learned · 75 XP for a lesson taught.</p></div>
   <div className="streak-card"><div className="streak-card-icon"><Flame size={20}/></div><span className="eyebrow">LEARNING STREAK</span><b>{stats.streak}<small> {stats.streak===1?'day':'days'}</small></b><p>Consecutive days with a completed learning or teaching session.</p></div>
   <div className="rank-card"><div className="streak-card-icon"><Trophy size={20}/></div><span className="eyebrow">LOCAL COMMUNITY RANK</span><b>#{rank}<small> of {leaderboard.length}</small></b><p>Based on completed session XP in this browser.</p></div>
  </section>
  <div className="achievement-layout">
   <section className="panel badge-panel"><div className="panel-heading"><div><h2>Your badge shelf</h2><p>Every badge has a learning story behind it.</p></div><span className="ledger-count">{badges.filter(item=>item.earned).length} / {badges.length} EARNED</span></div>
    <div className="badge-grid">{badges.map(badge=>{const Icon=icons[badge.icon];return <article className={`achievement-badge ${badge.earned?'earned':'locked'}`} key={badge.id}><div className="badge-icon"><Icon size={20}/></div><b>{badge.title}</b><p>{badge.description}</p><span>{badge.earned?'Earned':'Keep learning to unlock'}</span></article>})}</div>
   </section>
   <aside className="panel challenge-panel"><span className="eyebrow">THIS WEEK · YOUR PACE</span><div className="challenge-icon"><Medal size={22}/></div><h2>A little learning goes a long way.</h2><p>Complete one peer session this week—learn something or teach something. No rush; your week resets on Monday.</p><div className="challenge-progress"><div><b>{Math.min(weekCount,1)}</b><span> / 1 session</span></div><span className={`challenge-status ${weekCount?'done':''}`}>{weekCount?'Complete':'In progress'}</span></div><div className="progress-track" role="progressbar" aria-label="Weekly learning challenge" aria-valuenow={Math.min(weekCount,1)} aria-valuemin="0" aria-valuemax="1"><span style={{width:weekCount?'100%':'0%'}}/></div><button className="btn btn-primary" onClick={()=>setPage(weekCount?'Achievements':'Marketplace')}>{weekCount?'Keep exploring':'Find a learning session'} <ArrowUpRight size={15}/></button><small className="local-note">Challenge progress uses completed sessions only.</small></aside>
  </div>
  <section className="panel leaderboard-panel"><div className="panel-heading"><div><span className="eyebrow">A FRIENDLY LOOK AT OUR SHARED PROGRESS</span><h2>Learning circle</h2><p>Demo members, ranked by XP earned from completed sessions in this browser.</p></div><span className="leaderboard-local"><UsersRound size={14}/> Local demo</span></div>
   {leaderboard.map((entry,index)=><div className={`leaderboard-row ${entry.member.id===memberId?'current':''}`} key={entry.member.id}><span className="leader-position">{index+1}</span><div className="leader-avatar" style={{'--avatar':entry.member.color}}>{entry.member.initials}</div><div className="leader-person"><b>{data.profiles[entry.member.id]?.name||entry.member.name}{entry.member.id===memberId?' · You':''}</b><small>{entry.stats.learned} learned · {entry.stats.taught} taught</small></div><strong>{entry.stats.xp} XP</strong></div>)}
  </section>
 </div>
}
