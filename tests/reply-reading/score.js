// node score.js
const fs = require('fs')
const path = require('path')

const source = fs.readFileSync(path.join(__dirname, 'data.js'), 'utf8')
const { R: replies, rule } = new Function(source + '\nreturn { R, rule }')()
const { person, ai } = require('./results.json')

const score = (answers) => ({
  same: answers.filter((kind, i) => kind === person[i]).length,
  promisesNotThere: answers.filter((kind, i) => kind === 'promise' && person[i] !== 'promise').length,
  promisesMissed: answers.filter((kind, i) => kind !== 'promise' && person[i] === 'promise').length,
})

console.table({ ai: score(ai), 'keyword rule': score(replies.map(rule)) })
replies.forEach((reply, i) => {
  if (ai[i] !== person[i]) console.log(`"${reply}"  person: ${person[i]}, AI: ${ai[i]}`)
})
