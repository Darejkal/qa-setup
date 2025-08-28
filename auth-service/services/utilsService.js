// let db;

// module.exports = (authdb) => {
//     db = authdb;
//     return {
//         getAllCustomers,
//     }
// }

// async function getAllCustomers(){
//     try {
//         const cmsServer = process.env.DB_NAME || 'lawqa';
//         const schemaName = 'public';
//         const queryCustomer = `SELECT organization_name, admin_email_address FROM ${schemaName}.customers`;
//         const resCustomers = await pool.query(cmsServer, queryCustomer);
//         return resCustomers.rows;
//     } catch (ex) {
//         console.log('==== authService: check: ex: ', ex);
//         let errMessage = ''
//         if (ex.code === '3D000') {
//             errMessage = 'Organization does not exist';
//         } else {
//             errMessage = ex.sqlMessage || ex.error || ex.code;
//         }
//         cbFunc(new Error(errMessage), null, null);
//     }
// }