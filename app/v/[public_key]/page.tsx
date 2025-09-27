
import { get } from '../../../api/actions';
import { assertNever } from '@/common/type';

export type Item ={
    type: 'text';
    value: string;
} | {
    type: 'new_line'; 
} | {
    type: 'link';
    url: string;
};

export default async function BlogPostPage({
    params,
}: {
    params: Promise<{ public_key: string }>
}) {
    const { public_key } = await params;
    const content = await get(public_key);
    
    let items = content.split('\n')
    .map<Item>(value => {
        return {
            type: 'text',
            value,
        }
    });
    items = items.reduce<Item[]>((newArray, currentObject, index) => {
        newArray.push(currentObject);
        if (index < items.length - 1) {
            newArray.push({type: 'new_line'});
        }
        return newArray;
    }, []);

    items = items.map<Item | Item[]>(item => {
        if (item.type !== 'text') {
            return item;
        }
        const urlRegex = /(\bhttps?:\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])|(\bwww\.[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])/ig;
        const parts = item.value.split(urlRegex).filter(Boolean);
        return parts.map<Item>(part => {
            if (part.match(urlRegex)) {
                return {
                    type: 'link',
                    url: part,
                }
            }
            return {
                type: 'text',
                value: part,
            }
        })
    }).flat()


    return (
        <div dir='auto'>
            {items.map((item: Item, i: number) => {
                switch (item.type) {
                    case 'link':
                        return (<a key={i} href={item.url}>{item.url}</a>);
                    case 'new_line':
                        return (<br key={i} />);
                    case 'text':
                        return (<span key={i}>{item.value}</span>);
                    default:
                        assertNever(item);
                }
            })}
        </div>
    )
}