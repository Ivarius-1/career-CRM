import prisma from "../../../Configs/prisma.js";

export const getGoalService = async(userId: number) => {
    const goals = await prisma.goal.findMany({
        where: {
            userId
        }
    })

    return goals
}