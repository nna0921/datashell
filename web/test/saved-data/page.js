// run with: npx budo web/test/saved-data/page.js:bundle.js --port 9975 -- -i STATE --full-paths
// then open http://localhost:9975/#dev=http://localhost:9975/lib/node_modules/ in a new private window and look at the page
// a copy of a module without `api:` must load again when the page loads with saved data.
// the first load starts fresh and saves; the test then loads the page a 2nd time with `?second`
// (a navigation, not a reload: on a reload the shim clears the saved data, shim.js clear_db_on_file_change)
const second = location.search.includes('second')
if (!second) localStorage.clear() // the 1st load starts fresh
const had_saved_data = localStorage.length > 0
const STATE = require('STATE')
const statedb = STATE(__filename)
statedb.admin()
const { sdb } = statedb(fallback_module)
const child = require('child')

let failed = 0
main().catch(error => check('the test ran without an unexpected error', false, error.message)).then(done)

async function main () {
  const subs = await sdb.watch(() => {})
  if (!second) {
    const error = await fails(child(subs[0]))
    if (error) return check('the 1st load (fresh) makes a copy of child', false, error.message)
    log('1st load done, loading the page again with the saved data ...', true)
    return location.assign(location.pathname + '?second' + location.hash)
  }
  check('1. the 2nd load has the saved data from the 1st one', had_saved_data, `${localStorage.length} saved items`)
  check('2. the page gets a sub for its child', !!subs[0], subs.map(sub => sub.type).join(' '))
  const copy = child(subs[0])
  const error = await fails(copy)
  check('3. a module without api: makes a copy from saved data', !error, error && error.message)
  const child_sdb = error ? null : await copy
  check('4. the copy has a drive', typeof child_sdb?.drive?.list === 'function')
}

function fallback_module () {
  return {
    _: { child: { $: '', 0: '' } }, // one copy of `child`
    drive: {}
  }
}

// results go onto the page: the shim turns off console.log for page code (shim.js, glob.console)
function check (name, ok, note = '') {
  log(`${ok ? 'ok' : 'not ok'} ${name}${note ? `  (${note})` : ''}`, ok)
  if (!ok) failed++
}

// the end result goes on top, so it's seen without scrolling
function done () {
  if (!second && !failed) return // the 2nd load shows the result
  log(failed ? `${failed} failed` : 'all good', !failed, true)
  if (failed) throw new Error('saved-data tests failed')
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
