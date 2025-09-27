import 'server-only';

import { KeyValueDB } from "./service";
import get_nile_db from './nile';

type Getter = () => KeyValueDB;

let db: KeyValueDB | null = null;
export default function get_db(): KeyValueDB {
    return get_nile_db();
}