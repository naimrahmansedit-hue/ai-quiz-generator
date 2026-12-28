import {useEffect,useState} from 'react'
import {FiGrid,FiFolder,FiFileText,FiEdit,FiClock,FiBarChart2,FiTarget,FiUser,FiLogOut,FiMenu,FiX} from 'react-icons/fi'
import {api,session} from './api'
import {go,Brand,initials,Load} from './components/UI'
import Public from './pages/Login'
import Dashboard,{Profile} from './pages/Dashboard'
import Materials,{Summary} from './pages/Upload'
import Builder,{Play} from './pages/Quiz'
import Results from './pages/Results'

const menu=[
  ['dashboard','Dashboard',FiGrid],['materials','Study Materials',FiFolder],
  ['summary','Study Summary',FiFileText],['create','Create Quiz',FiEdit],
  ['history','Quiz History',FiClock],['analytics','Performance Analytics',FiBarChart2],
  ['revision','Revision Recommendations',FiTarget],['profile','Profile',FiUser]
]
const notices={created:'Account created. Log in to begin.',expired:'Session expired. Please log in again.',required:'Log in to open your workspace.',out:'You have logged out.'}
function Workspace({page,id,user,setUser,logout}) {
  const [open,toggle]=useState(false)
  const title=menu.find(([path])=>path===page)?.[1] || (page==='play'?'Quiz':'Results')
  useEffect(()=>{
    const close=e=>{if(e.key==='Escape') toggle(false)}
    window.addEventListener('keydown',close)
    return ()=>window.removeEventListener('keydown',close)
  },[])
  function content(){
    switch(page){
      case 'profile': return <Profile user={user} setUser={setUser}/>
      case 'materials': return <Materials/>
      case 'summary': return <Summary id={id}/>
      case 'create': return <Builder source={id}/>
      case 'play': return <Load paths={['/quiz/'+id]}>{quiz=><Play quiz={quiz}/>}</Load>
      case 'results': return <Load paths={['/progress/'+id,'/quiz']}>{(result,quizzes)=><Results result={result} quizzes={quizzes}/>}</Load>
      default: return <Load paths={['/progress','/quiz','/upload']}>{(stats,quizzes,materials)=>
        <Dashboard {...{page,user,stats,quizzes,materials}}/>}</Load>
    }
  }
  return <div className="workspace">
    {open && <button className="shade" aria-label="Dismiss navigation" onClick={()=>toggle(false)}/>}
    <aside className={open?'open':''}>
      <div className="flex items-center justify-between"><Brand home="dashboard"/><button className="mobile" aria-label="Close menu" onClick={()=>toggle(false)}><FiX/></button></div>
      <small>WORKSPACE</small>
      {menu.map(([path,label,Icon])=><a key={path} onClick={()=>toggle(false)} href={'#'+path} aria-current={page===path?'page':undefined}><Icon/>{label}</a>)}
      <button onClick={logout}><FiLogOut/>Logout</button>
    </aside>
    <header><button className="mobile" aria-expanded={open} aria-label="Open menu" onClick={()=>toggle(true)}><FiMenu/></button>
      <div className="crumb"><span>Workspace　/　</span>{title}</div>
      <a href="#profile" className="person"><b>{initials(user.name)}</b><div>{user.name}<small>Student</small></div></a>
    </header>
    <main>{content()}</main>
  </div>
}

export default function App(){
  const [route,setRoute]=useState(location.hash.slice(1)||'home')
  const [user,setUser]=useState(null),[problem,setProblem]=useState('')
  const [page,id]=route.split('/')
  const isPublic=['home','login','register'].includes(page)
  async function identify() {
    setProblem('')
    try {
      const token=session.get()
      const profile=await api('/auth/profile')
      if(token===session.get()){
        setUser(profile)
        if(isPublic) go('dashboard')
      }
    } catch(e){ if(session.get()) setProblem(e.message) }
  }
  function exit(reason) {
    session.clear()
    setUser(null)
    setProblem('')
    setRoute('login/'+reason)
    go('login/'+reason)
  }
  function logout(){
    if(!confirm('Log out of Studywise? Unsaved changes will be lost.'))return
    api('/auth/logout',{}).catch(()=>{})
    exit('out')
  }
  useEffect(()=>{
    const change=()=>{setRoute(location.hash.slice(1)||'home'); window.scrollTo(0,0)}
    const expire=()=>exit('expired')
    window.addEventListener('hashchange',change)
    window.addEventListener('expired',expire)
    if(session.get()) identify()
    return ()=>{
      window.removeEventListener('hashchange',change)
      window.removeEventListener('expired',expire)
    }
  },[])
  useEffect(()=>{
    if(!session.get() && !isPublic) go('login/required')
    if(user && isPublic) go('dashboard')
  },[route,user])
  useEffect(()=>{
    if(!user)return
    const token=session.get()
    const delay=JSON.parse(atob(token.split('.')[1].replaceAll('-','+').replaceAll('_','/'))).exp*1000-Date.now()
    const timer=setTimeout(()=>exit('expired'),Math.max(0,delay))
    return ()=>clearTimeout(timer)
  },[user])
  if(problem) return <div className="auth card stack"><p role="alert">{problem}</p><button className="btn" onClick={identify}>Retry</button><button onClick={()=>exit('out')}>Return to login</button></div>
  if(user && !isPublic)return <Workspace key={route} {...{user,setUser,page,id,logout}}/>
  if(!session.get() && isPublic)return <Public page={page} authenticated={identify} notice={notices[id]}/>
  return <div className="empty" role="status">Opening your workspace…</div>
}
