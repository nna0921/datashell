// run with:
//   npx budo web/test/load-crash/page.js:bundle.js --port 9975 -- -i STATE --full-paths
// then open in a new private window and look at the page:
//   http://localhost:9975/#dev=http://localhost:9975/lib/node_modules/
// a page that crashes while its state loads for the first time must start over on the next load,
// not trust the half saved state. the test loads the page 3 times:
// 1. a child crashes, 2. no crash, 3. checks that a normal load is still kept
// (navigations, not reloads: on a reload the shim clears the saved data, see shim.js)
const load = Number(new URLSearchParams(location.search).get('load') || 1)
if (load === 1) localStorage.clear() // the 1st load starts fresh
const STATE = require('STATE')
const statedb = STATE(__filename)
statedb.admin()
const { sdb } = statedb(fallback_module)
const child = require('child')

let failed = 0
main()
  .catch(error => check('the test ran without an unexpected error', false, error.message))
  .then(done)

async function main () {
  const subs = await sdb.watch(() => {})
  const loading = child(subs[0], load === 1)
  const error = await fails(loading)
  if (load === 1) {
    if (!error) return check('the 1st load crashes', false)
    log('1st load crashed, loading the page again with the saved data ...', true)
    return next(2)
  }
  check(`load ${load} starts every module`, !error, error && error.message)
  if (error) return
  const { drive } = await loading
  if (load === 2) {
    await drive.put('data/word.txt', 'b')
    return next(3)
  }
  const { raw } = await drive.get('data/word.txt')
  check('a load without a crash is kept for the next one', raw === 'b', `word is ${raw}`)
}

function next (number) { location.assign(`${location.pathname}?load=${number}${location.hash}`) }

function fallback_module () {
  return {
    _: { child: { $: '', 0: '', mapping: { data: 'data' } } },
    drive: { 'data/': {} }
  }
}

// the results go onto the page, so they can be read without opening the console
function check (name, ok, note = '') {
  log(`${ok ? 'ok' : 'not ok'} ${name}${note ? `  (${note})` : ''}`, ok)
  if (!ok) failed++
}

// the end result goes on top, so it's seen without scrolling
function done () {
  if (load < 3 && !failed) return // the 3rd load shows the result
  log(failed ? `${failed} failed` : 'all good', !failed, true)
  if (failed) throw new Error('load-crash tests failed')
}

// green for ok, red for not ok
function log (line, ok, on_top) {
  const pre = Object.assign(document.createElement('pre'), { textContent: line })
  pre.style.color = ok ? 'green' : 'red'
  if (on_top) document.body.prepend(pre)
  else document.body.append(pre)
}

// gives back the error if the promise fails, or false
function fails (promise) { return promise.then(() => false, error => error) }
