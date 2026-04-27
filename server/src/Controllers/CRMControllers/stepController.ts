import { type Request, type Response, type NextFunction } from "express";
import catchAsync from "../../Utils/catchAsync.js";
import { AppError } from "../../Utils/AppError.js";
import { stepsSchema } from "../../Validators/steps.schema.js";
import { createStepService } from "../../Services/CRMServices/StepServices/createStepService.js";
import { updateStepService } from "../../Services/CRMServices/StepServices/updateStepService.js";
import { deleteStepService } from "../../Services/CRMServices/StepServices/deleteStepService.js";
import { getStepService } from "../../Services/CRMServices/StepServices/getStepService.js";

export class stepController {
    static createStepController = catchAsync(async(req:Request, res:Response, next: NextFunction) => {
        const goalId = Number(req.params.id)

        if(isNaN(goalId)){
            return next(new AppError('Неккоректный id', 400))
        }

        const validators = stepsSchema.parse(req.body)
        const {title, description} = validators

        await createStepService(title, goalId, description)

        res.status(201).json({
            status:true,
            message:'Шаг создан'
        })
    })

    static updateStepController = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
        const stepId = Number(req.params.stepId)
        const goalId = Number(req.params.id)

        if(isNaN(stepId) || isNaN(goalId)){
            return next(new AppError('Некорректный id', 400))
        }

        const validators = stepsSchema.parse(req.body)
        const {title, description} = validators

        await updateStepService(stepId, goalId, title, description)

        res.status(200).json({
            status: true,
            message: 'Шаг обновлён'
        })
    })

    static deleteStepController = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
        const stepId = Number(req.params.stepId)
        const goalId = Number(req.params.id)

        if(isNaN(stepId) || isNaN(goalId)){
            return next(new AppError('Некорректный id', 400))
        }

        await deleteStepService(stepId, goalId)

        res.status(200).json({
            status:true,
            message:'Шаг удалён'
        })
    })

    static getStepController = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
        const goalId = Number(req.params.id)

        if(isNaN(goalId)){
            return next(new AppError('Неккоректный id', 400))
        }

        const steps = await getStepService(goalId)

        res.status(200).json(steps)
    })
}