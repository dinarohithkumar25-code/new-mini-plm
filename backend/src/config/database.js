const fs = require('fs');
const path = require('path');

const isVercel = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const origDbPath = path.join(__dirname, '../../../backend/mini_plm.db');
const fallbackDbPath = path.join(__dirname, '../../mini_plm.db');
const sourceDbPath = fs.existsSync(origDbPath) ? origDbPath : fallbackDbPath;

let driverType = 'sqlite3';
let nativeSqlite = null;

try {
  nativeSqlite = require('sqlite3').verbose();
} catch (e) {
  console.log('⚠️ Native sqlite3 binding unavailable, switching to pure JS WebAssembly driver (sql.js)');
  driverType = 'sqljs';
}

let db = null;

if (driverType === 'sqlite3') {
  let activeDbPath = sourceDbPath;
  if (isVercel) {
    const tmpDbPath = path.join('/tmp', 'mini_plm.db');
    try {
      if (!fs.existsSync(tmpDbPath) && fs.existsSync(sourceDbPath)) {
        fs.copyFileSync(sourceDbPath, tmpDbPath);
      }
      activeDbPath = tmpDbPath;
    } catch (err) {
      console.error('Error copying to /tmp:', err);
    }
  }

  const rawDb = new nativeSqlite.Database(activeDbPath);
  rawDb.run('PRAGMA foreign_keys = ON');

  db = {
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
} else {
  // sql.js pure WebAssembly implementation
  const initSqlJs = require('sql.js');
  let sqlDb = null;

  async function getSqlDb() {
    if (sqlDb) return sqlDb;
    const SQL = await initSqlJs();
    if (fs.existsSync(sourceDbPath)) {
      const filebuffer = fs.readFileSync(sourceDbPath);
      sqlDb = new SQL.Database(filebuffer);
    } else {
      sqlDb = new SQL.Database();
    }
    return sqlDb;
  }

  db = {
    raw: null,
    exec: async (sql) => {
      const dbInstance = await getSqlDb();
      dbInstance.run(sql);
    },
    prepare: (sql) => {
      return {
        get: async (...params) => {
          const dbInstance = await getSqlDb();
          const stmt = dbInstance.prepare(sql);
          stmt.bind(params);
          let row = null;
          if (stmt.step()) {
            row = stmt.getAsObject();
          }
          stmt.free();
          return row;
        },
        all: async (...params) => {
          const dbInstance = await getSqlDb();
          const stmt = dbInstance.prepare(sql);
          stmt.bind(params);
          const rows = [];
          while (stmt.step()) {
            rows.push(stmt.getAsObject());
          }
          stmt.free();
          return rows;
        },
        run: async (...params) => {
          const dbInstance = await getSqlDb();
          dbInstance.run(sql, params);
          return { lastInsertRowid: 1, changes: 1 };
        }
      };
    }
  };
}

module.exports = db;
