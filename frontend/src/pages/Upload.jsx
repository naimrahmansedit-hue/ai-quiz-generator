import {useState} from 'react'
import {FiFileText,FiUploadCloud,FiChevronRight} from 'react-icons/fi'
import {api} from '../api'
import {Empty,Load,Link,Title,date,go,useTask} from '../components/UI'

function Library({items}){
  return <section className="card stack"><h3>Your study library</h3>
    {items.length?items.map(m=><a className="row" key={m._id} href={'#summary/'+m._id}>
      <i><FiFileText/></i><div className="grow"><h3>{m.title}</h3><p>{m.pages?m.pages+' pages':'Notes'} · {date(m.createdAt)}</p></div>
      <FiChevronRight/></a>):<Empty>Add your first PDF or note to start your library.</Empty>}</section>
}
export default function Materials(){
  const {busy,error,run}=useTask()
  function upload(file){
    if(!file || busy)return
    run(async()=>{
      if(file.type!=='application/pdf' || !file.size || file.size>5*1024*1024)throw Error('Choose a non-empty PDF up to 5 MB.')
      const data=new FormData()
      data.set('pdf',file)
      const {materialId}=await api('/upload',data)
      go('summary/'+materialId)
    })
  }
  function save(e){
    e.preventDefault()
    const data=Object.fromEntries(new FormData(e.target))
    run(async()=>{
      if(!data.title.trim() || !data.text.trim())throw Error('Enter a title and some notes.')
      const {materialId}=await api('/upload/notes',data)
      go('summary/'+materialId)
    })
  }
  return <><Title title="Study Materials" sub="Upload a text-based PDF or paste your own notes."/>
    <div className="columns2">
      <form className="card stack" onSubmit={save}><h3>Add study material</h3>
        <label className="drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();upload(e.dataTransfer.files[0])}}>
          <FiUploadCloud/>Drop a PDF here or browse files<p>PDF only · Up to 5 MB</p>
          <input type="file" disabled={busy} accept="application/pdf" onChange={e=>{upload(e.target.files[0]);e.target.value=''}}/>
        </label>
        {error}{busy&&<p role="status">Saving material…</p>}
        <label>Document title<input required name="title" placeholder="Lecture title" maxLength={120}/></label>
        <label>Study notes<textarea required name="text" rows={5} maxLength={15000} placeholder="Paste up to 15,000 characters…"/></label>
        <button className="btn" disabled={busy}>Save notes</button>
      </form>
      <Load paths={['/upload']}>{items=><Library items={items}/>}</Load>
    </div></>
}
export function Summary({id}){
  const [copy,set]=useState('Copy summary')
  if(!id)return <><Title title="Study Summary" sub="Select a document to read its extract."><Link to="materials">Add material</Link></Title>
    <Load paths={['/upload']}>{items=><Library items={items}/>}</Load></>
  return <Load paths={['/upload/'+id]}>{m=><>
    <Title title="Study Summary" sub="Extracted from the first five sentences, up to 1,500 characters.">
      <button className="btn light" onClick={async()=>{
        try{await navigator.clipboard.writeText(m.summary);set('Copied')}catch{set('Select and copy the text manually')}
      }}>{copy}</button></Title>
    <div className="columns2"><section className="card stack"><span className="tag self-start">Text extract</span>
      <h2>{m.title}</h2><p className="reading">{m.summary}</p>
      <details><summary>Read full text</summary><p className="reading whitespace-pre-wrap">{m.text}</p></details>
    </section><div className="card stack"><h3>Practise this material</h3><p>Use your summary as a reference while writing questions.</p>
      <Link to={'create/'+id}>Create a quiz</Link><Link light to="materials">Back to library</Link></div></div>
  </>}</Load>
}
