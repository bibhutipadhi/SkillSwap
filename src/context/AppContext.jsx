import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { loadData, saveData, resetData } from '../utils/storage'
import { bookSession, cancelSession, completeSession, rateSession, createOffer, uid } from '../utils/logic'

const Ctx = createContext(null)
const addNotification = (data, memberId, category, title, message) => {
  const preferences=data.preferences?.[memberId]?.notifications
  if(preferences?.[category]===false)return
  data.notifications.unshift({id:uid('NT'),memberId,category,title,message,createdAt:new Date().toISOString(),read:false})
}
const roomFor = (data, bookingId) => data.rooms[bookingId] ||= {notes:'',checklist:[],resources:[]}

export function AppProvider({ children }) {
  const [data,setData] = useState(loadData)
  const [memberId,setMemberId] = useState('M-1005')
  const [toast,setToast] = useState(null)
  useEffect(()=>saveData(data),[data])
  useEffect(()=>{document.documentElement.dataset.theme='light'},[])
  useEffect(()=>{
    const accessibility=data.preferences?.[memberId]?.accessibility||{}
    document.documentElement.dataset.motion=accessibility.reducedMotion?'reduced':'full'
    document.documentElement.dataset.largeText=accessibility.largeText?'true':'false'
  },[data.preferences,memberId])
  const mutate = (fn, success) => {
    const copy = structuredClone(data)
    try { const result = fn(copy); setData(copy); if(success)setToast({type:'success',message:success}); return result }
    catch(e) { setToast({type:'error',message:e.message}); return null }
  }
  const actions = {
    book:(offerId,slotId)=>mutate(d=>{
      const booking=bookSession(d,memberId,offerId,slotId)
      const offer=d.offers.find(item=>item.id===offerId)
      addNotification(d,memberId,'bookings','Session booked',`${offer?.title || 'Your session'} is on your learning calendar.`)
      addNotification(d,booking.mentorId,'bookings','A learner booked your session',`${offer?.title || 'Your offer'} has a new booking.`)
      return booking
    },'Booking successful! Credits reserved.'),
    cancel:(id)=>mutate(d=>{
      const booking=d.bookings.find(item=>item.id===id)
      const refund=cancelSession(d,id,memberId)
      addNotification(d,memberId,'bookings','Session cancelled',`Your cancellation is confirmed. ${refund} credits returned.`)
      if(booking)addNotification(d,booking.mentorId,'bookings','A session was cancelled','The learner cancelled an upcoming session.')
      return refund
    },'Session cancelled and refund processed.'),
    complete:(id)=>mutate(d=>{
      const booking=d.bookings.find(item=>item.id===id)
      completeSession(d,id,memberId)
      addNotification(d,memberId,'credits','Credits earned','Your completed teaching session added credits to your wallet.')
      if(booking)addNotification(d,booking.learnerId,'sessions','Session completed','Your mentor marked this learning session complete. You can now leave a review.')
    },'Session completed successfully. Credits earned!'),
    rate:(id,score,feedback)=>mutate(d=>{
      const booking=d.bookings.find(item=>item.id===id)
      const rating=rateSession(d,id,memberId,score,feedback)
      if(booking)addNotification(d,booking.mentorId,'reviews','New session review','A learner shared feedback on a completed session.')
      return rating
    },'Thanks for rating your mentor!'),
    create:(form)=>mutate(d=>{
      const offer=createOffer(d,memberId,form)
      const profile=d.profiles?.[memberId]
      if(profile&&!profile.skillsToTeach.includes(offer.title))profile.skillsToTeach.push(offer.title)
      addNotification(d,memberId,'credits','Skill offer published','Your offer is now available in the local marketplace.')
      return offer
    },'Your skill offer is live!'),
    toggleSaved:(offerId)=>{
      const saved=data.savedOffers?.[memberId] || []
      return mutate(d=>{
        d.savedOffers ||= {}
        d.savedOffers[memberId]=saved.includes(offerId)?saved.filter(id=>id!==offerId):[...saved,offerId]
      },saved.includes(offerId)?'Removed from saved skills.':'Saved for later.')
    },
    updateProfile:(form)=>mutate(d=>{
      const name=form.name?.trim()
      if(!name||name.length>40)throw new Error('Enter a name between 1 and 40 characters.')
      const profile=d.profiles[memberId] ||= {}
      d.profiles[memberId]={...profile,...form,name}
      const member=d.members.find(item=>item.id===memberId)
      if(member){
        member.name=name
        member.initials=name.split(/\s+/).map(part=>part[0]).join('').slice(0,2).toUpperCase()
        if(typeof form.photo==='string')member.photo=form.photo
      }
    },'Your learning profile is saved.'),
    addGoal:(form)=>mutate(d=>{
      const title=form.title?.trim()
      const milestones=(form.milestones || []).map(item=>item.trim()).filter(Boolean)
      if(!title)throw new Error('Give your learning goal a name.')
      if(milestones.length<2||milestones.length>8)throw new Error('Add between 2 and 8 milestones to your roadmap.')
      const goal={id:uid('GOAL'),memberId,title,skill:form.skill?.trim()||title,targetDate:form.targetDate||'',createdAt:new Date().toISOString(),milestones:milestones.map(label=>({id:uid('STEP'),label,completed:false}))}
      d.learningGoals.push(goal)
      addNotification(d,memberId,'roadmap','A new goal is underway',`Your roadmap for ${title} is ready.`)
      return goal
    },'Your learning roadmap is ready.'),
    completeGoalMilestone:(goalId,milestoneId)=>mutate(d=>{
      const goal=d.learningGoals.find(item=>item.id===goalId&&item.memberId===memberId)
      const milestone=goal?.milestones.find(item=>item.id===milestoneId)
      if(!milestone)throw new Error('This roadmap milestone is no longer available.')
      milestone.completed=!milestone.completed
      milestone.completedAt=milestone.completed?new Date().toISOString():null
      if(milestone.completed&&goal.milestones.every(item=>item.completed))addNotification(d,memberId,'roadmap','Learning goal complete',`You reached your goal: ${goal.title}.`)
    },'Milestone progress updated.'),
    createPost:(form)=>mutate(d=>{
      const content=form.content?.trim()
      if(!content||content.length>600)throw new Error('Write a post between 1 and 600 characters.')
      const post={id:uid('POST'),memberId,type:form.type||'reflection',content,resourceUrl:form.resourceUrl?.trim()||'',createdAt:new Date().toISOString(),likes:[],comments:[],sample:false}
      d.communityPosts.unshift(post)
      addNotification(d,memberId,'community','Your community post is live','Your post has been added to the local demo feed.')
      return post
    },'Shared with the local demo community.'),
    togglePostLike:(postId)=>mutate(d=>{
      const post=d.communityPosts.find(item=>item.id===postId)
      if(!post)throw new Error('This community post is no longer available.')
      post.likes ||= []
      post.likes=post.likes.includes(memberId)?post.likes.filter(id=>id!==memberId):[...post.likes,memberId]
    }),
    addPostComment:(postId,content)=>mutate(d=>{
      const text=content?.trim()
      if(!text||text.length>300)throw new Error('Write a comment up to 300 characters.')
      const post=d.communityPosts.find(item=>item.id===postId)
      if(!post)throw new Error('This community post is no longer available.')
      post.comments ||= []
      post.comments.push({id:uid('CMT'),memberId,content:text,createdAt:new Date().toISOString()})
      addNotification(d,post.memberId,'community','New comment on your post','A learner joined the conversation.')
    },'Comment added.'),
    toggleFollow:(followedId)=>mutate(d=>{
      if(followedId===memberId)throw new Error('You are already part of your own learning circle.')
      const follows=d.follows[memberId] ||= []
      d.follows[memberId]=follows.includes(followedId)?follows.filter(id=>id!==followedId):[...follows,followedId]
    }),
    reportPost:(postId)=>mutate(d=>{
      const post=d.communityPosts.find(item=>item.id===postId)
      if(!post)throw new Error('This post is no longer available.')
      if(d.reports.some(report=>report.postId===postId&&report.memberId===memberId))throw new Error('You have already flagged this post.')
      d.reports.push({id:uid('REPORT'),postId,memberId,createdAt:new Date().toISOString()})
    },'Report recorded locally; no moderation service is connected.'),
    sendMessage:(recipientId,content)=>mutate(d=>{
      const text=content?.trim()
      if(!d.members.some(item=>item.id===recipientId)||recipientId===memberId)throw new Error('Choose another demo learner.')
      if(!text||text.length>500)throw new Error('Write a message up to 500 characters.')
      d.messages.push({id:uid('MSG'),senderId:memberId,recipientId,content:text,createdAt:new Date().toISOString()})
    },'Message saved in this browser.'),
    markNotificationRead:(notificationId)=>mutate(d=>{
      const item=d.notifications.find(notification=>notification.id===notificationId&&notification.memberId===memberId)
      if(item)item.read=true
    }),
    markAllNotificationsRead:()=>mutate(d=>{
      d.notifications.filter(item=>item.memberId===memberId).forEach(item=>{item.read=true})
    }),
    updatePreferences:(patch)=>mutate(d=>{
      const current=d.preferences[memberId] || {}
      d.preferences[memberId]={...current,...patch,
        notifications:{bookings:true,sessions:true,reviews:true,credits:true,roadmap:true,community:true,...current.notifications,...patch.notifications},
        privacy:{discoverable:true,showStats:true,...current.privacy,...patch.privacy},
        accessibility:{reducedMotion:false,...current.accessibility,...patch.accessibility}
      }
    }),
    updateRoom:(bookingId,patch)=>mutate(d=>{
      const booking=d.bookings.find(item=>item.id===bookingId&&(item.learnerId===memberId||item.mentorId===memberId))
      if(!booking)throw new Error('This learning room is not available for your account.')
      Object.assign(roomFor(d,bookingId),patch)
    }),
    toggleRoomMilestone:(bookingId,index)=>mutate(d=>{
      const room=roomFor(d,bookingId)
      const checklist=[...(room.checklist||[])]
      checklist[index]=!checklist[index]
      room.checklist=checklist
    }),
    addRoomResource:(bookingId,url)=>mutate(d=>{
      const value=url?.trim()
      if(!/^https?:\/\/\S+$/i.test(value||''))throw new Error('Enter a complete http or https resource link.')
      const room=roomFor(d,bookingId)
      room.resources=[...(room.resources||[]),{id:uid('RES'),url:value,addedBy:memberId,createdAt:new Date().toISOString()}]
    },'Resource added to this learning room.'),
    reset:()=>{const fresh=resetData();setData(fresh);setMemberId('M-1005');setToast({type:'success',message:'Demo data restored.'})}
  }
  const value = useMemo(()=>({data,memberId,setMemberId,toast,setToast,actions}),[data,memberId,toast])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useApp = () => useContext(Ctx)
