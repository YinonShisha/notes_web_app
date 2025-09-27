'use server'

import 'server-only';
import { assertNever } from '@/common/type';
import get_db from '@/db/real';
import { sign, verify } from './jwt';

function generateRandomKey(): string {
    return Math.random().toString(36).slice(2, 10);
}


export async function create(content: string): Promise<{privateKey: string, publicKey: string}> {
    const db = await get_db();
    let publicKey = generateRandomKey();
    let { status } = await db.add({key: publicKey, value: content});
    while (status === 'already_exists') {
        publicKey = generateRandomKey();
        status = (await db.add({key: publicKey, value: content})).status;
    }

    if (status !== 'added') {
        assertNever(status);
    }
    let privateKey = await sign(publicKey);
    return { privateKey, publicKey };
}


export async function get(key: string) {
    const db = get_db();
    const res = await db.get({ key });
    if (res.status === 'not_found')
        throw Error('not found');
    return res.value;
}

export async function edit(token: string, oldContent: string, newContent: string): Promise<'already_chenged' | 'updated'> {
    const db = await get_db();
    const key = await verify(token);
    const { status } = await db.update({ key, oldValue: oldContent, newValue: newContent });

    if (status === 'not_found') {
        throw Error('Not found');
    }
    else if (status === 'state_error') {
        return 'already_chenged';
    }
    else if (status === 'updated') {
        return 'updated';
    }

    assertNever(status);
    throw new Error('unknon status')
}
