import 'server-only';

export interface KeyValueDB {
    migrate(): Promise<void>;
    add(options: {key: string, value: string}): Promise<{status: 'added' | 'already_exists'}>;
    get(options: {key: string}): Promise<{status: 'found', value: string} | {status: 'not_found'}>;
    update(options: {key: string, oldValue: string, newValue: string}): Promise<{status: 'updated' | 'state_error' | 'not_found'}>;
}
