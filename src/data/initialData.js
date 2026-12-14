const day = (offset, hour, minute = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}
const slot = (id, offset, hour, minute, duration) => ({
  id, start: day(offset, hour, minute),
  end: new Date(new Date(day(offset, hour, minute)).getTime() + duration * 60000).toISOString()
})

export function createInitialData() {
  const members = [
    { id: 'M-1001', name: 'Aanya Sharma', initials: 'AS', color: '#9b8cff', photo: '/images/aanya.jpg', skills: ['Python', 'UI/UX Design'], startingCredits: 10 },
    { id: 'M-1002', name: 'Rohan Das', initials: 'RD', color: '#51c6b4', photo: '/images/rohan.jpg', skills: ['Java', 'Web Development', 'SQL'], startingCredits: 10 },
    { id: 'M-1003', name: 'Meera Iyer', initials: 'MI', color: '#f3a76f', photo: '/images/meera.jpg', skills: ['React.js', 'Data Structures', 'Public Speaking'], startingCredits: 10 },
    { id: 'M-1004', name: 'Kabir Khan', initials: 'KK', color: '#72a8ef', photo: '/images/kabir.jpg', skills: ['Video Editing', 'Machine Learning', 'Graphic Design'], startingCredits: 10 },
    { id: 'M-1005', name: 'Bibhuti', initials: 'B', color: '#2563eb', photo: '/images/bibhuti.jpg', skills: ['Python', 'UI/UX Design'], startingCredits: 10 }
  ]
  const specs = [
    ['Python Programming','Programming','Beginner',60,3,'M-1001',4.9,3],
    ['Java Programming','Programming','Intermediate',60,4,'M-1002',4.8,2],
    ['Web Development','Development','Beginner',60,3,'M-1002',4.7,3],
    ['React.js Essentials','Development','Intermediate',60,4,'M-1003',4.9,2],
    ['UI/UX Design','Design','Beginner',30,2,'M-1001',4.8,4],
    ['Graphic Design','Design','Intermediate',60,3,'M-1004',4.6,2],
    ['Video Editing','Creative','Beginner',60,2,'M-1004',4.7,3],
    ['Data Structures','Programming','Advanced',60,5,'M-1003',4.9,2],
    ['SQL Fundamentals','Programming','Beginner',30,2,'M-1002',4.5,4],
    ['Machine Learning','AI & Data','Advanced',60,5,'M-1004',4.9,2],
    ['Public Speaking','Personal Growth','Intermediate',30,2,'M-1003',4.6,3],
    ['Digital Marketing','Business','Beginner',60,3,'M-1001',4.4,2]
  ]
  const offers = specs.map((s, i) => ({
    id: `O-${String(i + 1).padStart(3, '0')}`, title:s[0], category:s[1], level:s[2],
    duration:s[3], cost:s[4], mentorId:s[5], rating:s[6], ratingCount: 8 + i, createdAt:new Date().toISOString(),
    slots: [
      slot(`S-${i}-1`, 1, 10 + (i % 5), 0, s[3]),
      slot(`S-${i}-2`, 2, 13 + (i % 4), 30, s[3]),
      slot(`S-${i}-3`, 4, 15 + (i % 3), 0, s[3])
    ]
  }))
  const profiles = Object.fromEntries(members.map(member => [member.id, {
    name: member.name,
    bio: member.id === 'M-1005' ? 'Curious about how thoughtful design and technology can make learning more human.' : `I enjoy sharing what I know about ${member.skills.slice(0, 2).join(' and ')}.`,
    interests: member.id === 'M-1005' ? ['Product design', 'Web development', 'Creative learning'] : member.skills.slice(0, 3),
    skillsToTeach: member.skills.slice(0, 3),
    skillsToLearn: member.id === 'M-1005' ? ['React.js', 'Product thinking', 'Public speaking'] : [],
    experienceLevel: member.id === 'M-1005' ? 'Beginner' : 'Intermediate',
    learningGoal: member.id === 'M-1005' ? 'Build confidence through small, consistent learning sessions.' : ''
  }]))
  const sampleTime = new Date().toISOString()
  const communityPosts = [
    { id: 'POST-DEMO-1', memberId: 'M-1003', type: 'question', content: 'What helped React click for you when you were starting out? I’m collecting beginner-friendly practice ideas.', createdAt: sampleTime, likes: [], comments: [], sample: true },
    { id: 'POST-DEMO-2', memberId: 'M-1002', type: 'resource', content: 'A small reminder for anyone learning SQL: try writing one query against a tiny dataset before reaching for a bigger example.', createdAt: sampleTime, likes: [], comments: [], sample: true }
  ]
  return {
    members, offers, profiles, bookings: [], transactions: [], ratings: [], savedOffers: {},
    learningGoals: [], communityPosts, follows: {}, notifications: [], preferences: {}, rooms: {}, messages: [], reports: []
  }
}
