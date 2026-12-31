// `arg` is for the datashell boot: which sys bundle to load
// `env` is the config of the sys bundle: its fallback gets it as `opts`
const env = { version: 'latest', app: 'bundle.js' }
const arg = { sys: 'sys/sys.bundle.js' }
const url = '../../../shim.js'
const src = `${url}?${new URLSearchParams(env)}#${new URLSearchParams(arg)}`
this.open ? document.body.append(Object.assign(document.createElement('script'), { src })) : importScripts(src)
