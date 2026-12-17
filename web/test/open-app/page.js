// run with:
//   (cd web/test/open-app && npx browserify page.js -i STATE -o sys.bundle.js)
//   (cd web/test/open-app/app && npx browserify page.js -i STATE -o app.bundle.js)
//   npx http-server . -p 9975 -c-1
// then open in a new private window and look at the page:
//   http://localhost:9975/web/test/open-app/#dev=http://localhost:9975/lib/node_modules/
// the sys bundle opens two copies of an app in iframes. every copy must keep its own data, and
// the apps that were open must open again on the next load. the test loads the page 2 times
// (a navigation, not a reload: on a reload the shim clears the saved data, see shim.js)
const second = location.search.includes('second')
if (!second) localStorage.clear() // the 1st load starts fresh
const STATE = require('STATE')
const statedb = STATE(__filename)
const { env, open } = statedb.admin()
const { sdb } = statedb(fallback_module)

let failed = 0
main().catch(error => check('the test ran without an unexpected error', false, error)).then(done)

async function main () {
  await sdb.watch(() => {})
  const { raw: ids } = await sdb.drive.get('data/open.json')
  if (second) return check_second_load(ids)
  const [one, two] = await Promise.all(['one', 'two'].map(start))
  check('1. each app gets its own env', one.env.name === 'one' && two.env.name === 'two')
  const from_app = one.note === 'note of the app'
  check('2. a $ref file comes from the folder of the app', from_app, one.note)
  check('3. an app can not open apps itself', !one.can_open)
  check('4. the same id can not be open twice', fails(() => open({ id: 'one', src: env.app })))
  const bad_ids = ['a/b', '153', ''].every(id => fails(() => open({ id, src: env.app })))
  check('5. an id with a / and the id of the sys are not allowed', bad_ids)
  const keys = Object.keys(localStorage).filter(key => key[0] !== '/')
  const folders = [...new Set(keys.map(key => key.split('/')[0]))].sort()
  const own = folders.join() === '153,one,two'
  check('6. everything saved has the id of its app in front', own, folders)
  one.close()
  check('7. close removes the app from the page', !one.el.isConnected)
  const again = await start('one')
  check('8. an app that opens again has its data', again.starts === 2, `${again.starts} starts`)
  const missing = await start_missing()
  check('9. a missing bundle shows an error in the iframe', missing.includes('404'), missing)
  if (failed) return
  await sdb.drive.put('data/open.json', ['one', 'two'])
  location.assign(`${location.pathname}?second${location.hash}`)
}

async function check_second_load (ids) {
  check('10. the sys still has its list of open apps', ids.join() === 'one,two', ids)
  const [one, two] = await Promise.all(ids.map(start))
  const starts = `${one.starts} and ${two.starts} starts`
  const kept = one.starts === 3 && two.starts === 2
  check('11. both apps open again, each with its own data', kept, starts)
}

// opens the app and waits until it has started
function start (name) {
  const app = open({ id: name, src: env.app, env: { name } })
  return new Promise(resolve => {
    window.addEventListener('message', function onmessage (event) {
      if (event.source !== app.el.contentWindow) return
      window.removeEventListener('message', onmessage)
      resolve({ ...app, ...event.data })
    })
    document.body.append(app.el)
  })
}

function start_missing () {
  const { el, close } = open({ id: 'missing', src: 'app/missing.js' })
  return new Promise(resolve => {
    el.addEventListener('load', () => {
      const { body } = el.contentDocument
      const observer = new MutationObserver(() => resolve(body.textContent, close()))
      observer.observe(body, { childList: true })
    })
    document.body.append(el)
  })
}

function fallback_module () {
  return { drive: { 'data/': { 'open.json': { raw: [] } } } }
}

// the results go onto the page, so they can be read without opening the console
function check (name, ok, note = '') {
  log(`${ok ? 'ok' : 'not ok'} ${name}${note ? `  (${note})` : ''}`, ok)
  if (!ok) failed++
}

// the end result goes on top, so it's seen without scrolling
function done () {
  if (!second && !failed) return // the 2nd load shows the result
  log(failed ? `${failed} failed` : 'all good', !failed, true)
  if (failed) throw new Error('open-app tests failed')
}

// green for ok, red for not ok
function log (line, ok, on_top) {
  const pre = Object.assign(document.createElement('pre'), { textContent: line })
  pre.style.color = ok ? 'green' : 'red'
  if (on_top) document.body.prepend(pre)
  else document.body.append(pre)
}

// true if the function throws
function fails (fn) {
  try { fn() } catch (error) { return true }
  return false
}
