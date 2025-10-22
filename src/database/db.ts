import initSqlJs, { Database } from 'sql.js';
import fs from 'fs';

let db: Database | null = null;

export const initDatabase = async (): Promise<Database> => {
  const SQL = await initSqlJs();
  const dbPath = process.env.DB_PATH || './database.sqlite';
  
  try {
    if (fs.existsSync(dbPath)) {
      const buffer = fs.readFileSync(dbPath);
      db = new SQL.Database(buffer);
      console.log('Base de datos cargada desde archivo');
    } else {
      db = new SQL.Database();
      console.log('Nueva base de datos creada');
    }
    createTables();
    saveDatabase();
    return db;
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
    throw error;
  }
};

const createTables = (): void => {
  if (!db) throw new Error('Base de datos no inicializada');
  
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS policies (
      id TEXT PRIMARY KEY,
      rutTitular TEXT NOT NULL,
      fechaEmision TEXT NOT NULL,
      planSalud TEXT NOT NULL,
      prima REAL NOT NULL,
      estado TEXT NOT NULL CHECK(estado IN ('emitida', 'activa', 'anulada')),
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE INDEX IF NOT EXISTS idx_estado ON policies(estado);
    CREATE INDEX IF NOT EXISTS idx_fechaEmision ON policies(fechaEmision);
    CREATE INDEX IF NOT EXISTS idx_rutTitular ON policies(rutTitular);
  `;
  
  db.exec(createTableSQL);
  console.log('Tablas creadas correctamente');
};

export const saveDatabase = (): void => {
  if (!db) return;
  
  const dbPath = process.env.DB_PATH || './database.sqlite';
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);
};

export const getDatabase = (): Database => {
  if (!db) throw new Error('Base de datos no inicializada');
  return db;
};

export const closeDatabase = (): void => {
  if (db) {
    saveDatabase();
    db.close();
    db = null;
  }
};