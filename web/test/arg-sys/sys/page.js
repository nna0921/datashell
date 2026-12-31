// run with:
//   (cd web/test/arg-sys/sys && npx browserify page.js -i STATE -o sys.bundle.js)
//   npx http-server . -p 9975 -c-1 --cors
// then open in a new private window and look at the page:
// http://localhost:9975/web/test/arg-sys/#sys=bundle.js&dev=http://localhost:9975/lib/node_modules/
// `arg.sys` in index.js loads this sys bundle instead of the bundle.js of the page. the sys bundle
// is in another folder, like devkit's is in another repository, and has its own files next to it
const STATE = require('STATE')
const statedb = STATE(__filename)
statedb.admin()
const { sdb } = statedb(fallback_module)
const child = require('child')

let failed = 0
main().catch(error => check('the test ran without an unexpected error', false, error)).then(done)

async function main () {
  check('1. arg.sys loads the sys bundle, `#sys=` in the page url is ignored', true)
  const subs = await sdb.watch(() => {})
  const { raw: config } = await sdb.drive.get('config/config.json')
  check('2. its fallback gets the config of index.js', config.app === 'bundle.js', config.app)
  const note = await sdb.drive.get('notes/note.txt')
  const from_sys = note.raw === 'note of the sys'
  check('3. a $ref file comes from the folder of the sys bundle', from_sys, note.raw)
  const { drive } = await child(subs[0])
  const { raw } = await drive.get('notes/child.txt')
  check('4. a file of a package comes from there too', raw === 'note of the child', raw)
  const other = new URL('note.txt', location.href)
  other.hostname = '127.0.0.1' // the same server, but another origin than localhost
  const text = await (await fetch(other)).text()
  check('5. a module can fetch from another origin', text === 'note of the page', text)
}

function fallback_module (config) {
  return {
    _: { child: { $: '', 0: '', mapping: { notes: 'notes' } } },
    drive: {
      'config/': { 'config.json': { raw: config } },
      'notes/': { 'note.txt': { $ref: 'note.txt' } }
    }
  }
}

// the results go onto the page, so they can be read without opening the console
function check (name, ok, note = '') {
  log(`${ok ? 'ok' : 'not ok'} ${name}${note ? `  (${note})` : ''}`, ok)
  if (!ok) failed++
}

// the end result goes on top, so it's seen without scrolling
function done () {
  log(failed ? `${failed} failed` : 'all good', !failed, true)
  if (failed) throw new Error('arg-sys tests failed')
}

// green for ok, red for not ok
function log (line, ok, on_top) {
  const pre = Object.assign(document.createElement('pre'), { textContent: line })
  pre.style.color = ok ? 'green' : 'red'
  if (on_top) document.body.prepend(pre)
  else document.body.append(pre)
}
