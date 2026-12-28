// Run after the frontend build with Playwright and Chrome available.
// Routes every browser API request to the real Express app in-process.
// This keeps the test independent of network access and production data.
const {chromium}=require('playwright')
const fs=require('node:fs')
const path=require('node:path')
const assert=require('node:assert/strict')
const http=require('node:http')
const app=require('../backend/test/local-api.cjs')
const root=path.resolve(__dirname,'..')
const dir=path.join(root,'screenshots')
fs.mkdirSync(dir,{recursive:true})
function request(method,url,headers,body){
  return new Promise((resolve,reject)=>{
    const req=new http.IncomingMessage(new (require('node:net').Socket)())
    Object.assign(req,{url,headers,method,httpVersion:'1.1'})
    if(body) headers['content-length']=String(body.length)
    const res=new http.ServerResponse(req)
    res.end=(data)=>resolve({status:res.statusCode,contentType:'application/json',body:data||''})
    req.on('error',reject)
    app(req,res)
    if(body)req.push(body)
    req.push(null)
  })
}

async function run(browser){
  const p=await browser.newPage({viewport:{width:1440,height:930}})
  const errors=[]
  let ownedResult,ownedMaterial,ownedQuiz
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  p.setDefaultTimeout(5000)
  let rejectNext=false
  await p.route('**/*',async route=>{
    const r=route.request()
    const url=new URL(r.url()).pathname
    if(url.startsWith('/api/')){
      const result=await request(r.method(),url,{...r.headers(),...(rejectNext?{authorization:'Bearer invalid'}:{})},r.postDataBuffer())
      rejectNext=false
      console.log(r.method(),url,result.status)
      if (result.status===200 && /^\/api\/progress\//.test(url)) ownedResult=url
      if (result.status===200 && /^\/api\/upload\//.test(url)) ownedMaterial=url
      if (result.status===200 && /^\/api\/quiz\//.test(url)) ownedQuiz=url
      if(url==='/api/quiz'&&result.status===200)assert(!result.body.toString().includes('correctAnswer'))
      await route.fulfill(result)
    } else if(url==='/'||/^\/assets\/[a-zA-Z0-9_.-]+$/.test(url)){
      await route.fulfill({path:path.join(root,'frontend/dist',url==='/'?'index.html':url)})
    } else await route.abort()
  })
  const goto=async page=>{await p.evaluate(page=>{location.hash=page},page)}
  const click=label=>p.getByText(label,{exact:true}).last().click()
  const wait=label=>p.getByText(label,{exact:true}).first().waitFor()
  const fill=(name,value)=>p.locator('[name="'+name+'"]').fill(value)
  const size=(width,height)=>p.setViewportSize({width,height})
  async function snap(name){
    await p.waitForTimeout(180)
    const diff=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    assert(diff<=1,'Horizontal overflow '+diff+' on '+name)
    await p.screenshot({path:path.join(dir,'CSE4104-7E-T03_'+name+'.png'),fullPage:true})
  }
  const email='studywise-test@example.com', password='StudywiseTest123'
  try{
    await p.goto('http://studywise.test/#dashboard')
    await wait('Log in to open your workspace.')
    await goto('home')
    await wait('Achieve more.')
    await snap('01_Home')
    await click('Get started')
    await wait('Create account')
    await snap('03_Registration')
    await fill('name','Naimur Rahman')
    await fill('email',email)
    await fill('password',password)
    await fill('repeat','ThisDoesNotMatch')
    await click('Create account')
    await wait('Passwords do not match.')
    await fill('repeat',password)
    await click('Create account')
    await wait('Account created. Log in to begin.')
    await snap('02_Login')
    async function login(secret){
      await fill('email',email)
      await fill('password',secret)
      await p.locator('.auth .btn').click()
    }
    await login('incorrect456')
    await wait('Invalid credentials')
    await login(password)
    await wait('Welcome back, Naimur!')
    await wait('Finish a quiz to see your scores here.')
    await p.reload()
    await wait('Welcome back, Naimur!')
    await goto('profile')
    await fill('name','Naimur Rahman Chayon')
    await click('Save changes')
    await wait('Profile updated.')
    await snap('05_Profile')
    await goto('materials')
    await fill('title','Relational database fundamentals')
    await fill('text','A primary key uniquely identifies a row. A foreign key references a key in a related table. Normalisation reduces repeated data. A join connects rows using related columns. An index can speed up lookups. An index also adds storage and write costs.')
    await click('Save notes')
    await wait('Read full text')
    await snap('07_Summary')
    await goto('materials')
    await wait('Relational database fundamentals')
    const pdf=await browser.newPage()
    await pdf.setContent('<h1>Networks and protocols</h1><p>TCP delivers bytes in order. DNS resolves a domain name into an IP address.</p>')
    const buffer=await pdf.pdf()
    await pdf.close()
    const file=p.locator('input[type=file]')
    await file.setInputFiles({name:'bad.pdf',mimeType:'application/pdf',buffer:Buffer.from('invalid')})
    await wait('Invalid PDF file')
    await file.setInputFiles({name:'Network protocols.pdf',mimeType:'application/pdf',buffer})
    await wait('Read full text')
    await goto('materials')
    await wait('Network protocols.pdf')
    await snap('06_Materials')
    await goto('create')
    await wait('Quiz details')
    await p.getByLabel('Quiz title').fill('Database Management Systems')
    const qs=[
      ['Which key uniquely identifies a row?','Keys','Primary key','Foreign key'],
      ['What does normalisation reduce?','Normalisation','Redundancy','Data integrity'],
      ['Which clause combines related rows?','SQL joins','ORDER BY','JOIN'],
      ['What can speed up lookups?','Indexes','An index','A duplicate row']
    ]
    for(const [i,[q,t,a,b]] of qs.entries()){
      if(i)await click('Add question')
      const box=p.locator('fieldset').last()
      for(const [label,value] of Object.entries({Question:q,Topic:t,'Option A':a,'Option B':b})){
        await box.getByLabel(label,{exact:true}).fill(value)
      }
      await box.getByLabel(i===2?'Correct B':'Correct A').check()
      if(!i)await snap('08_CreateQuiz')
    }
    p.on('dialog',d=>d.accept())
    await click('Save and start')
    for(const [attempt,answers] of [[0,1,0,1],[0,0,0,1],[0,0,1,1],[0,0,1,0],[0,0,0,0]].entries()){
      if(attempt)await click('Retake quiz')
      await wait('Question 1 of 4')
      for(const [i,a] of answers.entries()){
        await p.locator('.choice').nth(a).click()
        if(!attempt&&!i)await snap('09_Participation')
        await click(i===3?'Submit quiz':'Next question')
      }
      await wait('Answer review')
      await wait([25,50,75,100,75][attempt]+'%')
    }
    await snap('10_Results')
    for(const [page,label,name] of [
      ['history','Open an attempt to review your answers.','11_History'],
      ['analytics','Answer accuracy','12_Analytics'],
      ['revision','SQL joins','13_Revision'],
      ['dashboard','Welcome back, Naimur!','04_Dashboard']]){
      await goto(page)
      await wait(label)
      await snap(name)
    }
    await wait('65%')
    await size(820,1180)
    await snap('14_Tablet')
    await size(390,844)
    await snap('15_Mobile')
    await p.getByLabel('Open menu').click()
    await click('Study Materials')
    await wait('Network protocols.pdf')
    await snap('16_MobileLibrary')
    await goto('create')
    await wait('Quiz details')
    await p.locator('.row').first().click()
    await wait('Question 1 of 4')
    await snap('17_MobileQuiz')
    await p.getByLabel('Open menu').click()
    await click('Logout')
    await wait('You have logged out.')
    await snap('18_MobileLogin')
    await goto('dashboard')
    await wait('Log in to open your workspace.')
    await login(password)
    await wait('Welcome back, Naimur!')
    rejectNext=true
    await goto('history')
    await wait('Session expired. Please log in again.')
    await size(320,690)
    await goto('register')
    await wait('Create account')
    await snap('19_SmallPhone')
    await fill('name','Second student')
    await fill('email','other@example.com')
    await fill('password',password)
    await fill('repeat',password)
    await click('Create account')
    await wait('Account created. Log in to begin.')
    await fill('email','other@example.com')
    await fill('password',password)
    await p.locator('.auth .btn').click()
    await wait('Welcome back, Second!')
    await wait('Finish a quiz to see your scores here.')
    for(const path of [ownedResult,ownedMaterial,ownedQuiz]){
      const status=await p.evaluate(async url=>(await fetch(url,{
        headers:{Authorization:'Bearer '+sessionStorage.getItem('studywise.jwt')}
      })).status,path)
      assert.equal(status,404)
    }
    console.log('Cross-account resource checks passed')
    assert.deepEqual(errors,[])
    console.log('PASS')
  }catch(e){
    console.error(await p.locator('body').innerText())
    throw e
  }
}
chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
  .then(async browser=>{try{await run(browser)}finally{await browser.close()}})
  .catch(e=>{console.error(e);process.exitCode=1})
