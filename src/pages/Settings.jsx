import React from 'react'
import {Bell,Eye,LockKeyhole,ShieldCheck,Type} from 'lucide-react'
import {useApp} from '../context/AppContext'

const notificationOptions=[
 ['bookings','Booking changes','Booking confirmations and cancellations.'],
 ['sessions','Session updates','Completion and learning-room updates. Device reminders are not scheduled.'],
 ['reviews','Session reviews','Feedback left after completed sessions.'],
 ['credits','Credit updates','Teaching earnings and offer updates.'],
 ['roadmap','Learning milestones','Goal and roadmap progress.'],
 ['community','Community activity','Replies and interactions on your posts.']
]

function Toggle({checked,onChange,label}) {
 return <button type="button" className={`setting-toggle ${checked?'on':''}`} role="switch" aria-checked={checked} aria-label={label} onClick={()=>onChange(!checked)}><span/></button>
}

export default function Settings() {
 const {data,memberId,actions}=useApp()
 const settings=data.preferences?.[memberId]||{}
 const notifications={bookings:true,sessions:true,reviews:true,credits:true,roadmap:true,community:true,...settings.notifications}
 const privacy={discoverable:true,showStats:true,...settings.privacy}
 const accessibility={reducedMotion:false,largeText:false,...settings.accessibility}
 const update=(section,key,value)=>actions.updatePreferences({[section]:{[key]:value}})
 return <div className="page-content feature-page settings-page">
  <div className="page-intro"><div><span className="eyebrow">MAKE THIS SPACE YOURS</span><h1>Your <em>settings.</em></h1><p>Choose what feels helpful. Preferences are saved locally for this demo member.</p></div></div>
  <section className="panel settings-section"><div className="settings-section-heading"><div className="settings-section-icon"><Bell size={18}/></div><div><h2>Notification preferences</h2><p>Choose the in-app updates you want to see. You can change these anytime.</p></div></div>{notificationOptions.map(([key,title,description])=><div className="setting-row" key={key}><div><b>{title}</b><small>{description}</small></div><Toggle label={title} checked={notifications[key]} onChange={value=>update('notifications',key,value)}/></div>)}</section>
  <section className="panel settings-section"><div className="settings-section-heading"><div className="settings-section-icon"><LockKeyhole size={18}/></div><div><h2>Privacy</h2><p>Control how your demo profile appears inside the local community.</p></div></div><div className="setting-row"><div><b>Discoverable in global search</b><small>Let this profile appear when students search for people or skills.</small></div><Toggle label="Discoverable in global search" checked={privacy.discoverable} onChange={value=>update('privacy','discoverable',value)}/></div><div className="setting-row"><div><b>Show learning statistics on profile</b><small>Hide completed sessions and XP from your profile page.</small></div><Toggle label="Show learning statistics on profile" checked={privacy.showStats} onChange={value=>update('privacy','showStats',value)}/></div><div className="privacy-footnote"><Eye size={14}/> These controls affect only the current browser demo; there is no remote profile or account.</div></section>
  <section className="panel settings-section"><div className="settings-section-heading"><div className="settings-section-icon"><Type size={18}/></div><div><h2>Accessibility</h2><p>Reduce motion or give text more room.</p></div></div><div className="setting-row"><div><b>Reduce interface motion</b><small>Limit decorative transitions and animations.</small></div><Toggle label="Reduce interface motion" checked={accessibility.reducedMotion} onChange={value=>update('accessibility','reducedMotion',value)}/></div><div className="setting-row"><div><b>Larger interface text</b><small>Increase the base text size for easier reading.</small></div><Toggle label="Larger interface text" checked={accessibility.largeText} onChange={value=>update('accessibility','largeText',value)}/></div></section>
  <section className="settings-data-note"><ShieldCheck size={17}/><div><b>Local-first demo</b><p>Profiles, goals, posts, settings, and demo messages are stored in this browser’s LocalStorage. They are not synced, backed up, or transmitted.</p></div></section>
 </div>
}
