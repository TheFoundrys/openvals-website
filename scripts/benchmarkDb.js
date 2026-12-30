const { Client } = require('pg');

// Benchmark database settings come from BENCHMARK_DB_* in .env.local (never committed)
try {
  process.loadEnvFile(require('path').join(__dirname, '..', '.env.local'));
} catch {
  // No .env.local: use the variables already set
}

/** Runs `work` with a read-only connection to the benchmark database */
async function withBenchmarkDb(work) {
  const { BENCHMARK_DB_HOST, BENCHMARK_DB_PORT, BENCHMARK_DB_NAME, BENCHMARK_DB_USER, BENCHMARK_DB_PASSWORD } = process.env;
  if (!BENCHMARK_DB_HOST || !BENCHMARK_DB_PASSWORD) {
    throw new Error('Set BENCHMARK_DB_HOST and BENCHMARK_DB_PASSWORD in .env.local');
  }
  const client = new Client({
    host: BENCHMARK_DB_HOST,
    port: Number(BENCHMARK_DB_PORT || 5432),
    database: BENCHMARK_DB_NAME,
    user: BENCHMARK_DB_USER,
    password: BENCHMARK_DB_PASSWORD,
    connectionTimeoutMillis: 8000,
    options: '-c default_transaction_read_only=on',
  });
  await client.connect();
  try {
    return await work(client);
  } finally {
    await client.end();
  }
}

/** Whether this machine is set up to read the benchmark database */
const isDbConfigured = () => Boolean(process.env.BENCHMARK_DB_HOST);

/**
 * Every evaluation run, in the tracker sheet's column order (see parseRow in
 * syncTracker.js). `index` is the run's row in the sheet, counted from 0.
 */
function loadTrackerRows() {
  return withBenchmarkDb(async (client) => {
    // Subtracting the dates gives the day number Excel uses
    const { rows } = await client.query(`
      SELECT excel_row, validation_date - DATE '1899-12-30' AS day, validator, model_name, parameters, size, provider,
             accuracy, semantic, latency, factuality, hallucination, safety, reliability, drs
      FROM model_validations
      ORDER BY sheet, excel_row`);
    return rows.map((r) => ({
      index: r.excel_row - 1,
      cells: [
        r.day, r.validator, r.model_name, r.parameters, r.size, r.provider,
        null, null, null, null, null, null, null, null, // datasets: not used by the site
        r.accuracy, r.semantic, r.latency, r.factuality, r.hallucination, r.safety, r.reliability, r.drs,
      ],
    }));
  });
}

/** node scripts/benchmarkDb.js — lists the tables, their columns and row counts */
async function describe(client) {
  const { rows } = await client.query(`
    SELECT table_schema AS schema, table_name AS name,
           string_agg(column_name || ' ' || data_type, ', ' ORDER BY ordinal_position) AS columns
    FROM information_schema.columns
    WHERE table_schema NOT IN ('pg_catalog', 'information_schema')
    GROUP BY 1, 2 ORDER BY 1, 2`);
  for (const { schema, name, columns } of rows) {
    const { rows: [{ count }] } = await client.query(
      `SELECT count(*) FROM ${client.escapeIdentifier(schema)}.${client.escapeIdentifier(name)}`
    );
    console.log(`${schema}.${name} (${count} rows)\n  ${columns}\n`);
  }
}

if (require.main === module) {
  withBenchmarkDb(describe).catch((err) => {
    console.error(`[Benchmark DB] ${err.message}`);
    process.exit(1);
  });
}

module.exports = { isDbConfigured, loadTrackerRows, withBenchmarkDb };
