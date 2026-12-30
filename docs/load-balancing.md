# Load balancing

The website runs as three copies on one server. nginx, already in front of it, gives each
new request to the copy with the fewest open requests. If a copy stops, nginx asks another
one, so visitors don't notice.

```
visitors → nginx → 127.0.0.1:3101
                 → 127.0.0.1:3102
                 → 127.0.0.1:3103
```

This covers a crashed or busy copy, and updates without downtime. It does not cover the
whole server going down: that needs a second server (see the end).

| File | Purpose |
| --- | --- |
| `deploy/nginx/openvals-upstream.conf` | The list of copies, and the API limit |
| `deploy/nginx/openvals-locations.conf` | How requests are passed on |
| `deploy/systemd/openvals-web@.service` | Runs one copy and restarts it if it stops |
| `deploy/rolling-restart.sh` | Restarts the copies one at a time |
| `/api/health` | Answers `{"status":"ok"}` while a copy is running |

## Set up once

These files assume Linux with systemd, a user called `openvals`, and this folder layout.
Change them if the server differs.

```
/srv/openvals-website/releases/<date>   one folder for each build
/srv/openvals-website/current           link to the build in use
```

1. Put a build in place (steps 1 and 2 of "Update the website").
2. Start the copies. The current website keeps running meanwhile.

   ```bash
   sudo cp deploy/systemd/openvals-web@.service /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now openvals-web@3101 openvals-web@3102 openvals-web@3103
   curl http://127.0.0.1:3101/api/health
   ```

3. Install the nginx files.

   ```bash
   sudo cp deploy/nginx/openvals-upstream.conf /etc/nginx/conf.d/
   sudo mkdir -p /etc/nginx/snippets
   sudo cp deploy/nginx/openvals-locations.conf /etc/nginx/snippets/
   ```

4. In the existing HTTPS `server` block for openvalidations.com, replace the current
   `location /` with this line. Keep the certificate lines, and a copy of the old file.

   ```nginx
   include /etc/nginx/snippets/openvals-locations.conf;
   ```

5. Check, then switch over: `sudo nginx -t && sudo systemctl reload nginx`
6. Once the site works, stop the old single process.

To undo, put the old `location /` back and reload nginx.

## Update the website

1. Get the new code into a new folder under `releases/`, with the server's `.env.local`.
2. In that folder, run `npm ci && npm run build`.
3. Point `current` to it: `ln -sfn /srv/openvals-website/releases/<date> /srv/openvals-website/current`
4. Restart the copies: `sudo deploy/rolling-restart.sh`

Don't build inside the folder in use: the running copies would lose their files. To go back
to an earlier build, point `current` to its folder and repeat step 4.

## Good to know

- **Number of copies:** a copy uses a few hundred MB of memory. Start with no more copies than
  processor cores. To add one, enable `openvals-web@3104` and add it to the upstream file.
- **API limit:** each visitor address may make 20 requests a second to `/api/`, with bursts
  of 60, then gets a 429 answer. If a proxy such as Cloudflare is put in front, set nginx's
  `real_ip_header` first, or all visitors count as one.
- **Cached pages** are on disk. The copies share the folder, so they share the pages.
- **A second server:** list its address in the upstream file and let its copies listen on the
  private network. Each server then keeps its own cached pages, which can differ for a few
  minutes, and nginx itself needs a backup too.
