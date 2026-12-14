export const uid = (prefix) => `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,7).toUpperCase()}`
export const moneyTime = (iso) => new Date(iso).toLocaleString([], { weekday:'short', month:'short', day:'numeric', hour:'numeric', minute:'2-digit' })
export const dateOnly = (iso) => new Date(iso).toLocaleDateString([], { month:'short', day:'numeric', year:'numeric' })
export const balanceOf = (data, memberId) => {
  const member = data.members.find(m => m.id === memberId)
  return (member?.startingCredits ?? 10) + data.transactions.filter(t => t.memberId === memberId).reduce((sum,t) => sum + t.amount, 0)
}
export const totalsOf = (data, memberId) => {
  const tx = data.transactions.filter(t => t.memberId === memberId)
  return {
    earned: tx.filter(t => t.type === 'Earning').reduce((s,t)=>s+t.amount,0),
    spent: tx.filter(t => t.type === 'Booking').reduce((s,t)=>s+Math.abs(t.amount),0),
    refunded: tx.filter(t => t.type === 'Refund').reduce((s,t)=>s+t.amount,0)
  }
}
export function bookSession(data, learnerId, offerId, slotId) {
  const offer = data.offers.find(o => o.id === offerId)
  if (!offer) throw new Error('This skill offer no longer exists.')
  if (offer.mentorId === learnerId) throw new Error('You cannot book your own offer.')
  const slot = offer.slots.find(s => s.id === slotId)
  if (!slot || slot.bookedBy || new Date(slot.start) <= new Date()) throw new Error('This slot is unavailable or has already passed.')
  if (balanceOf(data, learnerId) < offer.cost) throw new Error('Insufficient credits.')
  const active = data.bookings.filter(b => b.learnerId === learnerId && b.status === 'Booked')
  if (active.length >= 3) throw new Error('Maximum of 3 active bookings reached.')
  const start = new Date(slot.start).getTime(), end = new Date(slot.end).getTime()
  const overlap = active.some(b => {
    const bs = new Date(b.start).getTime(), be = new Date(b.end).getTime()
    return start < be && end > bs
  })
  if (overlap) throw new Error('This session overlaps another active booking.')
  const bookingId = uid('BK')
  slot.bookedBy = bookingId
  const booking = { id:bookingId, offerId, learnerId, mentorId:offer.mentorId, start:slot.start, end:slot.end, cost:offer.cost, status:'Booked', createdAt:new Date().toISOString() }
  data.bookings.push(booking)
  data.transactions.push({ id:uid('TX'), memberId:learnerId, type:'Booking', amount:-offer.cost, createdAt:new Date().toISOString(), bookingId, description:`Booked ${offer.title}` })
  return booking
}
export function cancelSession(data, bookingId, memberId) {
  const b = data.bookings.find(x => x.id === bookingId)
  if (!b || b.learnerId !== memberId) throw new Error('This booking cannot be cancelled from this account.')
  if (b.status !== 'Booked') throw new Error('Only booked sessions can be cancelled.')
  const hours = (new Date(b.start).getTime() - Date.now()) / 3600000
  const refund = hours >= 2 ? b.cost : Math.floor(b.cost / 2)
  b.status = 'Cancelled'
  b.cancelledAt = new Date().toISOString()
  const offer = data.offers.find(o => o.id === b.offerId)
  const slot = offer?.slots.find(s => s.bookedBy === b.id)
  if (slot) delete slot.bookedBy
  data.transactions.push({ id:uid('TX'), memberId, type:'Refund', amount:refund, createdAt:new Date().toISOString(), bookingId, description:`Cancellation refund for ${offer?.title || 'session'}` })
  return refund
}
export function completeSession(data, bookingId, mentorId) {
  const b = data.bookings.find(x => x.id === bookingId)
  if (!b || b.mentorId !== mentorId) throw new Error('Only the assigned mentor can complete this session.')
  if (b.status !== 'Booked') throw new Error('Only booked sessions can be completed.')
  if (Date.now() < new Date(b.start).getTime()) throw new Error('You can complete this session only after its start time.')
  b.status = 'Completed'
  b.completedAt = new Date().toISOString()
  data.transactions.push({ id:uid('TX'), memberId:mentorId, type:'Earning', amount:b.cost, createdAt:new Date().toISOString(), bookingId, description:`Completed ${data.offers.find(o=>o.id===b.offerId)?.title || 'session'}` })
}
export function rateSession(data, bookingId, learnerId, score, feedback = '') {
  const b = data.bookings.find(x => x.id === bookingId)
  if (!b || b.learnerId !== learnerId || b.status !== 'Completed') throw new Error('Only your completed sessions can be rated.')
  if (data.ratings.some(r => r.bookingId === bookingId)) throw new Error('You have already rated this session.')
  if (!Number.isInteger(score) || score < 1 || score > 5) throw new Error('Choose a rating from 1 to 5.')
  const comment=String(feedback).trim()
  if(comment.length>300)throw new Error('Keep your mentor feedback to 300 characters or fewer.')
  const rating={ id:uid('RT'), bookingId, learnerId, mentorId:b.mentorId, offerId:b.offerId, score, comment, createdAt:new Date().toISOString() }
  data.ratings.push(rating)
  const offer = data.offers.find(o => o.id === b.offerId)
  const previousCount=Number(offer.ratingCount)||0
  offer.rating=((Number(offer.rating)||0)*previousCount+score)/(previousCount+1)
  offer.ratingCount=previousCount+1
  return rating
}
export function createOffer(data, memberId, form) {
  const title = form.title.trim()
  if (!title) throw new Error('Skill title cannot be empty.')
  const categories = ['Programming','Development','Design','Creative','AI & Data','Personal Growth','Business']
  if (!categories.includes(form.category)) throw new Error('Choose a valid category.')
  if (!['Beginner','Intermediate','Advanced'].includes(form.level)) throw new Error('Choose a valid difficulty level.')
  if (![30,60].includes(Number(form.duration))) throw new Error('Duration must be 30 or 60 minutes.')
  const cost = Number(form.cost)
  if (!Number.isInteger(cost) || cost < 1 || cost > 5) throw new Error('Credit cost must be between 1 and 5.')
  const validSlots = (form.slots || []).filter(s => s.start && s.end && new Date(s.start) > new Date() && new Date(s.end) > new Date(s.start))
  if (!validSlots.length) throw new Error('Add at least one valid future time slot.')
  const offer = { id:uid('O'), title, category:form.category, level:form.level, duration:Number(form.duration), cost, mentorId:memberId, rating:0, ratingCount:0, createdAt:new Date().toISOString(), slots:validSlots.map(s=>({id:uid('S'),start:new Date(s.start).toISOString(),end:new Date(s.end).toISOString()})) }
  data.offers.unshift(offer)
  return offer
}
