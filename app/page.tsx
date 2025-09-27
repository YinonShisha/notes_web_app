'use client'

import Editor from '@/components/editor';
import Loading from '@/components/loading';

import { useState } from 'react';
import { create } from '../api/actions';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { redirect } from 'next/navigation';

export default function Home() {
    const [content, setContent] = useState('');
    const [loadingState, setLoadingState] = useState<'edit' | 'loading'>('edit');
    const [[publicKey, privateKey], setKeys] = useState<[string, string] | [null, null]>([null, null]);
    const handleContentChange = (content: string) => {
        setContent(content);
    }
    const handleSave = async () => {
        setLoadingState('loading');
        const { publicKey, privateKey } = await create(content);
        redirect(`/edit/${privateKey}`);
    }

    if (loadingState === 'edit') {
        return (
            <div>
                <Editor content={content} onContentChange={handleContentChange} />
                <button
                    disabled={content === ''}
                    onClick={handleSave}
                    className='button'
                >
                    <i className="bi bi-floppy"></i>
                </button>
            </div>
        );
    }
    return (
        <Loading />
    )
}
