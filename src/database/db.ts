/**
 * CampusEnroll - Database Connection & Query Executor
 * SQLite with Promises enabled
 */

import SQLite from 'react-native-sqlite-storage';
import { logger } from '../utils/logger';

SQLite.enablePromise(true);

let dbInstance: SQLite.SQLiteDatabase | null = null;

/**
 * Open or get existing database connection
 */
export async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  try {
    dbInstance = await SQLite.openDatabase({
      name: 'campusenroll.db',
      location: 'default',
    });
    logger.info('Database connection opened', { database: 'campusenroll.db' });
    return dbInstance;
  } catch (error) {
    logger.error('Failed to open database', {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

/**
 * Get current database instance
 */
export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    return openDatabase();
  }
  return dbInstance;
}

/**
 * Execute a query with parameters (safe from SQL injection)
 * Returns all rows that match
 */
export async function executeQuery<T = any>(
  sql: string,
  params: any[] = []
): Promise<T[]> {
  const db = await getDb();

  try {
    const [results] = await db.executeSql(sql, params);
    const rows: T[] = [];
    for (let i = 0; i < results.rows.length; i++) {
      rows.push(results.rows.item(i));
    }
    return rows;
  } catch (error) {
    logger.error('Query execution failed', {
      error: error instanceof Error ? error.message : String(error),
      sql,
    });
    throw error;
  }
}

/**
 * Execute a single row query
 */
export async function executeQuerySingle<T = any>(
  sql: string,
  params: any[] = []
): Promise<T | null> {
  const rows = await executeQuery<T>(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

/**
 * Execute an INSERT/UPDATE/DELETE statement
 */
export async function executeStatement(
  sql: string,
  params: any[] = []
): Promise<{ lastInsertRowid: number; changes: number }> {
  const db = await getDb();

  try {
    const [results] = await db.executeSql(sql, params);
    return {
      lastInsertRowid: results.insertId,
      changes: results.rowsAffected,
    };
  } catch (error) {
    logger.error('Statement execution failed', {
      error: error instanceof Error ? error.message : String(error),
      sql,
    });
    throw error;
  }
}

/**
 * Run a transaction
 */
export async function transaction<T>(
  callback: (tx: SQLite.Transaction) => Promise<T> | void
): Promise<void> {
  const db = await getDb();
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      Promise.resolve(callback(tx))
        .then(() => resolve())
        .catch((err) => {
          logger.error('Transaction error', { error: err.message });
          reject(err);
        });
    }, (error) => {
      logger.error('Transaction failed', { error: error.message });
      reject(error);
    }, () => {
      logger.info('Transaction successful');
    });
  });
}

/**
 * Initialize database PRAGMAs
 * Called once on app startup
 */
export async function initializePragmas(): Promise<void> {
  const db = await getDb();

  try {
    // Enable foreign keys
    await db.executeSql('PRAGMA foreign_keys = ON');
    logger.info('PRAGMA foreign_keys enabled');

    // Enable WAL mode (if supported)
    // await db.executeSql('PRAGMA journal_mode = WAL');

    // Optional: optimize performance
    await db.executeSql('PRAGMA synchronous = NORMAL');
    logger.info('PRAGMA synchronous = NORMAL enabled');
  } catch (error) {
    logger.error('Failed to initialize PRAGMAs', {
      error: error instanceof Error ? error.message : String(error),
    });
    throw error;
  }
}

/**
 * Close database connection
 */
export async function closeDatabase(): Promise<void> {
  if (dbInstance) {
    try {
      await dbInstance.close();
      dbInstance = null;
      logger.info('Database connection closed');
    } catch (error) {
      logger.error('Failed to close database', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
