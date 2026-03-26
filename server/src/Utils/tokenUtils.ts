import { redis } from '../Configs/redis.js'
import { randomUUID } from 'crypto'
import jwt from 'jsonwebtoken'

export const deleteTokenUtil = async(id: number, tokenId: string) => {
    await redis.del(`refresh:${id}:${tokenId}`)
}

export const updateRefreshUtil = async(id: number, tokenId: string) => {

    const newTokenId = randomUUID()

    const newRefreshToken = jwt.sign(
        {
            id,
            tokenId: newTokenId
        },
        process.env.REFRESH_TOKEN as string,
        {expiresIn: process.env.REFRESH_EXPIRES} as jwt.SignOptions
    )
    
    await redis.set(`refresh:${id}:${newTokenId}`, 
        new Date().toISOString(),
        {EX: 30 * 24 * 60 * 60}
    )

    return {newRefreshToken}
}