export function learningStats(data,memberId) {
  const learned=data.bookings.filter(item=>item.learnerId===memberId&&item.status==='Completed')
  const taught=data.bookings.filter(item=>item.mentorId===memberId&&item.status==='Completed')
  const completed=[...learned,...taught]
  const activityDates=[...new Set(completed.map(item=>new Date(item.completedAt||item.start).toDateString()))]
    .map(value=>{const day=new Date(value);day.setHours(0,0,0,0);return day})
    .sort((a,b)=>b-a)
  let streak=0
  if(activityDates.length) {
    const today=new Date()
    today.setHours(0,0,0,0)
    const firstGap=Math.round((today-activityDates[0])/86400000)
    if(firstGap<=1) {
      streak=1
      for(let index=1;index<activityDates.length;index++) {
        const gap=Math.round((activityDates[index-1]-activityDates[index])/86400000)
        if(gap!==1)break
        streak++
      }
    }
  }
  const xp=learned.length*50+taught.length*75
  return {learned:learned.length,taught:taught.length,total:completed.length,streak,xp}
}

export function achievementBadges(stats,postCount=0) {
  return [
    {id:'first-learning',title:'First skill learned',description:'Complete a peer learning session.',icon:'book',earned:stats.learned>=1},
    {id:'first-teaching',title:'Knowledge shared',description:'Teach your first completed session.',icon:'teach',earned:stats.taught>=1},
    {id:'three-exchanges',title:'Three-way growth',description:'Complete three learning or teaching sessions.',icon:'spark',earned:stats.total>=3},
    {id:'steady-learner',title:'Showing up for yourself',description:'Learn or teach on three consecutive days.',icon:'streak',earned:stats.streak>=3},
    {id:'community-voice',title:'Community voice',description:'Share a useful reflection, question, or resource.',icon:'community',earned:postCount>0}
  ]
}

export function completedThisWeek(bookings,memberId) {
  const now=new Date()
  const monday=new Date(now)
  monday.setHours(0,0,0,0)
  monday.setDate(monday.getDate()-((monday.getDay()+6)%7))
  const nextMonday=new Date(monday)
  nextMonday.setDate(nextMonday.getDate()+7)
  return bookings.filter(item=>(item.learnerId===memberId||item.mentorId===memberId)&&item.status==='Completed')
    .filter(item=>{const done=new Date(item.completedAt||item.start);return done>=monday&&done<nextMonday})
}
