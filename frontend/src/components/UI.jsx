import {useEffect,useState} from 'react'
import {FiArrowRight,FiBookOpen,FiCheck,FiInbox,FiZap} from 'react-icons/fi'
import {api} from '../api'

export const go = route => { location.hash = route }
export const date = value => new Date(value).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
export const initials = name => name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase()

export function Brand({home='home'}) {
  return <a href={'#'+home} className="brand"><i><FiBookOpen/></i><div>Studywise <em>AI</em>
    <small>Your smart study companion</small></div></a>
}
export function Link({to,children,light=false}) {
  return <a className={light?'btn light':'btn'} href={'#'+to}>{children} {!light && <FiArrowRight/>}</a>
}
export function Title({title,sub,children}) {
  return <div className="title"><div><h1>{title}</h1><p>{sub}</p></div>{children}</div>
}
export function Empty({children}) {
  return <div className="empty"><FiInbox/>{children}</div>
}
export function Art() {
  return <div className="art" aria-hidden="true"><FiBookOpen/><i><FiZap/></i><b><FiCheck/></b></div>
}
export function useTask() {
  const [busy,setBusy]=useState(false),[error,setError]=useState('')
  async function run(fn) {
    setBusy(true)
    setError('')
    try {await fn()} catch(e) {setError(e.message)} finally {setBusy(false)}
  }
  return {busy,run,error:error && <p className="error" role="alert">{error}</p>}
}
export function Load({paths,children}) {
  const [version,retry]=useState(0),[state,set]=useState({})
  const key=JSON.stringify(paths)
  useEffect(()=>{
    let active=true
    set({})
    Promise.all(JSON.parse(key).map(path=>api(path))).then(data=>{
      if(active) set({data})
    }).catch(e=>{if(active)set({message:e.message})})
    return ()=>{active=false}
  },[key,version])
  if(state.message) return <div className="card"><p role="alert">{state.message}</p><button onClick={()=>retry(version+1)}>Try again</button></div>
  return state.data ? children(...state.data) : <div className="empty" role="status">Loading…</div>
}
export function Chart({scores,example=false}) {
  if (!scores.length) return <Empty>Finish a quiz to see your scores here.</Empty>
  const points=scores.map((s,i)=>[scores.length===1?300:46+i*520/(scores.length-1),186-s*1.58])
  const line=points.map(p=>p.join(',')).join(' ')
  return <svg className="chart" role="img" aria-label={'Scores in order: '+scores.join('%, ')+'%'} viewBox="0 0 600 222">
    <defs><linearGradient id="wash" x2="0" y2="1"><stop stopColor="#3985fa" stopOpacity=".21"/><stop offset="1" stopColor="#3985fa" stopOpacity=".01"/></linearGradient></defs>
    {[0,25,50,75,100].map(s=><g key={s} transform={'translate(0 '+(186-s*1.58)+')'}><text y="5">{s}%</text><line x1="42" x2="590" stroke="#dbe4f1" strokeDasharray="5 5"/></g>)}
    <polygon points={points[0][0]+',186 '+line+' '+points.at(-1)[0]+',186'} fill="url(#wash)"/>
    <polyline points={line} fill="none" stroke="#2269ef" strokeWidth="3"/>
    {points.map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="5" fill="white" stroke="#2066ec" strokeWidth="2.5"><title>{scores[i]}%</title></circle>
    <text x={x} y="213" textAnchor="middle">{example?['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i]:'#'+(i+1)}</text></g>)}
  </svg>
}
