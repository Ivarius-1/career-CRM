import prisma from "../../../Configs/prisma.js";

export const deleteGoalService = async(userId: number, goalId: number) => {
    await prisma.goal.delete({
        where: {
            userId,
            id: goalId
        }
    })
}