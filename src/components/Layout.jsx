import React,{useEffect,useState} from 'react'
import {
  Bell,BookOpenCheck,ChevronDown,Coins,Command,Compass,GraduationCap,
  LayoutDashboard,Menu,RotateCcw,Wallet,X,Search
} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {Avatar} from './Primitives'
import {balanceOf} from '../utils/logic'
import GlobalSearch from './GlobalSearch'

const groups=[
  {label:'MAIN MENU',items:[['Dashboard','Dashboard',LayoutDashboard],['Explore Skills','Marketplace',Compass],['My Sessions','My Sessions',BookOpenCheck],['Teach a Skill','Mentor Desk',GraduationCap],['Credit Wallet','Wallet',Wallet]]}
]
const pageTitles={Marketplace:'Skill Marketplace','My Sessions':'My Sessions','Mentor Desk':'Mentor Desk',Roadmap:'Learning Roadmap',Calendar:'Calendar',Achievements:'Achievements',Community:'Community',Messages:'Messages',Wallet:'Credit Wallet',Notifications:'Notifications',Profile:'Profile',Settings:'Settings'}

export function Sidebar({page,setPage,open,setOpen}) {
 const {data,memberId,actions}=useApp()
 const activeMember=data.members.find(member=>member.id===memberId)
 const activeProfile=data.profiles[memberId]
 const sidebarName=activeProfile?.name||activeMember?.name||'Bibhuti'
 return <aside className={`sidebar ${open?'mobile-open':''}`}>
  <div className="brand"><div className="brand-mark"><Command size={20}/></div><div><b>skill<span>swap</span></b><small>TEACH ONE HOUR. LEARN ONE HOUR.</small></div><button className="mobile-close icon-btn" aria-label="Close navigation" onClick={()=>setOpen(false)}><X/></button></div>
  <nav aria-label="Main navigation">{groups.map(group=><div className="nav-group" key={group.label}><span className="nav-caption">{group.label}</span>{group.items.map(([label,key,Icon])=><button key={key} className={`nav-item ${page===key?'active':''}`} aria-current={page===key?'page':undefined} onClick={()=>{setPage(key);setOpen(false)}}><Icon size={17}/><span>{label}</span></button>)}</div>)}</nav>
  <div className="sidebar-bottom"><button className="student-sidebar" onClick={()=>{setPage('Profile');setOpen(false)}}><Avatar member={activeMember} size="sm"/><span><b>{sidebarName}</b><small>Exam roll no. 2601010013</small></span></button><button className="sidebar-reset" onClick={()=>{if(window.confirm('Reset demo data to the original sample state?'))actions.reset()}}><RotateCcw size={14}/> Reset demo data</button></div>
 </aside>
}

export function Topbar({page,onMenu,onNavigate,onSearchSkill,onSearchCommunity}) {
 const {data,memberId,setMemberId}=useApp()
 const [searchOpen,setSearchOpen]=useState(false)
 const member=data.members.find(m=>m.id===memberId)
 const unread=data.notifications.filter(item=>item.memberId===memberId&&!item.read).length
 useEffect(()=>{
  const onShortcut=event=>{if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();setSearchOpen(value=>!value)}}
  window.addEventListener('keydown',onShortcut)
  return ()=>window.removeEventListener('keydown',onShortcut)
 },[])
 return <>
  <header className="topbar">
   <div className="topbar-left"><button className="mobile-menu icon-btn" onClick={onMenu} aria-label="Open navigation"><Menu/></button><div className="breadcrumb">Your space <span>/</span> <b>{pageTitles[page]||page}</b></div></div>
   <div className="topbar-right">
    <button className="global-search-trigger" onClick={()=>setSearchOpen(true)} aria-label="Search skills, students, and community"><Search size={16}/><span>Search anything</span><kbd>⌘ K</kbd></button>
    <button className="notification-trigger icon-btn" aria-label={`Notifications${unread?`, ${unread} unread`:''}`} title="Notifications" onClick={()=>onNavigate('Notifications')}><Bell size={16}/>{unread>0&&<i>{unread>9?'9+':unread}</i>}</button>
    <div className="wallet-pill"><Coins size={15}/><b>{balanceOf(data,memberId)}</b><span>credits</span></div>
    <div className="member-select"><button className="topbar-profile" aria-label="Open student profile" onClick={()=>onNavigate('Profile')}><Avatar member={member} size="sm"/></button><select value={memberId} onChange={event=>setMemberId(event.target.value)} aria-label="Select demo member">{data.members.map(person=><option key={person.id} value={person.id}>{data.profiles[person.id]?.name||person.name}</option>)}</select><ChevronDown size={14}/></div>
   </div>
  </header>
  {searchOpen&&<GlobalSearch onClose={()=>setSearchOpen(false)} onSearchSkill={query=>{onSearchSkill(query);setSearchOpen(false)}} onSearchCommunity={query=>{onSearchCommunity(query);setSearchOpen(false)}} onOpenProfile={id=>{setMemberId(id);onNavigate('Profile');setSearchOpen(false)}}/>}
 </>
}

export function AppFooter({onNavigate}) {
 return <footer className="app-footer"><span><b>SkillSwap</b> <i>·</i> Teach One Hour. Learn One Hour.</span><button onClick={()=>onNavigate('Profile')}>Student project by Bibhuti · About</button></footer>
}
