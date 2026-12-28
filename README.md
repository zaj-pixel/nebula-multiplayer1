# Nebula Multiplayer starter

A basic WebSocket room server for a Nebula HTML game prototype.

## Run locally
1. Install Node.js 20+
2. In this folder run: `npm install`
3. Run: `npm start`
4. Server listens on port 10000 (or `PORT` environment variable)

Messages are JSON over WebSocket:
- Client -> `{ "type":"join", "room":"ABC12", "name":"Zaid", "skin":"neon", "pet":"snake" }`
- Server -> `joined` with assigned player ID and current room players
- Client -> `{ "type":"state", "x":12, "y":44, "mass":150, "skin":"neon", "pet":"snake" }`
- Server -> `playerState` broadcast to other room members
- Client -> `{ "type":"leave" }`

This is a starter backend, not a finished competitive multiplayer game. The existing HTML client still needs WebSocket integration, rendering of remote players, and server-authoritative collision, mass, split, ability, and skin asset handling. Do not expose it as production game until those are implemented and tested.
