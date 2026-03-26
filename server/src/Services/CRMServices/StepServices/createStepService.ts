import prisma from "../../../Configs/prisma.js";

export const createStepService = async(title: string, goalId: number, description?: string) => {
    await prisma.step.create({
        data: {
            title,
            description,
            goalId
        }
    })
}