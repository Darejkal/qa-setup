// Token garbage collecttor is used to remove expired tokens
module.exports =  (injectedPool) => {
    pool = injectedPool;

    return {
        deleteExpiredRows,
        getCompanies,
        getGarbageCollections,
        isGCEnabled,
        isSettingExisting
    }
}
const cmsServer = process.env.DB_NAME || 'lawqa';
const schemaName = 'public'

async function getCompanies(){
    const query = `SELECT database_name FROM ${schemaName}.customers`;
    const res = await pool.query(cmsServer, query);
    return res;
}

async function isSettingExisting(company){
    const query = `SELECT COUNT(TABLE_NAME) AS SettingTableCount FROM information_schema.TABLES WHERE TABLE_SCHEMA = '${schemaName}' AND TABLE_NAME = 'settings'`;
    const res =  await pool.query(company, query);
    return (res[0].SettingTableCount > 0);
}

async function isGCEnabled(company){
    const query = `SELECT * FROM ${schemaName}.settings WHERE setting_key = 'is_gc_enabled' AND setting_value = 'true'`;
    const res = await pool.query(company, query);
    
    return res.rows.length > 0;
}

async function getGarbageCollections(company){
    const query = `SELECT * FROM ${schemaName}.garbage_collection WHERE is_check_enabled = true`;
    const res = await pool.query(company, query);
    return res.rows;
}

async function deleteExpiredRows(company, table, field){
    const query = `DELETE FROM ${schemaName}.${table} WHERE ${field} < NOW()`;
    const res = await pool.query(company, query);

    return res;
}