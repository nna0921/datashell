# lib

the internal modules of datashell, each one is a folder in `node_modules/` with its own README. the words they use are in [doc/vault/GLOSSARY.md](../doc/vault/GLOSSARY.md)

**the vault**
- [vault-base](node_modules/vault-base/README.md) the vault, one autobase with 2 views, the bee (automap) and the audit log (auditcore)
- [vault-records](node_modules/vault-records/README.md) every key the vault bee uses, in one place
- [automap](node_modules/automap/README.md) a key value store many devices write to, autobase + hyperbee
- [auditcore](node_modules/auditcore/README.md) an append only audit log many devices write to, on autobase
- [autodisk](node_modules/autodisk/README.md) a file system many devices write to, autobase + hyperdrive
- [sdb-disk](node_modules/sdb-disk/README.md) a folder of the one autodisk of an app as a disk of its own, with the calls of a hyperdrive

**the identity**
- [identity](node_modules/identity/README.md) one identity on many devices, it puts networking and the vault together
- [identity-networking](node_modules/identity-networking/README.md) the p2p connections of the identity
- [identity-operations](node_modules/identity-operations/README.md) reading and writing the vault for the identity, with the audit log
- [pairing-manager](node_modules/pairing-manager/README.md) blind pairing, how a new device gets into the vault
- [datastructure-manager](node_modules/datastructure-manager/README.md) the hypercore structures an app asks for, the identity needs it to open them
- [crypto-helpers](node_modules/crypto-helpers/README.md) small crypto functions the others share

**the next vault base** (the vault above moves onto these once they work)
- [hypercore-archive](node_modules/hypercore-archive/README.md) a drop in for hypercore that keeps every path of a core and signs from outside
- [hyper-signer](node_modules/hyper-signer/README.md) signs for hypercore-archive cores from outside, the secret keys stay inside it
- [archive-store](node_modules/archive-store/README.md) a corestore that only makes hypercore-archive cores and leaves every key to a signer
- [autocore](node_modules/autocore/README.md) many writers, one structure, with the consensus passed in (only its first system core is built)
- [hyperwakeup](node_modules/hyperwakeup/README.md) tells peers which cores have new blocks, without opening all of them (proposal)
- [autoauto](node_modules/autoauto/README.md) a structure whose members are people, not devices (proposal)
- [ownbase](node_modules/ownbase/README.md) the identity of one person on autocore, with the masterfeed (proposal)
- [orgbase](node_modules/orgbase/README.md) a structure many people write to, on autoauto (proposal)

**the browser side** (the worker the daemon talks to, `lib/vault-worker.js`, is still in p2p-news-app, it comes with our `datashell.js`)
- [daemon](node_modules/daemon/README.md) the datashell daemon in the browser, the vault runs in a worker and every tab talks to it
- [message](node_modules/message/README.md) makes our messages, `{ head, refs, type, data, meta }`
- [webrtc-bridge](node_modules/webrtc-bridge/README.md) webrtc for the vault worker, a tab makes the real connection and the worker drives it

**debugging**
- [debug-protocol](node_modules/debug-protocol/README.md) a parent page runs debug scripts in a datashell page in an iframe and ends them, run and end over postMessage
- [iframe-runtime](node_modules/iframe-runtime/README.md) runs code in an iframe of its own, controlled or sandboxed
- [virtual-device](node_modules/virtual-device/README.md) makes local iframe devices and links them
- [debug-script](node_modules/debug-script/README.md) the api a debug script gets, it runs in a worker and the page ends it with terminate()

**tools**
- [relay](node_modules/relay/README.md) the dht relay a browser uses to reach the p2p network
- [dat-localhost](node_modules/dat-localhost/README.md) moves a page opened on a local ip to `dat.localhost`, so it gets its own browser storage
- [sleep-watch](node_modules/sleep-watch/README.md) tells a bot when the machine went to sleep, and on linux right before it does
- [local-storage-shim](node_modules/local-storage-shim/README.md) a small `localStorage` for the cli, kept in a json file
- [performance-monitor](node_modules/performance-monitor/README.md) how busy a page is, its memory and storage, sampled every few seconds
