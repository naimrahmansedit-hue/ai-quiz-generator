import {Title,Link} from '../components/UI'
export default function Results({result:r,quizzes}){
  return <><Title title="Your quiz results" sub="Check each answer before trying again."/>
    <section className="card stack text-center">
      <span className="good mx-auto">Quiz completed</span><h2>{quizzes.find(q=>q._id===r.quiz)?.title}</h2>
      <div className="ring" style={{'--score':r.score+'%'}}><b>{r.score}%</b></div>
      <h3>{r.correctAnswers} correct · {r.totalQuestions-r.correctAnswers} incorrect</h3>
      <div className="flex justify-center gap-3 flex-wrap">
        <Link to={'play/'+r.quiz}>Retake quiz</Link><Link light to="revision">Revision recommendations</Link><Link light to="dashboard">Dashboard</Link>
      </div>
    </section>
    <section className="card stack mt-5"><h2>Answer review</h2>
      {r.review?.length?r.review.map((q,i)=><div key={i} className="review">
        <h3>{i+1}. {q.question}</h3><p>{q.isCorrect?'Correct':'Incorrect'} · Your answer: {q.selected}</p>
        {!q.isCorrect&&<strong>Correct answer: {q.correct}</strong>}</div>):<p>This earlier attempt only saved your score.</p>}
    </section></>
}
