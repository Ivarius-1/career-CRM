import { type Request, type Response, type NextFunction } from "express";
import { AppError } from "../Utils/AppError.js";

export const requireUser = async(req:Request, res:Response, next:NextFunction) => {
    if(!req.user?.id){
        return next(new AppError('Вы не авторизованы', 401))
    }

    next()
}