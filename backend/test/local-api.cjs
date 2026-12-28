// Disposable test storage for the real Express routes. No credentials or Atlas connection.
const mongoose = require('mongoose')
const express = require('express')
process.env.JWT_SECRET = require('node:crypto').randomBytes(32).toString('hex')
const app = express()
app.use(express.json())
for (const name of ['auth', 'quiz', 'upload', 'progress']) {
  app.use('/api/' + name, require('../src/routes/' + name))
}

// Replace only the database driver methods exercised in this integration test.
// Mongoose still handles schema validation, casting, timestamps and hydration.
for (const model of Object.values(mongoose.models)) {
  const collection = model.collection
  const rows = []
  const match = query => row => Object.entries(query).every(([key,value]) =>
    String(row[key]) === String(value))
  function select(row, options) {
    if (!row) return null
    const copy = JSON.parse(JSON.stringify(row))
    for (const [key,flag] of Object.entries(options.projection || {})) {
      if (flag !== 0) continue
      if (key === 'questions.correctAnswer') copy.questions.forEach(q => delete q.correctAnswer)
      else delete copy[key]
    }
    return copy
  }
  collection.insertOne = async row => {
    rows.push(row)
    return {acknowledged:true, insertedId:row._id}
  }
  collection.findOne = async (query,options) => select(rows.find(match(query)),options)
  collection.find = (query,options) => ({toArray:async () => {
    const found = rows.filter(match(query))
    if (options.sort?.createdAt === -1) found.reverse()
    return found.map(row => select(row,options))
  }})
  collection.countDocuments = async query => rows.filter(match(query)).length
  collection.findOneAndUpdate = async (query,update,options) => {
    const row = rows.find(match(query))
    if (row) Object.assign(row,update.$set)
    return select(row, options)
  }
}
app.get('/api/health', (req,res)=>res.json({storage:'temporary'}))
module.exports = app
if (require.main === module) {
  app.use(express.static(require('node:path').join(__dirname,'../../frontend/dist')))
  app.listen(5077,'127.0.0.1',()=>console.log('Open http://127.0.0.1:5077 • Temporary demo. Data is lost on exit.'))
}
