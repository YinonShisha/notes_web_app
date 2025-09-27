import 'server-only';

import { KeyValueDB } from './service';
import { DevBundlerService } from 'next/dist/server/lib/dev-bundler-service';

export interface RelationalDB<T> {
    connect(): Promise<T>;
    runSql(connection: T, sql: string, args: Array<any>): Promise<Array<Record<string, any>>>;
    // receiveSql(connection: T, sql: string, args: Array<any>): Promise<Array<Record<string, any>>>;
    close(connection: T): Promise<void>;
}


export class KeyValueRelationalDB<T> implements KeyValueDB {
    private readonly db;
    constructor(relationalDb: RelationalDB<T>) {
        this.db = relationalDb;
    }

    async migrate(): Promise<void> {
        debugger;
        const connection = await this.db.connect();

        let last_migration = -1;
        try {
            const rows = await this.db.runSql(connection, 'SELECT id FROM migrations ORDER BY id DESC LIMIT 1', []);
            if (rows.length === 1) {
                last_migration = rows[0].id;
            }
        }
        catch {
            await this.db.runSql(connection, 'CREATE TABLE IF NOT EXISTS migrations (id int PRIMARY KEY)', []);
        }
        const migrations: string[] = [
            'CREATE TABLE IF NOT EXISTS key_values (key VARCHAR(20) PRIMARY KEY, value TEXT)',
        ]
        console.log('last_migration: ', last_migration)
        for (const [index, migration] of migrations.entries()) {
            if (index > last_migration) {
                await this.db.runSql(connection, 'BEGIN', []);
                await this.db.runSql(connection, migration, []);
                await this.db.runSql(connection, 'INSERT INTO migrations (id) VALUES ($1)', [index]);
                await this.db.runSql(connection, 'COMMIT', []);
            }
        }

        this.db.close(connection);
    }

    async add({key, value}: {key: string, value: string}) {
        const connection = await this.db.connect();
        let status: 'added' | 'already_exists' | null = null;
        try {
            await this.db.runSql(connection, 'INSERT INTO key_values (key, value) VALUES ($1, $2)', [key, value]);
            status = 'added';
        }
        catch (error) {
            const rows = await this.db.runSql(connection, 'SELECT 1 FROM key_values WHERE key = $1', [key]);
            if (rows.length !== 1)
                throw error;
            // The best we can do.
            status = 'already_exists';
        }
        finally {
            await this.db.close(connection);
        }

        return {status};
    }

    async get({key}: {key: string}) {
        const connection = await this.db.connect();
        const rows = await this.db.runSql(connection, 'SELECT value FROM key_values WHERE key = $1', [key]);
        await this.db.close(connection);
        if (rows.length !== 1) {
            return {status: 'not_found' as 'not_found'};
        }
        return {
            status: 'found' as 'found',
            value: rows[0].value,
        };
    }

    async update({key, oldValue, newValue}: {key: string, oldValue: string, newValue: string}) {
        const connection = await this.db.connect();
        await this.db.runSql(connection, 'BEGIN', []);
        const rows = await this.db.runSql(connection, 'SELECT value FROM key_values WHERE key = $1 FOR UPDATE', [key]);
        let status: 'not_found' | 'updated' | 'state_error' | null = null;
        if (rows.length !== 1) {
            status = 'not_found';
            await this.db.runSql(connection, 'ROLLBACK', []);
        }
        else if (rows[0].value !== oldValue) {
            status = 'state_error';
            await this.db.runSql(connection, 'ROLLBACK', []);
        }
        else {
            await this.db.runSql(connection, 'UPDATE key_values SET value = $1 WHERE key = $2', [newValue, key]);
            await this.db.runSql(connection, 'COMMIT', []);
            status = 'updated';
        }
        await this.db.close(connection);
        return {status};
    }
}
