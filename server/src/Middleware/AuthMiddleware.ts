import { type Request, type Response, type NextFunction } from "express";
import catchAsync from "../Utils/catchAsync.js";
import { AppError } from "../Utils/AppError.js";
import jwt from "jsonwebtoken";

export const AuthMiddleware = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
    const token = req.cookies.accessToken
    if(!token){
        return next(new AppError('Отсутствует токен', 401))
    }
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN as string) as {id: number}

    req.user = decoded
    next()
})