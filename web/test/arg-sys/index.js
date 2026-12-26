// `arg` is for the datashell boot: which sys bundle to load
// `env` is for the sys bundle: it reads it with `statedb.admin().env`
const env = { version: 'latest', app: 'bundle.js' }
const arg = { sys: 'sys/sys.bundle.js' }
const url = '../../../shim.js'
const src = `${url}?${new URLSearchParams(env)}#${new URLSearchParams(arg)}`
this.open ? document.body.append(Object.assign(document.createElement('script'), { src })) : importScripts(src)
