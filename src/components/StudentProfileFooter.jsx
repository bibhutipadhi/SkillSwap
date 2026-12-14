import React from 'react'
import {ArrowUpRight,GraduationCap} from 'lucide-react'

export default function StudentProfileFooter({onAbout}) {
 return <section className="student-project-footer">
  <div className="project-footer-mark"><GraduationCap size={19}/></div>
  <div><b>SkillSwap</b><span>Teach One Hour. Learn One Hour.</span></div>
  <button onClick={onAbout}>About this project <ArrowUpRight size={14}/></button>
 </section>
}
