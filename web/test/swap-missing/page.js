// run with: npx budo web/test/swap-missing/page.js:bundle.js --port 9978 -- -i STATE --full-paths
// then open http://localhost:9978/#dev=http://localhost:9978/lib/node_modules/ in a new tab and look at the page
// switching a dataset type to a named dataset (e.g. a "rainbow" style) must throw if a node that
// uses that type has no dataset with that name, and must not switch anything then
localStorage.clear() // start fresh: STATE can't load copies from saved data yet (see the notes in #39)
const STATE = require('STATE')
const statedb = STATE(__filename)
statedb.admin()
const { sdb } = statedb(fallback_module)
const child = require('child')

let failed = 0
main().catch(error => check('the test ran without an unexpected error', false, error.message)).then(done)

async function main () {
  const subs = await sdb.watch(() => {})
  await child(subs[0])
  const users = nodes_using('style')
  const others = users.filter(node => node.id !== sdb.id)
  check('1. the page and the child both use style/', users.length >= 2 && others.length >= 1, users.map(node => node.id).join(', '))

  register_rainbow([sdb.id])
  const error = throws(() => sdb.admin.swtch({ type: 'style', name: 'rainbow' }))
  check('2. switching to rainbow throws while the child has no rainbow', !!error, error ? error.message : 'no error')
  check('3. the error names every node without rainbow', !!error && others.every(node => error.message.includes(node.id)), others.map(node => node.id).join(', '))
  check('4. nothing was switched', active_names('style').every(name => name === 'default'), active_names('style').join(', '))

  register_rainbow(others.map(node => node.id))
  const no_error = throws(() => sdb.admin.swtch({ type: 'style', name: 'rainbow' }))
  check('5. with rainbow on every node, switching works', !no_error, no_error && no_error.message)
}

function fallback_module () {
  return {
    _: { child: { $: '', 0: '', mapping: { style: 'style' } } }, // one copy of `child`, its style/ is the page's style/
    drive: { 'style/': { 'theme.css': { raw: 'body { color: blue }' } } }
  }
}

// every node that has a dataset of this type as input
function nodes_using (type) {
  const all = sdb.admin.get_all()
  return Object.values(all).filter(entry => entry.inputs && entry.inputs.some(id => all[id] && all[id].type === type))
}

// the name of the active dataset of this type, for each node that uses it
function active_names (type) {
  const all = sdb.admin.get_all()
  return nodes_using(type).map(node => node.inputs.map(id => all[id]).find(dataset => dataset && dataset.type === type).name)
}

// adds a "rainbow" style dataset to each of these nodes
function register_rainbow (ids) {
  const dataset = Object.fromEntries(ids.map(id => [id, { 'theme.css': { raw: 'body { color: red }' } }]))
  sdb.admin.register({ type: 'style', name: 'rainbow', dataset })
}

// results go onto the page: the shim turns off console.log for page code (shim.js, glob.console)
function check (name, ok, note = '') {
  log(`${ok ? 'ok' : 'not ok'} ${name}${note ? `  (${note})` : ''}`, ok)
  if (!ok) failed++
}

// the end result goes on top, so it's seen without scrolling
function done () {
  log(failed ? `${failed} failed` : 'all good', !failed, true)
  if (failed) throw new Error('swap-missing tests failed')
}

// green for ok, red for not ok
function log (line, ok, on_top) {
  const pre = Object.assign(document.createElement('pre'), { textContent: line })
  pre.style.color = ok ? 'green' : 'red'
  if (on_top) document.body.prepend(pre)
  else document.body.append(pre)
}

// gives back the error if the function throws, or false
function throws (fn) {
  try { fn(); return false } catch (error) { return error }
}
