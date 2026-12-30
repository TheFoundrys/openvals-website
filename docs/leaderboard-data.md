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
