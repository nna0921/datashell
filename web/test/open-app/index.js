const env = { version: 'latest', app: 'app/app.bundle.js' }
const arg = { sys: 'sys.bundle.js' }
const url = '../../../shim.js'
const src = `${url}?${new URLSearchParams(env)}#${new URLSearchParams(arg)}`
this.open ? document.body.append(Object.assign(document.createElement('script'), { src })) : importScripts(src)
