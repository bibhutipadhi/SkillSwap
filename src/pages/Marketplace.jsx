import React,{useEffect,useMemo,useState} from 'react'
import {ArrowDownWideNarrow,Bookmark,Search,SlidersHorizontal,Sparkles,TrendingUp} from 'lucide-react'
import {useApp} from '../context/AppContext'
import {OfferCard,EmptyState,Avatar} from '../components/Primitives'

export default function Marketplace({onBook,initialSavedOnly=false,initialQuery=''}) {
 const {data,memberId}=useApp()
 const [query,setQuery]=useState('')
 const [category,setCategory]=useState('All skills')
 const [level,setLevel]=useState('All levels')
 const [sort,setSort]=useState('recommended')
 const [savedOnly,setSavedOnly]=useState(initialSavedOnly)
 const [compareIds,setCompareIds]=useState([])
 const profile=data.profiles[memberId]
 const interests=[...(profile?.interests||[]),...(profile?.skillsToLearn||[])].flatMap(value=>value.toLowerCase().split(/\s+/).filter(word=>word.length>2))
 const preferredCategories=new Set(data.offers.filter(offer=>interests.some(term=>`${offer.title} ${offer.category}`.toLowerCase().includes(term))).map(offer=>offer.category))
 useEffect(()=>setQuery(initialQuery),[initialQuery])
 useEffect(()=>setSavedOnly(initialSavedOnly),[initialSavedOnly])
 const categories=['All skills',...new Set(data.offers.map(offer=>offer.category))]
 const savedIds=data.savedOffers?.[memberId] || []
 const comparedOffers=data.offers.filter(offer=>compareIds.includes(offer.id))
 const toggleCompare=id=>setCompareIds(current=>current.includes(id)?current.filter(value=>value!==id):current.length<3?[...current,id]:current)
 const filtered=useMemo(()=>data.offers.filter(offer=>{
  const mentor=data.members.find(member=>member.id===offer.mentorId)
  const matchesSearch=`${offer.title} ${offer.category} ${mentor?.name}`.toLowerCase().includes(query.toLowerCase())
  return offer.mentorId!==memberId && matchesSearch && (category==='All skills'||offer.category===category) && (level==='All levels'||offer.level===level) && (!savedOnly||savedIds.includes(offer.id))
 }).sort((a,b)=>{
  if(sort==='price-low')return a.cost-b.cost
  if(sort==='price-high')return b.cost-a.cost
  if(sort==='rating')return b.rating-a.rating
  if(sort==='recent')return new Date(b.createdAt||0)-new Date(a.createdAt||0)
  const categoryMatch=Number(preferredCategories.has(b.category))-Number(preferredCategories.has(a.category))
  const beginnerMatch=Number(profile?.experienceLevel==='Beginner'&&b.level==='Beginner')-Number(profile?.experienceLevel==='Beginner'&&a.level==='Beginner')
  return categoryMatch || beginnerMatch || b.rating-a.rating || a.cost-b.cost
 }),[data,memberId,query,category,level,sort,savedOnly,savedIds,preferredCategories,profile])
 const clearFilters=()=>{setQuery('');setCategory('All skills');setLevel('All levels');setSavedOnly(false)}
 return <div className="page-content marketplace-page">
  <section className="marketplace-hero">
   <div className="marketplace-hero-copy"><span className="eyebrow">A COMMUNITY FULL OF WHAT'S NEXT</span><h1>Your next skill<br/><em>starts here.</em></h1><p>Learn from someone who remembers what it was like to be a beginner.</p>
    <div className="marketplace-trust"><span><i/> {data.offers.filter(o=>o.mentorId!==memberId).length} peer-led sessions</span><span>✦ Pay with time, not money</span></div>
   </div>
   <div className="marketplace-hero-art" aria-hidden="true"><img src="/images/development.jpg" alt=""/><span className="market-float float-one">learn together</span><span className="market-float float-two">your pace</span></div>
  </section>
  <section className="discovery-section">
   <div className="discovery-heading"><div><span className="eyebrow">FOLLOW YOUR CURIOSITY</span><h2>Explore the exchange</h2><p>Pick a direction. You can always change your mind.</p></div><button className={`saved-filter ${savedOnly?'selected':''}`} aria-pressed={savedOnly} onClick={()=>setSavedOnly(value=>!value)}><Bookmark size={15} fill={savedOnly?'currentColor':'none'}/> Saved <span>{savedIds.length}</span></button></div>
   <div className="category-chips" aria-label="Filter by skill category">{categories.map(item=><button key={item} className={category===item?'selected':''} aria-pressed={category===item} onClick={()=>setCategory(item)}>{item==='All skills'&&<Sparkles size={14}/>} {item}</button>)}</div>
   <div className="filter-bar">
    <label className="search-box"><Search size={17}/><input aria-label="Search skills or mentors" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Try “Python”, “design”, or a mentor name"/></label>
    <label className="filter-select"><SlidersHorizontal size={15}/><select aria-label="Filter by level" value={level} onChange={event=>setLevel(event.target.value)}>{['All levels','Beginner','Intermediate','Advanced'].map(item=><option key={item}>{item}</option>)}</select></label>
    <label className="filter-select"><ArrowDownWideNarrow size={15}/><select aria-label="Sort skills" value={sort} onChange={event=>setSort(event.target.value)}><option value="recommended">Recommended</option><option value="rating">Trending · top rated</option><option value="recent">Recently added</option><option value="price-low">Credits: low to high</option><option value="price-high">Credits: high to low</option></select></label>
   </div>
   <div className="results-line"><span><b>{filtered.length}</b> {filtered.length===1?'learning opportunity':'learning opportunities'}</span><span><TrendingUp size={14}/> {sort==='recent'?'Newest additions first':sort==='rating'?'Community favourites':'Thoughtfully shared by peers'}</span></div>
   {filtered.length?<div className="offer-grid">{filtered.map(offer=><OfferCard key={offer.id} offer={offer} onBook={onBook} onCompare={toggleCompare} compareSelected={compareIds.includes(offer.id)}/>)}</div>:<EmptyState title={savedOnly?'No saved skills yet':'No skills found this time'} description={savedOnly?'Bookmark a skill that catches your eye and find it here later.':'Try a different search or clear one of your filters to explore more.'} action={savedOnly?'Explore all skills':'Clear filters'} onAction={savedOnly?()=>setSavedOnly(false):clearFilters}/>}
   {compareIds.length>0&&<section className="panel mentor-compare"><div className="panel-heading"><div><span className="eyebrow">MAKE A CONFIDENT CHOICE</span><h3>Compare peer mentors</h3><p>Select up to three offers to compare session details side by side.</p></div><button className="text-link" onClick={()=>setCompareIds([])}>Clear comparison</button></div>
    {compareIds.length<2&&<p className="compare-prompt">Choose one more skill to compare mentor ratings, level, time, and credit cost.</p>}
    <div className="compare-grid" style={{'--compare-count':Math.max(comparedOffers.length,1)}}>{comparedOffers.map(offer=>{const mentor=data.members.find(person=>person.id===offer.mentorId);return <article className="compare-column" key={offer.id}><button className="compare-remove" aria-label={`Remove ${offer.title} from comparison`} onClick={()=>toggleCompare(offer.id)}>×</button><span className="category-tag">{offer.category}</span><h4>{offer.title}</h4><div className="compare-mentor"><Avatar member={mentor} size="sm"/><b>{data.profiles[mentor.id]?.name||mentor.name}</b></div><div><span>Mentor rating</span><b>★ {offer.rating?offer.rating.toFixed(1):'New'} <small>({offer.ratingCount} ratings)</small></b></div><div><span>Level</span><b>{offer.level}</b></div><div><span>Session</span><b>{offer.duration} min</b></div><div><span>Credits</span><b>{offer.cost} credits</b></div><button className="btn btn-primary btn-sm" onClick={()=>onBook(offer)}>View times</button></article>})}</div>
   </section>}
  </section>
 </div>
}
