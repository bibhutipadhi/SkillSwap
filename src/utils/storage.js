import { createInitialData } from '../data/initialData'

const KEY = 'skillswap_exam_app_v1'
export function loadData() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) {
      const data = JSON.parse(saved)
      const defaults = createInitialData()
      data.savedOffers ||= {}
      data.members = defaults.members.map(defaultMember=>{
        const existing=data.members.find(member=>member.id===defaultMember.id)
        return existing?{...defaultMember,...existing}:defaultMember
      }).concat(data.members.filter(member=>!defaults.members.some(defaultMember=>defaultMember.id===member.id)))
      data.profiles = { ...defaults.profiles, ...(data.profiles || {}) }
      data.learningGoals ||= []
      data.communityPosts ||= defaults.communityPosts
      data.follows ||= {}
      data.notifications ||= []
      data.preferences ||= {}
      data.rooms ||= {}
      data.messages ||= []
      data.reports ||= []
      return data
    }
  } catch (error) { console.warn('Could not load SkillSwap data:', error) }
  const initial = createInitialData()
  saveData(initial)
  return initial
}
export function saveData(data) {
  localStorage.setItem(KEY, JSON.stringify(data))
}
export function resetData() {
  const initial = createInitialData()
  saveData(initial)
  return initial
}
