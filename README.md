# Plaid API Quickstart

This repository was initially cloned from from Plaid's [quickstart](https://github.com/plaid/quickstart).

## Session Storage

In the inital `quickstart` repo, the Node backend stores the Plaid access_token as a global in-memory variable. This means the token is lost on every server restart, and the app only supports a single linked user at a time — requiring the full Link flow to be repeated each time.

This quickstart adds server-side session management so a completed Link flow persists across restarts and supports multiple concurrent users.

How it works:

- After a successful Link flow, the server generates a cryptographically random session ID and stores the access_token (keyed by that ID) in Redis with a 30-day rolling expiry
- The session ID is sent to the browser as an HttpOnly, SameSite=Lax cookie — the token itself is never exposed to the frontend
- On subsequent requests, the session cookie is validated and the token is retrieved from Redis automatically

## Start up

### Backend

`docker-compose up`
`npm install`
`npm start`

