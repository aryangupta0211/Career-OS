import { Platform } from 'react-native'
import * as SQLite from 'expo-sqlite'
import type { CareerData, RecordKind } from '@/types'

const DB_NAME = 'careeros_mobile.db'

export interface PendingOperation {
  opId: string
  userId: string
  kind: RecordKind
  method: 'POST' | 'PATCH' | 'DELETE'
  recordId: string
  payloadJson: string
  createdAt: string
  retryCount: number
  lastError: string | null
}

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null

async function getDb(): Promise<SQLite.SQLiteDatabase | null> {
  if (Platform.OS === 'web') return null
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME)
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS workspace_cache (
          user_id TEXT PRIMARY KEY NOT NULL,
          payload_json TEXT NOT NULL,
          last_synced_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS pending_ops (
          op_id TEXT PRIMARY KEY NOT NULL,
          user_id TEXT NOT NULL,
          kind TEXT NOT NULL,
          method TEXT NOT NULL,
          record_id TEXT NOT NULL,
          payload_json TEXT NOT NULL,
          created_at TEXT NOT NULL,
          retry_count INTEGER NOT NULL DEFAULT 0,
          last_error TEXT
        );
      `)
      return db
    })()
  }
  return dbPromise
}

export async function cacheWorkspaceData(userId: string, data: CareerData): Promise<string | null> {
  const db = await getDb()
  const syncedAt = new Date().toISOString()
  if (!db) return syncedAt
  await db.runAsync(
    `INSERT INTO workspace_cache (user_id, payload_json, last_synced_at)
     VALUES (?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET payload_json = excluded.payload_json, last_synced_at = excluded.last_synced_at`,
    userId,
    JSON.stringify(data),
    syncedAt,
  )
  return syncedAt
}

export async function getCachedWorkspaceData(
  userId: string,
): Promise<{ data: CareerData; lastSyncedAt: string } | null> {
  const db = await getDb()
  if (!db) return null
  const row = await db.getFirstAsync<{ payload_json: string; last_synced_at: string }>(
    'SELECT payload_json, last_synced_at FROM workspace_cache WHERE user_id = ?',
    userId,
  )
  if (!row) return null
  try {
    return {
      data: JSON.parse(row.payload_json) as CareerData,
      lastSyncedAt: row.last_synced_at,
    }
  } catch {
    return null
  }
}

export async function getPendingOperations(userId: string): Promise<PendingOperation[]> {
  const db = await getDb()
  if (!db) return []
  const rows = await db.getAllAsync<{
    op_id: string
    user_id: string
    kind: RecordKind
    method: 'POST' | 'PATCH' | 'DELETE'
    record_id: string
    payload_json: string
    created_at: string
    retry_count: number
    last_error: string | null
  }>('SELECT * FROM pending_ops WHERE user_id = ? ORDER BY created_at ASC', userId)

  return rows.map((row) => ({
    opId: row.op_id,
    userId: row.user_id,
    kind: row.kind,
    method: row.method,
    recordId: row.record_id,
    payloadJson: row.payload_json,
    createdAt: row.created_at,
    retryCount: row.retry_count,
    lastError: row.last_error,
  }))
}

export async function clearUserOfflineData(userId?: string): Promise<void> {
  const db = await getDb()
  if (!db) return
  if (userId) {
    await db.runAsync('DELETE FROM workspace_cache WHERE user_id = ?', userId)
    await db.runAsync('DELETE FROM pending_ops WHERE user_id = ?', userId)
  } else {
    await db.execAsync('DELETE FROM workspace_cache; DELETE FROM pending_ops;')
  }
}
