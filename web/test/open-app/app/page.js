// the app that ../page.js opens: it counts its starts in its drive and tells the sys what it has
const STATE = require('STATE')
const statedb = STATE(__filename)
const { env, open } = statedb.admin()
const { sdb } = statedb(fallback_module)

main()

async function main () {
  await sdb.watch(() => {})
  const note = await sdb.drive.get('data/note.txt')
  const { raw } = await sdb.drive.get('data/starts.txt')
  const starts = raw + 'x'
  await sdb.drive.put('data/starts.txt', starts)
  document.body.append(`${env.name}: ${starts}`)
  // @TODO: use the channel between the sys and the app once it's there
  const started = { env, note: note.raw, starts: starts.length - 1, can_open: !!open }
  window.parent.postMessage(started, '*')
}

function fallback_module () {
  return {
    drive: { 'data/': { 'note.txt': { $ref: 'note.txt' }, 'starts.txt': { raw: '-' } } }
  }
}
