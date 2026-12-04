import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

const db = new Pool({
    connectionString: process.env.DATABASE_URL
});

db.on('error', (err) => {
    console.error('Unexpected error on idle database client', err)
});

export default db;