import { type Request, type Response, type NextFunction } from "express";
import catchAsync from "../Utils/catchAsync.js";
import { AppError } from "../Utils/AppError.js";
import prisma from "../Configs/prisma.js";

export const checkGoalOwner = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
    const goalId = Number(req.params.id)
    const userId = req.user!.id

    const goal = await prisma.goal.findUnique({
        where:{
            id: goalId,
            userId
        }
    })

    if(!goal){
        return next(new AppError('Цель не найдена', 404))
    }

    next()
})