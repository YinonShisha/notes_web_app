'use client'

import React, { useRef, useEffect } from 'react';

interface EditableDivProps {
    content: string;
    onContentChange: (newContent: string) => void;
}
// Main App component
export default function Editor({
        content,
        onContentChange,
    }:{
        content: string;
        onContentChange: (newContent: string) => void;
    }) {
    const editableDivRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (editableDivRef.current !== null) {
        editableDivRef.current.innerText = content;
        }
    }, []);

    // Handle input changes
    const handleInput = () => {
        if (editableDivRef.current) {
        onContentChange(editableDivRef.current.innerText || '');
        }
    };


    return (
        <div
        ref={editableDivRef}
        contentEditable
        suppressContentEditableWarning={true}
        onInput={handleInput}
        className='editor'
        dir='auto'
        />
    );
};
