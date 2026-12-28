import {useState} from 'react'
import {FiArrowRight,FiBookOpen,FiEye,FiEyeOff,FiFileText,FiTrendingUp,FiEdit3} from 'react-icons/fi'
import {api, session} from '../api'
import {Brand,Link,Chart,useTask,go} from '../components/UI'

function Home() {
  return <>
    <section className="hero">
      <div><span className="tag">Your study companion</span>
        <h1>Study smarter.<br/><em>Achieve more.</em></h1>
        <p>Turn your notes into short summaries, build practice quizzes and see what to revise next.</p>
        <div className="flex gap-3"><Link to="register">Get started</Link><Link light to="login">Login</Link></div>
      </div>
      <div className="preview"><div className="card">
        <span className="tag">Example study week</span><h2>Database Management Systems</h2>
        <p>Practice scores</p><Chart example scores={[60,72,68,83,80,95,87]}/>
        <div className="flex justify-between"><span className="good">78% average score</span><em>Keep learning</em></div>
      </div></div>
    </section>
    <section id="features"><h2>How Studywise works</h2>
      <div className="grid md:grid-cols-3 gap-5">{[
        [FiFileText,'Collect your materials','Upload a PDF or paste your notes. Read a short extract alongside the full text.'],
        [FiEdit3,'Create a quiz','Write questions on the topics you want to remember and try them at your own pace.'],
        [FiTrendingUp,'Review your progress','Check each answer and practise the topics you missed.']
      ].map(([Icon,title,body])=><div className="card" key={title}><i><Icon/></i><h3>{title}</h3><p>{body}</p></div>)}</div>
    </section>
  </>
}
function Password({repeat=false,signup}) {
  const [visible,set]=useState(false)
  return <div><label htmlFor={repeat?'repeat':'password'}>{repeat?'Confirm password':'Password'}</label>
    <div className="relative"><input id={repeat?'repeat':'password'} name={repeat?'repeat':'password'}
      autoComplete={signup?'new-password':'current-password'} required minLength={8}
      placeholder={repeat?'Re-enter password':'At least 8 characters'} type={visible?'text':'password'}/>
      <button type="button" className="eye" aria-label={(visible?'Hide ':'Show ')+(repeat?'confirmation':'password')} onClick={()=>set(!visible)}>{visible?<FiEyeOff/>:<FiEye/>}</button>
    </div></div>
}
function Auth({signup,authenticated,notice}) {
  const {busy,run,error}=useTask()
  function submit(e) {
    e.preventDefault()
    const {email,password,name,repeat}=Object.fromEntries(new FormData(e.target))
    run(async()=>{
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Error('Enter a valid email address.')
      if(password.trim().length===0 || new TextEncoder().encode(password).length>72) throw Error('Use a non-blank password of 8 characters or more, up to 72 bytes.')
      if(signup) {
        if(!name.trim()) throw Error('Enter your name.')
        if(repeat!==password) throw Error('Passwords do not match.')
        await api('/auth/register',{name:name.trim(),email,password})
        go('login/created')
      } else {
        const {token}=await api('/auth/login',{email,password})
        session.save(token)
        authenticated()
      }
    })
  }
  return <form className="auth card stack" onSubmit={submit}>
    <div className="text-center"><i className="mx-auto"><FiBookOpen/></i>
      <h2>{signup?'Start your learning journey':'Welcome back'}</h2>
      <p>{signup?'Create your student workspace.':'Your next study session starts here.'}</p></div>
    {notice && <p role="status" className="notice">{notice}</p>}
    {signup && <label>Full name<input required name="name" autoComplete="name" maxLength="100" placeholder="Your full name"/></label>}
    <label>Email address<input required type="email" name="email" autoComplete="email" placeholder="student@example.edu"/></label>
    <Password signup={signup}/>{signup && <Password repeat signup/>}{error}
    <button className="btn" disabled={busy}>{busy?'Please wait…':signup?'Create account':'Login'}<FiArrowRight/></button>
    <p className="text-center">{signup?'Already have an account? ':'New to Studywise? '}<a href={signup?'#login':'#register'}>{signup?'Login':'Create an account'}</a></p>
  </form>
}

export default function Public({page,...props}) {
  function features(){
    go('home')
    setTimeout(()=>document.getElementById('features')?.scrollIntoView({behavior:'smooth'}),100)
  }
  return <div className="public"><header><Brand/><nav><a href="#home">Home</a><button onClick={features}>How it works</button><a href="#login">Login</a><Link to="register">Sign up</Link></nav></header>
    {page==='home'?<Home/>:<Auth key={page} signup={page==='register'} {...props}/>}
    <footer>Studywise AI · AI Quiz Generator &amp; Smart Study Assistant</footer></div>
}
