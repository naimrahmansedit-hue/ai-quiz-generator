import {useState} from 'react'
import {FiCheckSquare,FiBarChart2,FiFolder,FiTarget,FiArrowRight,FiUpload,FiEdit,FiClock} from 'react-icons/fi'
import {Title,Art,Link,useTask,Chart,date,initials,Empty} from '../components/UI'
import {api} from '../api'

export function Profile({user,setUser}) {
  const [saved,setSaved]=useState(false)
  const {busy,error,run}=useTask()
  function update(e){
    e.preventDefault()
    const name=e.target.elements.namedItem('name').value.trim()
    run(async()=>{
      if(!name)throw Error('Enter your full name.')
      const data=await api('/auth/profile',{name},'PUT')
      setUser(data.user)
      setSaved(true)
    })
  }
  return <><Title title="Profile" sub="Manage your personal information."/>
    <div className="columns2 reverse">
      <section className="card text-center stack"><strong className="avatar">{initials(user.name)}</strong>
        <h2>{user.name}</h2><p>{user.email}</p><span className="good mx-auto">Student</span></section>
      <form onSubmit={update} className="card stack"><h3>Personal information</h3>
        <label>Full name<input name="name" defaultValue={user.name} maxLength="100" required onChange={()=>setSaved(false)}/></label>
        <label>Email address<input value={user.email} readOnly/></label>
        {error}{saved && <p role="status" className="good">Profile updated.</p>}
        <button className="btn self-start" disabled={busy}>{busy?'Saving…':'Save changes'}</button>
      </form>
    </div></>
}
function History({items,title}){
  const [filter,set]=useState('')
  const found=items.filter(r=>title(r.quiz).toLowerCase().includes(filter.trim().toLowerCase()))
  return <><Title title="Quiz History" sub="Open an attempt to review your answers."/>
    <section className="card stack">
      <input type="search" aria-label="Search quizzes" placeholder="Search your quizzes…" onChange={e=>set(e.target.value)}/>
      {found.length?found.map(r=><a className="row" key={r._id} href={'#results/'+r._id}>
        <div className="grow"><h3>{title(r.quiz)}</h3><p>{date(r.createdAt)} · {r.correctAnswers} of {r.totalQuestions} correct</p></div>
        <strong className="good">{r.score}%</strong><FiArrowRight/></a>):<Empty>{filter?'No matching quizzes.':'Complete a quiz to start your history.'}</Empty>}
      <Link to="create">Browse quizzes</Link>
    </section></>
}
export default function Dashboard({user,stats,materials,quizzes,page}){
  const {history,totalAttempts,averageScore,weakTopics,recommendations}=stats
  const title=id=>quizzes.find(q=>q._id===id)?.title || 'Previous quiz'
  if(page==='history')return <History items={history} title={title}/>
  if(page==='revision')return <><Title title="Revision Recommendations" sub="Topics you missed in one or more attempts."/>
    <div className="banner"><div><h2>Focus your next practice session</h2><p>Review your notes, then try the most recent quiz where you missed each topic.</p></div><Art/></div>
    {weakTopics.length?<div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{weakTopics.map((topic,i)=>{
      const attempts=history.filter(r=>r.weakTopics.includes(topic))
      const id=attempts[0].quiz
      return <section className="card stack" key={topic}><i><FiTarget/></i><h2>{topic}</h2>
        <p>{recommendations[i]}</p><p>Missed in {attempts.length} of {totalAttempts} attempts</p><h3>{title(id)}</h3>
        <Link to={'play/'+id}>Practise again</Link><Link light to="materials">Study materials</Link>
      </section>})}</div>:<Empty>No missed topics recorded yet.<Link to="create">Choose a quiz</Link></Empty>}</>
  const analytics=page==='analytics'
  const sum=key=>history.reduce((a,r)=>a+r[key],0)
  const accuracy=sum('totalQuestions')?Math.round(100*sum('correctAnswers')/sum('totalQuestions')):0
  const metrics=[
    [FiCheckSquare,'Quizzes completed',totalAttempts],[FiBarChart2,'Average score',totalAttempts?averageScore+'%':'—'],
    [FiFolder,analytics?'Correct answers':'Study materials',analytics?sum('correctAnswers')+' / '+sum('totalQuestions'):materials.length],
    [FiTarget,'Scores of 80% or higher',totalAttempts?Math.round(100*history.filter(r=>r.score>=80).length/totalAttempts)+'%':'—']
  ]
  return <>
    {analytics?<Title title="Performance Analytics" sub="Track your scores across completed attempts."/>:
      <><Title title={'Welcome back, '+user.name.split(' ')[0]+'!'} sub="Pick up where you left off."><p>{date(Date.now())}</p></Title>
        <section className="banner"><div><span className="tag">Studywise practice</span><h2>Big goals. Smarter study sessions.</h2>
          <p>Build a quiz from your notes or revisit an earlier attempt.</p><Link to="create">Create a quiz</Link></div><Art/></section></>}
    <div className="metrics">{metrics.map(([Icon,label,value])=><section className="card" key={label}>
      <i><Icon/></i><p>{label}</p><h2>{value}</h2></section>)}</div>
    <div className="columns2">
      <section className="card"><h3>Recent performance</h3><p>Last {Math.min(totalAttempts,10)} attempts, oldest first</p>
        <Chart scores={history.slice(0,10).reverse().map(r=>r.score)}/></section>
      {analytics?<section className="card stack"><h3>Answer accuracy</h3>
        {totalAttempts?<><div className="ring" style={{'--score':accuracy+'%'}}><b>{accuracy}%</b></div>
          <p className="text-center">{sum('correctAnswers')} correct · {sum('totalQuestions')-sum('correctAnswers')} incorrect</p></>:<Empty>No answers yet.</Empty>}
        <Link light to="revision">Revision recommendations</Link></section>:
        <section className="card stack"><h3>Quick actions</h3>
          {[[FiUpload,'Upload study material','materials'],[FiEdit,'Create a quiz','create'],[FiClock,'Review past attempts','history']].map(([Icon,label,path])=>
            <a key={path} className="row" href={'#'+path}><i><Icon/></i><strong className="grow">{label}</strong><FiArrowRight/></a>)}
        </section>}
    </div>
  </>
}
