# P2P System Glossary

This document explains the main terms and concepts used across the p2p architecture so everyone has the same understanding of how things work.

## Identity & People

### [User](../../lib/node_modules/identity/README.md)

A person using the system. Technically, a user is defined by their **recovery phrase** (only the first device makes it, its shown once and never saved, every device knows its public key from the vault as `user/public_key`).

### Peer

Another person (or external user) on the network. From your perspective, anyone not sharing your recovery phrase is a peer.

## Devices & Environments

### Device (Real Device)

A physical device or separate digital environment used by a user (like a laptop, phone, or even a completely different browser).

### [Virtual Device](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/test/README.md)

A simulated device running inside a browser tab (usually using sandboxed iframes). It behaves like a real device cryptographically, with its own keys, and is useful for testing, simulating users, or running sandboxed desktop-like environments.

### Bare/CLI Peer

A node running in a terminal using the Bare runtime (or Node.js). It integrates with the same core data layer, Vault system, and Datashell concepts, offering a terminal-based interface (`clisys-ui.js` and `cliapp-ui.js`) without a graphical browser environment.

## Apps & Data Contexts

### Data-Pod

An isolated data space that lets you run the same app multiple times with completely separate data.

### User Profile

A special type of data-pod used in social or identity-focused apps (like `p2p-news-app`). Utility apps (like calculators) usually use the term "data-pod" instead since there's no real concept of a profile.

### App

Any application installed and running on a device or virtual device (for example `p2p-news-app`).

### Background App

An app running full-screen in the background inside devkit.

### Vault App (or System-UI)

The identity and data management app. Similar to a crypto wallet, except it manages identities, devices, and data instead of coins.

### Datashell

The frontend framework/shell used for building modular VanillaJS apps. It connects frontend UI components to the peer-to-peer data layer.

### Devkit

A tiling window manager environment that runs multiple apps, handles split screens, and shows active profiles through Vault integration.

## Vaults & Storage

### Root Vault

The main vault-ui that manages the primary identity. It has access to the recovery phrase and handles syncing/replication across paired devices.

### Sub Vault (or App Vault)

A smaller, restricted vault-ui used by apps, virtual devices, or data-pods. It only exposes the part of the data tree relevant to that context so apps don't get unrestricted access to everything.

## Networking & Lifecycle

### [Pairing](../../lib/node_modules/pairing-manager/README.md)

Connecting a new device (real or virtual) to an existing identity so multiple devices can share the same data and behave as the same user.

### [Pairing Code](../../lib/node_modules/pairing-manager/README.md)

A code used when connecting your own devices together (for example laptop ↔ phone). This is only for your own devices, not for inviting other users.

### Background Sync

The root vault automatically opens and replicates data structures for data-pods in the background across paired devices. This keeps syncing fast without exposing presence to external peers.

### [Relay Server](../../lib/node_modules/relay/README.md)

A server that helps browsers connect with each other since browsers don't support true direct peer-to-peer connections. Can run locally or in the cloud.

## [Autobase & Hypercore](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/autobase-checks.md)

What each word means in autobase 7.28.2 / hypercore 11.40.3 (our versions). The checks that show it are behind the section name and each word.

### Hypercore

An append only log. Every block is in a merkle tree, and the key owner (or a group of signers) signs the tree hash together with the length, the fork and the manifest hash. Readers only accept what verifies against that signature.

### [Fork](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/fork-check.js)

A number in a hypercore that goes up on every truncate. It is part of what gets signed (`treeSignable` in hypercore `lib/caps.js`), not part of the tree hash, so the same blocks on another fork have the same hash and another signature (`fork-check.js` 2b).

### [Writer (Input Core)](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/removed-indexer-check.js)

A device's own hypercore that an autobase reads from, signed only by that device. A writer stays the only one who can sign its core, also after it was removed (`removed-indexer-check.js`).

### [Indexer](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/autobase-model.md#3-a-second-device)

A writer whose writes decide what is final and who signs the view and system cores. A core needs `Math.min(n, (n >> 1) + 1)` of the n indexers to sign (autobase `lib/store.js`), so 2 indexers need both. In an orgbase the indexers are like the maintainers of a github repo, the people who can merge. In an ownbase they are the persons own devices. The word may change later.

### [Ack](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/autobase-model.md#2-appending)

