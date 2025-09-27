
import { get } from '../../../api/actions';

export default async function BlogPostPage({
    params,
}: {
    params: Promise<{ public_key: string }>
}) {
    const { public_key } = await params;
    const content = await get(public_key);
    
    return (
        <div dir='auto'>
            
        </div>
    )
}