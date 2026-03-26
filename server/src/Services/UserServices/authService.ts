import prisma from "../../Configs/prisma.js";
import { comparePassword } from "../../Utils/bcrypt.js";
import { redis } from '../../Configs/redis.js'
import { randomUUID } from 'crypto'
import jwt from 'jsonwebtoken'
import { AppError } from "../../Utils/AppError.js";

export const authService = async(email: string, password: string) => {
    if(!email || !password){
        throw new AppError('Введите email или пароль', 400)
    }
    const user = await prisma.user.findUnique({
        where: {
            email
        }
    })
    if(!user || !await comparePassword(password, user.password)){
        throw new AppError('Неверный логин или пароль', 403)
    }
    const accessToken = jwt.sign(
        {
            id: user.id
        },
        process.env.ACCESS_TOKEN as string,
        {expiresIn: process.env.ACCESS_EXPIRES} as jwt.SignOptions
    )

    const tokenId = randomUUID()

    const refreshToken = jwt.sign(
        {
            id: user.id,
            tokenId
        },
        process.env.REFRESH_TOKEN as string,
        {expiresIn: process.env.REFRESH_EXPIRES} as jwt.SignOptions
    )

    const now: Date = new Date()

    await redis.set(
        `refresh:${user.id}:${tokenId}`,
        now.toISOString(),
        {EX: 30 * 24 * 60 * 60}
    )

    return {accessToken, refreshToken}
}