An indexer appending a node without a value (`append(null)` in autobase `ack()`), it only links what that indexer has seen, so the writes of others get indexed when it has nothing to write itself.

### [System Core](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/autobase-model.md#1-making-a-base)

Autobase's own core, it keeps the writers, the indexers and which view key was at which length (`getIndexedInfo(length)`).

### [View](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/view-history-check.js)

What `apply` writes, one hypercore per view, signed by the indexers. Its key changes when the indexers change (`view-history-check.js`).

### [Session (`base.view`)](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/fork-check.js)

Autobase's own session over a view core on one device. It forks on every reorder and differently on each device, the signed view core under it stays on fork 0 (`fork-check.js`).

### [Reorder](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/autobase-model.md)

New nodes come in that go before nodes already applied, autobase undoes the view in memory and runs `apply` again. It only happens above `indexedLength`.

### [indexedLength](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/index-sign-check.js)

How far this device sees the order of the system core as final, from the indexers writes it has (`base.indexedLength`). With 2 indexers a device alone indexes nothing new (`index-sign-check.js`).

### [signedLength](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/index-sign-check.js)

How far enough indexers signed a core (`base.signedLength` for the system core, `view.signedLength` for a view). signedLength <= indexedLength <= length, and neither goes down (`index-sign-check.js`).

### [Prologue](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/prologue-check.js)

`{ hash, length }` at the start of a new view or system core after the indexers changed, the old data up to that length. It doesnt point to the old key (`view-history-check.js`).

### [Fast Forward](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/removed-indexer-check.js)

A new peer starts from the signed state instead of applying every node from the start, on by default (`fastForward: false` turns it off). A peer that fast forwards doesnt need old writer blocks (`removed-indexer-check.js`).

## [Autobee](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/autobase-autobee.md)

Autobee 2.14.0, its own module (not built on autobase). Tested as described behind the section name.

### [Weight](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/autobee-finality-check.js)

Orders nodes that dont link each other, before the time and the key. An indexer gets 2, a plain writer 1, the initiator `bootstrapWeight` (default 2). A writer can give out at most its own weight.

### [Approval](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/autobase-autobee.md)

A note in a writer's node that gives a just added writer its weight. Until the new writer writes a node that points to it (its `witness`), its weight is 0 (`lib/witness.js`).

### [Timestamp](https://github.com/af44n/p2p-news-app/blob/27ee1ac0b73fec175095197a4b3268a555256b4a/docs/autobee-time-check.js)

The writer's own clock, never earlier than the newest time it has seen. Only more than 2 hours in the future is held back (`MAX_FORWARD_TIME_DRIFT`), until the clocks catch up.

## The next vault base

### [Path](../../lib/node_modules/hypercore-archive/README.md)

One line of blocks in a hypercore-archive. Every path starts from the empty core and only grows. A truncate starts a new path and the old one is kept, so `truncate(2)` on a core with 3 blocks gives fork 1 length 2 next to the old fork 0 length 3. `core.path` is the path the core is on now, that one is called main, `core.ls()` lists all of them. All the paths of one core together are its tree.

### [Merkle Mountain Range (MMR)](../../lib/node_modules/hypercore-archive/DESIGN.md)

What every hypercore, and every path of a hypercore-archive, has for its proofs. With 4, 8 or 16 blocks it is one merkle tree. With 7 blocks it is 3 of them, over 4, 2 and 1 blocks, and the top of each one is a peak. All peaks together are hashed to the root hash, and that is what the writer signs. So a block is proven by the hashes from it up to its peak, and the other peaks.

### Recovery phrase

The words the first device of a person shows once when it makes the identity, they are never saved. With them a new device becomes that person again when every device is gone. It was called seed phrase, recovery phrase is easier to understand, and seed stays free for seeding.

### Seeding

Serving a dataset to others on the swarm, like in bittorrent.

### [Switch block](../../lib/node_modules/autocore/DESIGN.md)

The one block an old system core gets when its indexers change. It names the next system core, and that one points back to the old one, so a peer can walk forward and back. Who has to sign it is up to the consensus. The name isnt final, other ideas are sequel and prequel block, epilogue (next to the prologue that points back), or head and tail.

### Swap

Changing the rules of a structure at runtime, its consensus or its application (`open`, `apply`). It only works if the rules it has allow it, like a smart contract that has a way to update itself built in.
