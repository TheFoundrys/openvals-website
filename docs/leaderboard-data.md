# Leaderboard data

`npm run sync-tracker` reads every evaluation run and rewrites the data files behind the
leaderboard, model pages, OpenVals Index and Latest Reports. It also runs before each build.
Commit the files it changes.

It reads the `model_validations` table of the benchmark database when these are set, in
`.env.local` or on the machine:

```
BENCHMARK_DB_HOST=
BENCHMARK_DB_PORT=5432
BENCHMARK_DB_NAME=
BENCHMARK_DB_USER=
BENCHMARK_DB_PASSWORD=
```

- **Never commit these values.** The repository is public.
- The database is on a private network, so the machine must be on that network or its VPN.
- If the database can't be reached, `npm run sync-tracker` stops with an error and changes
  nothing. A build carries on with the data files already in the repository.
- Without `BENCHMARK_DB_HOST`, runs come from the Excel tracker on SharePoint. The scheduled
  GitHub sync still works this way, because GitHub can't reach the private network.

`node scripts/benchmarkDb.js` checks the connection and lists the tables.

## Automatic updates on the live server

The data is built into the pages, so new data needs a new build. Twice a day,
`deploy/update-leaderboard.sh` reads the database. If something changed, it rebuilds the
website version in use and switches to it without downtime. If anything fails, the website
stays as it was.

Set this up after [load balancing](load-balancing.md), which it relies on:

1. Add the `BENCHMARK_DB_*` values to `.env.local` in `/srv/openvals-website/current`, and
   check them there with `node scripts/benchmarkDb.js`.
2. Install and start the schedule:

   ```bash
   sudo cp deploy/systemd/openvals-leaderboard.* /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now openvals-leaderboard.timer
   ```

3. Run it once now, and read what it did:

   ```bash
   sudo systemctl start openvals-leaderboard
   journalctl -u openvals-leaderboard -n 50
   ```

The GitHub sync can stay on: it keeps the repository's copy of the data fresh, and builds on
the server read the database anyway.
