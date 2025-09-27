'use client'

import Editor from '@/components/editor';
import { useState } from 'react';
import { create } from '../api/actions';

export default function Home() {
    const [content, setContent] = useState('');
    const [[publicKey, privateKey], setKeys] = useState<[string, string] | [null, null]>([null, null]);
    const handleContentChange = (content: string) => {
        setContent(content);
    }
    const handleSave = async () => {
        const { publicKey, privateKey } = await create(content);
        setKeys([publicKey, privateKey]);
    }
    return (
        <div>
            <Editor content={content} onContentChange={handleContentChange} />
            <button
                disabled={content === ''}
                onClick={handleSave}
            >
                save
            </button>
            <br />
            {publicKey !== null && <a href={`/v/${publicKey}`}>view</a>}
            <br />
            {privateKey !== null && <a href={`/edit/${privateKey}`}>edit</a>}
        </div>
    );
}
