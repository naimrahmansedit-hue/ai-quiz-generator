import {useState} from 'react'
import {FiPlus,FiChevronRight,FiTrash2} from 'react-icons/fi'
import {api} from '../api'
import {Empty,Load,Link,Title,go,useTask} from '../components/UI'

const blank=()=>({question:'',options:['',''],correctAnswer:null,topic:''})
const letter=i=>String.fromCharCode(i+65)
function Editor({material,quizzes}){
  const [title,setTitle]=useState(material?.title || '')
  const [items,set]=useState([blank()])
  const {busy,error,run}=useTask()
  function change(i,patch){
    set(items.map((q,j)=>j===i?{...q,...patch}:q))
  }
  function submit(e){
    e.preventDefault()
    run(async()=>{
      if(!title.trim())throw Error('Enter a quiz title.')
      const questions=items.map((q,i)=>{
        const options=q.options.map(s=>s.trim())
        if(!q.question.trim() || options.some(s=>!s) || q.correctAnswer===null)throw Error('Complete question '+(i+1)+' and choose its correct answer.')
        if(new Set(options.map(s=>s.toLowerCase())).size!==options.length) throw Error('Use distinct answers for question '+(i+1)+'.')
        return {...q,topic:q.topic.trim()||title.trim(),question:q.question.trim(),options}
      })
      const {quizId}=await api('/quiz/create',{title:title.trim(),questions,summary:material?.summary})
      go('play/'+quizId)
    })
  }
  return <><Title title="Create Quiz" sub="Write your own questions or start a saved quiz."/>
    <div className="columns2"><form className="stack" onSubmit={submit}>
      <div className="card stack">
        <h3>Quiz details</h3>
        <label>Quiz title<input required value={title} maxLength={120} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Database foundations"/></label>
        {material&&<details open><summary>Source summary</summary><p>{material.summary}</p></details>}
      </div>
      {items.map((q,i)=><fieldset key={i} className="card stack">
        <div className="flex justify-between"><h3>Question {i+1}</h3>{items.length>1&&<button type="button" aria-label="Remove question" onClick={()=>set(items.filter((_,j)=>j!==i))}><FiTrash2/></button>}</div>
        <input aria-label="Question" required maxLength={500} placeholder="Write your question" value={q.question} onChange={e=>change(i,{question:e.target.value})}/>
        <input aria-label="Topic" placeholder="Topic for revision (optional)" maxLength={80} value={q.topic} onChange={e=>change(i,{topic:e.target.value})}/>
        <p>Select the circle beside the correct answer.</p>
        {q.options.map((o,k)=><div key={k} className="flex gap-3 items-center">
          <input type="radio" aria-label={'Correct '+letter(k)} name={'answer'+i} checked={q.correctAnswer===k} required onChange={()=>change(i,{correctAnswer:k})}/>
          <input aria-label={'Option '+letter(k)} required maxLength={250} placeholder={'Option '+letter(k)} value={o} onChange={e=>change(i,{options:q.options.map((v,j)=>j===k?e.target.value:v)})}/>
          {q.options.length>2 && <button type="button" aria-label="Remove option" onClick={()=>change(i,{options:q.options.filter((_,j)=>j!==k),correctAnswer:null})}><FiTrash2/></button>}
        </div>)}
        {q.options.length<4 && <button className="self-start" type="button" onClick={()=>change(i,{options:[...q.options,'']})}>+ Add option</button>}
      </fieldset>)}
      {error}<div className="flex gap-3 flex-wrap">
        <button type="button" className="btn light" disabled={items.length>=20} onClick={()=>set([...items,blank()])}><FiPlus/>Add question</button>
        <button className="btn" disabled={busy}>{busy?'Saving…':'Save and start'}</button>
      </div></form>
      <div className="stack"><section className="card stack"><h3>Saved quizzes</h3>
        {quizzes.length?quizzes.map(q=><a className="row" href={'#play/'+q._id} key={q._id}><div className="grow"><h3>{q.title}</h3><p>Questions · {q.questions.length}</p></div><FiChevronRight/></a>):<Empty>Your saved quizzes will appear here.</Empty>}</section>
        <section className="card stack"><h3>AI generation</h3><p>Automatic generation is unavailable. Open a study summary to write questions with the source beside you.</p><Link light to="summary">Choose material</Link></section>
      </div>
    </div></>
}
export default function Builder({source}){
  return <Load paths={source?['/quiz','/upload/'+source]:['/quiz']}>{(quizzes,material)=><Editor {...{quizzes,material}}/>}</Load>
}

export function Play({quiz}){
  const [n,move]=useState(0)
  const count=quiz.questions.length
  const [answers,set]=useState(Array(count).fill(null))
  const {busy,error,run}=useTask()
  const q=quiz.questions[n]
  function next(){
    if(n<count-1)return move(n+1)
    if(answers.includes(null)||!confirm('Submit your answers for grading?'))return
    run(async()=>{
      const {result}=await api('/quiz/'+quiz._id+'/submit',{answers})
      go('results/'+result._id)
    })
  }
  return <><Title title="Time to put your knowledge to the test" sub="Choose one answer for each question."/>
    <section className="card stack narrow"><h3>{quiz.title}</h3>
      <div className="flex justify-between"><p>Question {n+1} of {count}</p><p>{answers.filter(a=>a!==null).length} answered</p></div>
      <progress max={count} value={n+1}/><h2>{q.question}</h2>
      {q.options.map((o,i)=><button key={i} className="row choice" aria-pressed={answers[n]===i} disabled={busy}
        onClick={()=>set(answers.map((a,j)=>j===n?i:a))}><b>{letter(i)}</b>{o}</button>)}
      {error}<div className="flex justify-between gap-2">
        <button disabled={!n||busy} onClick={()=>move(n-1)}>Previous</button>
        <button className="btn" disabled={busy||answers[n]===null} onClick={next}>{busy?'Grading…':n+1===count?'Submit quiz':'Next question'}</button>
      </div>
    </section></>
}
