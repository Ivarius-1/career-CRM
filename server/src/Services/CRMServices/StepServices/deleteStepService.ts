import prisma from "../../../Configs/prisma.js";

export const deleteStepService = async(stepId:number, goalId: number) => {
    await prisma.step.delete({
        where:{
            id: stepId,
            goalId
        }
    })
}