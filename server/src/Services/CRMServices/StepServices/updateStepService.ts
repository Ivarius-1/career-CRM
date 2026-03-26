import prisma from "../../../Configs/prisma.js";

export const updateStepService = async(stepId: number, goalId: number, title?: string, description?: string) => {
    await prisma.step.update({
        where:{
            id: stepId,
            goalId
        },
        data:{
            title,
            description
        }
    })
}