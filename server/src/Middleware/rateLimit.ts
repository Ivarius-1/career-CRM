import { redis } from "../Configs/redis.js";
import { type Request, type Response, type NextFunction } from "express";
import catchAsync from "../Utils/catchAsync.js";
import { AppError } from "../Utils/AppError.js";

interface RateLimitOptions {
    keyPrefix: string
    limit: number
    windowSec: number
}

export const rateLimit = ({keyPrefix, limit, windowSec}: RateLimitOptions) => {
    return catchAsync(async(req:Request, res:Response, next:NextFunction)=>{

        const identifier = req.user?.id || req.ip
        const key = `${keyPrefix}:${identifier}`

        const current = await redis.incr(key)
        if(current === 1) {
            await redis.expire(key, windowSec)
        }

        if(current === limit) {
            return next(new AppError('Превышен лимит запросов', 429))
        }
        next()
    })
}