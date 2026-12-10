# Street Racing Multiplayer

The room service relays room membership and live car/score updates. Race rendering and physics still run in each player's browser.

Street Racing offers **Solo Drive** (endless), **Race Bots** (a local 1.8 km race against three AI drivers), and **Race Online** (private rooms for up to eight people). Bot races run entirely in the browser; online races require the multiplayer service below.

## Local development

Run these commands in separate terminals:

```sh
npm run multiplayer
npm run dev -- --host 0.0.0.0
```

Open the Vite URL and choose **Race Online** from Street Racing. In development, the multiplayer setting defaults to `ws://<app-host>:3001/multiplayer`; use **Test connection** to verify it. Set the server URL in multiplayer settings if your server uses another address.

Set **Shareable app URL** to an address other players can reach, such as `http://<host-lan-ip>:3001` on a LAN or your public HTTPS domain. `localhost` and `127.0.0.1` only work on the host computer. On a LAN, run the multiplayer server on the host and allow port `3001` through the host firewall.

## GitHub Pages

GitHub Pages hosts the Vite frontend only; it cannot run the Node.js WebSocket room server. In repository **Settings → Pages**, choose **Deploy from a branch**, then select the `gh-pages` branch and `/ (root)` folder. The `npm run deploy` command builds the site with the repository URL path and publishes `dist` to that branch. The workflow in `.github/workflows/ci.yml` checks builds and tests but does not deploy.

The default site URL for this repository is `https://georgeahamian.github.io/learn_portal/`. The build includes the repository base path and SPA fallback so direct routes and invite links load correctly.

To publish an update, install dependencies with `npm ci`, then run `npm run deploy`. This builds the app and pushes the generated site to `gh-pages`.

To enable online rooms on the deployed site:

1. Deploy `server/multiplayer.js` to a Node.js host that supports WebSocket upgrades and HTTPS.
2. Set `VITE_MULTIPLAYER_URL` to the public endpoint, for example `wss://your-server.example.com/multiplayer`, in the environment where you run `npm run deploy`.
3. For a custom Pages domain, update the `homepage` value and change the `--base` argument in `package.json`'s `predeploy` script to `/`.

Without `VITE_MULTIPLAYER_URL`, online multiplayer starts disabled on Pages. Solo Drive and Race Bots remain available. The runtime multiplayer settings can also be edited from the Race Online panel.

## Hosting

Build and run the combined app and multiplayer service:

```sh
npm run build
npm start
```

The server serves `dist` and the `/multiplayer` WebSocket endpoint on the same port. The production multiplayer setting defaults to the current host and `/multiplayer`; use `wss://` when connecting through HTTPS. Put it behind a public HTTPS reverse proxy that supports WebSocket upgrades so invite links work over the internet. Set `PORT` for the listening port. Optionally set `MULTIPLAYER_ALLOWED_ORIGINS` to a comma-separated list of allowed browser origins.

Rooms are temporary, limited to eight players, and are removed after three hours without activity or when the server restarts. The host chooses when to start; players launch the same track together.
