'use client';

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { get, edit } from '@/api/actions';
import Editor from '@/components/editor';
import 'bootstrap-icons/font/bootstrap-icons.css';
import Loading from '@/components/loading';

export default function Edit() {
    const { privateKey } = useParams<{privateKey: string}>();
    const publicKey = atob(privateKey.split('.')[1])
    const [state, setState] = useState<'loading' | 'editing' | 'saving' | 'failed'>('loading');
    const [currentContent, setCurrentContent] = useState('');
    const [savedContent, setSavedContent] = useState('');
    const handleCurrentContentChange = (content: string) => {
        setCurrentContent(content);
    }
    const handleSave = async () => {
        setState('saving');
        const status = await edit(privateKey, savedContent, currentContent);
        if (status === 'updated') {
            setSavedContent(currentContent);
            setState('editing');
        }
        else {
            setState('failed');
        }
    }


    useEffect(() => {
        async function getContent() {
            const content = await get(publicKey);
            setSavedContent(content);
            setCurrentContent(content);
            setState('editing');
        }
        getContent();
    }, []);

    if (state === 'loading') {
        return <Loading />
    }

    if (state === 'failed') {
        return <div>error</div>
    }

    return (
        <div>
            <Editor content={currentContent} onContentChange={handleCurrentContentChange} />
            <button disabled={state === 'saving' || currentContent === savedContent} onClick={handleSave} >
                <i className="bi bi-floppy"></i>
            </button>
            <a href={`/v/${publicKey}`}><i className="bi bi-eye"></i></a>
        </div>
    )
}