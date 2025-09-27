import 'server-only';


import { RelationalDB, KeyValueRelationalDB } from './base_sql';

import { Pool } from 'pg';


const pool = new Pool({
    connectionString: process.env.POSTGRES_URL,
})


class NileDb implements RelationalDB<any> {
    async connect() {

        return await pool.connect();
    }

    async runSql(connection: any, sql: string, args: Array<any>) {
        const res = await connection.query(sql, args);
        return res.rows
    }   

    async close(connection: any): Promise<void> {
        await connection.release();
    }
}


export default function get_nile_db(): KeyValueRelationalDB<any> {
    return new KeyValueRelationalDB(new NileDb());
}