import prisma from "../../../Configs/prisma.js";
import { AppError } from "../../../Utils/AppError.js";

export const getStepService = async(goalId: number) => {
    const steps = await prisma.step.findMany({
        where:{
            goalId
        }
    })
    
    return steps
}