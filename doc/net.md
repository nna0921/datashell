# net

`net` provides a shared message router for component-to-component communication.

## API

```js
const net = require('net')

const { io, _ } = net(id)
io.on = {
  up: io_up(),
  petname: io_petname()
}
if (invite) io.accept(invite)
```

`net(id)` returns:

- `io.invite(name, ids)`
- `io.accept(invite)`
- `io.on`
- `_`

## Invite / Accept Flow

A parent creates an invite for a child:

```js
const child = await dependency(subs[0], io.invite('petname', { up: id }))
```

The child accepts that invite:

```js
async function dependency (opts, invite) {
  const { id } = await get(opts.sid)
  const { io, _ } = net(id)
  io.on = {
    up: io_up()
  }
  if (invite) io.accept(invite)
}
```

Flow:

- Parent registers handlers on `io.on`
- Parent passes `io.invite(name, ids)` to the child
- Child calls `io.accept(invite)`
- `net` wires both directions and creates `_` channel helpers automatically
- Components send by channel name, not by constructing `message.head` manually

## Messages Sent Before `accept`

A parent can use `_.petname` right after `io.invite('petname', ids)`. What it sends before the child accepts is held, and delivered in order inside the child's `io.accept(invite)`. So the child's handlers can already run before `accept` returns.

If such a handler sends on to another component, that component has to be invited already. So before calling `io.accept(invite)`:

- set `io.on` and everything the handlers use
- create the invites of all components the handlers send to

```js
io.on = { up: io_up(), child: io_child() }
const child_invite = io.invite('child', { up: id })
if (invite) io.accept(invite) // held messages arrive here, `_.child` already works
const el = await child(subs[0], child_invite)
```

Inviting more components after `accept` still works, for the messages that arrive after that.

## Sending Messages

After `invite` / `accept` completes, each registered channel gets a callable helper on `_`.

Example:

```js
_.petname(type, refs, data)
```

Each channel helper has this shape:

```js
_.petname = send
_.petname.channel === 'petname'
_.petname.to === 'connected_recipient_id'
```

This call automatically creates:

- `head`
- `meta.time`
- `meta.stack`

and returns `head`.

So you should not manually build:

```js
{ head, refs, type, data }
```

in net-based communication.

## `_.petname(type, refs, data)`

Signature:

```js
_.petname(type, refs = {}, data = null)
```

Example response to an incoming message:

```js
function io_petname () {
  const on_message = {
    response: handle_response
  }
  return protocol

  function protocol (msg) {
    const handler = on_message[msg.type] || fail
    handler(msg)
  }

  function handle_response (msg) {
    _.petname('done', { ok: true }, { cause: msg.head })
  }
}
```

Use `refs.cause` when a message is derived from another message:

```js
_.petname('done', data, { cause: msg.head })
```

Use `{}` for UI/root-originated messages:

```js
_.up && _.up('ui_focus', { type: 'wizard_hat', sid: opts.sid }, {})
```

## Recommended Component Pattern

```js
module.exports = mycomponent

async function mycomponent (opts, invite) {
  const { id, sdb } = await get(opts.sid)
  const { io, _ } = net(id)

  io.on = {
    up: io_up(),
    petname: io_petname()
  }

  if (invite) io.accept(invite)

  const child = await dependency({ ...subs[0], ids: { up: id } }, io.invite('petname', { up: id }))

  return el

  function io_up () {
    const on_message = {
      some_type: handle_some_type
    }
    return protocol

    function protocol (msg) {
      const handler = on_message[msg.type] || fail
      handler(msg)
    }
  }

  function io_petname () {
    const on_message = {
      some_type: handle_some_type
    }
    return protocol

    function protocol (msg) {
      const handler = on_message[msg.type] || fail
      handler(msg)
    }
  }
}
```

## Routing Notes

`net` forwards automatically based on the recipient in `head`.

That means components using `net` should not add extra manual forwarding just to move a message across already-connected net channels.

Use channel helpers directly:

```js
_.action_bar(msg.type, msg.data, { cause: msg.head })
_.up && _.up('render_form', data, { cause: msg.head })
```

instead of rebuilding a full message object.