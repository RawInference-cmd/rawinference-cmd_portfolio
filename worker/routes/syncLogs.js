import { clampString } from '../security.js'

export async function logSync(
  db,
  platform,
  status,
  fetchedCount,
  newCount,
  dupCount,
  message
) {
  await db.batch([
    db
      .prepare(
        `INSERT INTO sync_logs (
          platform, status, fetched_count, new_count, duplicate_count, message
        ) VALUES (?, ?, ?, ?, ?, ?)`
      )
      .bind(platform, status, fetchedCount, newCount, dupCount, clampString(message, 400)),
    db
      .prepare(
        `UPDATE sync_sources
         SET last_synced_at = CURRENT_TIMESTAMP, last_status = ?, last_message = ?
         WHERE platform = ?`
      )
      .bind(status, clampString(message, 400), platform),
  ])
}
