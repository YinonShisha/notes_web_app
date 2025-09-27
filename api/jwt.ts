import jsonwebtoken from 'jsonwebtoken';

export function sign(key: string): Promise<string> {
    return new Promise((resolve, reject) => {
        jsonwebtoken.sign(key, process.env.JWT_SECRET as string, {algorithm: 'HS256' }, (error, token) => {
            if (error) reject(error);
            else resolve(token as string);
        })
    })
}

export function verify(token: string): Promise<string> {
    return new Promise((resolve, reject) => {
        jsonwebtoken.verify(token, process.env.JWT_SECRET as string, (error, key) => {
            if (error) reject(error);
            else resolve(key as string);
        })
    })
}