const console = require('../common/customized-log');
const cron = require('node-cron');

let db;

module.exports = (injectedDb) =>{
    this.db = injectedDb;
    return task;
}

// Function to remove expired tokens
const removeExpiredTokens = async () => {
    try{
        const customers = await this.db.getCompanies();
        for(var ci = 0; ci < customers.length; ci++){
            const company = customers[ci].database_name;

            const isSettingExisting = await this.db.isSettingExisting(company);
            if(!isSettingExisting){
                console.info(`[GC] [${company}] Skipped since settings table is not presented on this database`);
                continue;
            }

            const isGCEnabled = await this.db.isGCEnabled(company);
            if(!isGCEnabled){
                console.info(`[GC] [${company}] GC is disabled on this database.`);
                continue;
            }

            console.info(`[GC] [${company}] start doing garbage collection....`);

            const gcs = await this.db.getGarbageCollections(company);
            for(var i = 0; i < gcs.length; i++){
                const gc = gcs[i];
                
                const gc_table = gc['gc_table'];
                if(!gc_table){
                    console.error(`[GC] gc_table is undefined in ${company}`);
                    continue;
                }

                const gc_check_field = gc['gc_check_field'];
                const gc_check_enabled = gc['is_check_enabled'];

                if(!gc_check_field || !gc_check_enabled){
                    console.error(`[GC] These items are undefined: ${gc_check_field == undefined ? 'gc_check_field':''} ${gc_check_enabled == undefined ? 'gc_check_enabled': ''}`);
                    continue;
                }

                console.info(`[GC] ${company}.${gc_table} is being cleaned based on ${gc_check_field}`);
                const res = await this.db.deleteExpiredRows(company, gc_table, gc_check_field);

                console.info(`[GC] ${company}.${gc_table} ${res.affectedRows} rows have been deleted as they are expired.`);
            }

            console.info(`[GC] ${company} Finish doing garbage collection.`);
        }
    }catch(e){
        console.error(`[GC] Error while executing cron job ${e.message}`);
    }
};

const task = cron.schedule('0 17 * * *', removeExpiredTokens);