# Milestone 2: ideas

Nothing here is decided yet. Milestone 1 runs only on your Mac while it's open, has no login and stores nothing.

## Wanted

- Host the app in the cloud, so it works without your Mac.
- Add a login. Nobody else uses the app today, but a hosted app needs one.

## Questions to answer first

- Where should it run? Vercel, a container on a cloud provider and a small virtual server all run Next.js.
- Which BrickLink token does the host use? BrickLink ties each token to an IP address, so the host needs a token for its own address or a token registered with 0.0.0.0, which accepts any address.
- How does the host keep the four BrickLink credentials secret?
- Which login fits a single user: a password, a passkey, or a sign-in provider such as GitHub or Google?

## Ideas that hosting makes possible

- Push notifications. BrickLink can POST to a callback URL when an order arrives or changes, which needs an address the internet can reach. The manual says delivery isn't guaranteed, so the app would still fetch orders when you open it.
- Storage. A database could remember the lines you tick off as picked.
