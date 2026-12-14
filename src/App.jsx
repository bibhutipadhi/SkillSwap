import React,{useState} from 'react'
import {AppProvider,useApp} from './context/AppContext'
import {AppFooter,Sidebar,Topbar} from './components/Layout'
import {Toast} from './components/Primitives'
import BookingModal from './components/BookingModal'
import Dashboard from './pages/Dashboard'
import Marketplace from './pages/Marketplace'
import WalletPage from './pages/Wallet'
import Sessions from './pages/Sessions'
import MentorDesk from './pages/MentorDesk'
import Roadmap from './pages/Roadmap'
import Community from './pages/Community'
import Messages from './pages/Messages'
import Calendar from './pages/Calendar'
import Achievements from './pages/Achievements'
import Notifications from './pages/Notifications'
import Profile from './pages/Profile'
import Settings from './pages/Settings'

function Shell() {
 const [page,setPage]=useState('Dashboard')
 const [booking,setBooking]=useState(null)
 const [menuOpen,setMenuOpen]=useState(false)
 const [marketplaceQuery,setMarketplaceQuery]=useState('')
 const [communityQuery,setCommunityQuery]=useState('')
 const navigateTo=nextPage=>{
  if(nextPage!=='Marketplace')setMarketplaceQuery('')
  if(nextPage!=='Community')setCommunityQuery('')
  setPage(nextPage)
 }
 const render=()=>({
  'Dashboard':<Dashboard setPage={navigateTo} onBook={setBooking}/>,
  'Marketplace':<Marketplace initialQuery={marketplaceQuery} onBook={setBooking}/>,
  'Wallet':<WalletPage setPage={navigateTo}/>,
  'My Sessions':<Sessions setPage={navigateTo}/>,
  'Mentor Desk':<MentorDesk/>,
  'Roadmap':<Roadmap onExplore={query=>{setMarketplaceQuery(query);setPage('Marketplace')}}/>,
  'Community':<Community initialQuery={communityQuery}/>,
  'Messages':<Messages/>,
  'Calendar':<Calendar setPage={navigateTo}/>,
  'Achievements':<Achievements setPage={navigateTo}/>,
  'Notifications':<Notifications setPage={navigateTo}/>,
  'Profile':<Profile setPage={navigateTo}/>,
  'Settings':<Settings/>
 }[page])
 const searchSkill=query=>{setMarketplaceQuery(query);setPage('Marketplace')}
 const searchCommunity=query=>{setCommunityQuery(query);setPage('Community')}
 return <div className="app-shell"><Sidebar page={page} setPage={navigateTo} open={menuOpen} setOpen={setMenuOpen}/>{menuOpen&&<div className="mobile-scrim" onClick={()=>setMenuOpen(false)}/>}<main className="main-area"><Topbar page={page} onMenu={()=>setMenuOpen(true)} onNavigate={navigateTo} onSearchSkill={searchSkill} onSearchCommunity={searchCommunity}/>{render()}<AppFooter onNavigate={navigateTo}/></main><Toast/>{booking&&<BookingModal offer={booking} onClose={()=>setBooking(null)}/>}</div>
}
export default function App(){return <AppProvider><Shell/></AppProvider>}
