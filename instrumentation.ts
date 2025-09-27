import get_db from '@/db/real';

export async function register() {
    const db = get_db();
    await db.migrate();
}