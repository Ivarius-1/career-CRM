import jwt from 'jsonwebtoken'
import { redis } from '../../Configs/redis.js'
import { AppError } from '../../Utils/AppError.js'
import { deleteTokenUtil, updateRefreshUtil } from '../../Utils/tokenUtils.js'

interface Payload {
    id: number,
    tokenId: string
}

export const refreshService = async(refreshToken: string) => {
    if(!refreshToken) {
        throw new AppError('Токен не найден', 401)
    }

    const decoded = jwt.decode(refreshToken) as Payload
    
    if(!decoded){
        throw new AppError('Невалидный токен', 401)
    }

    try {
        jwt.verify(refreshToken, process.env.REFRESH_TOKEN as string)
    } catch (e) {
        await deleteTokenUtil(decoded.id, decoded.tokenId)
        throw new AppError('Токен истёк', 401)
    }

    const {id, tokenId} = decoded

    const isExist = await redis.get(`refresh:${id}:${tokenId}`)
    if(!isExist){
        throw new AppError('Неверный токен', 401)
    }

    await deleteTokenUtil(id, tokenId)
    const {newRefreshToken} = await updateRefreshUtil(id, tokenId)

    const accessToken = jwt.sign(
        {
            id: id
        },
        process.env.ACCESS_TOKEN as string,
        {expiresIn: process.env.ACCESS_EXPIRES} as jwt.SignOptions
    )

    return {newRefreshToken, accessToken}
}