import { type Request, type Response, type NextFunction } from "express";
import { goalsSchema } from "../../Validators/goals.schema.js";
import catchAsync from "../../Utils/catchAsync.js";
import { createGoalService } from "../../Services/CRMServices/GoalServices/createGoalService.js";
import { updateGoalService } from "../../Services/CRMServices/GoalServices/updateGoalService.js";
import { deleteGoalService } from "../../Services/CRMServices/GoalServices/deleteGoalService.js";
import { getGoalService } from "../../Services/CRMServices/GoalServices/getGoalsService.js";
import { AppError } from "../../Utils/AppError.js";

export class goalController {
    static createGoalController = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
        const userId = req.user!.id

        const validators = goalsSchema.parse(req.body)
        const {title, description, deadline} = validators

        await createGoalService({title, description, deadline, userId})

        res.status(201).json({
            status: true, 
            message: 'Цель создана'
        })
    })

    static updateGoalController = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
        const goalId = Number(req.params.id)
        const userId = req.user!.id
        const status = req.body

        if(isNaN(goalId)){
            return next(new AppError('Неккоректный id', 400))
        }

        const validators = goalsSchema.parse(req.body)
        const {title, description, deadline} = validators

        await updateGoalService({title, description, deadline, userId, goalId, status})

        res.status(200).json({
            status:true,
            message: 'Цель обновлена'
        })
    })

    static deleteGoalController = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
        const goalId = Number(req.params.id)
        const userId = req.user!.id

        if(isNaN(goalId)){
            return next(new AppError('Неккоректный id', 400))
        }

        await deleteGoalService(userId, goalId)

        res.status(200).json({
            status:true,
            message:'Цель удалена'
        })
    })

    static getGoalController = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
        const userId = req.user!.id

        const goals = await getGoalService(userId)

        res.status(200).json(goals)
    })
}