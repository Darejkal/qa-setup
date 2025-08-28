const { Pool } = require('pg');

module.exports = {
    query
}

const pools = {};

function getPool(dbName) {
    if (!pools[dbName]) {
        pools[dbName] = new Pool({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: dbName,
        });
    }
    return pools[dbName];
}

async function query(dbName, queryString) {
    const pool = getPool(dbName);

    return await pool.query(queryString);
}