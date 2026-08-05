const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const isVercel = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const origDbPath = path.join(__dirname, '../../../backend/mini_plm.db');
const fallbackDbPath = path.join(__dirname, '../../mini_plm.db');

let sourceDbPath = fs.existsSync(origDbPath) ? origDbPath : fallbackDbPath;
let dbPath = sourceDbPath;

if (isVercel) {
  const tmpDbPath = path.join('/tmp', 'mini_plm.db');
  try {
    if (!fs.existsSync(tmpDbPath)) {
      if (fs.existsSync(sourceDbPath)) {
        fs.copyFileSync(sourceDbPath, tmpDbPath);
        console.log('✅ Copied mini_plm.db to /tmp for Vercel Serverless environment');
      }
    }
    dbPath = tmpDbPath;
  } catch (e) {
    console.error('Failed to copy db to /tmp:', e);
  }
}

const schemaPath = path.join(__dirname, '../database/schema.sql');

const rawDb = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Failed to open SQLite database:', err);
  }
});

// Enable Foreign Keys
rawDb.run('PRAGMA foreign_keys = ON');

// Initialize Schema if required
function initDatabase() {
  if (fs.existsSync(schemaPath)) {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    rawDb.exec(schemaSql, (err) => {
      if (err && !err.message.includes('already exists')) {
        console.error('Database schema initialization error:', err);
      }
    });
  }
}

initDatabase();

// Clean Database Interface Wrapper
const db = {
  raw: rawDb,
  exec: (sql) => {
    return new Promise((resolve, reject) => {
      rawDb.exec(sql, (err) => err ? reject(err) : resolve());
    });
  },
  prepare: (sql) => {
    return {
      get: (...params) => {
        return new Promise((resolve, reject) => {
          rawDb.get(sql, params, (err, row) => err ? reject(err) : resolve(row));
        });
      },
      all: (...params) => {
        return new Promise((resolve, reject) => {
          rawDb.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows || []));
        });
      },
      run: (...params) => {
        return new Promise((resolve, reject) => {
          rawDb.run(sql, params, function(err) {
            if (err) return reject(err);
            resolve({ lastInsertRowid: this.lastID, changes: this.changes });
          });
        });
      }
    };
  }
};

module.exports = db;
