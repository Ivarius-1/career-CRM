import prisma from "../../../Configs/prisma.js";
import { type extGoal } from "../../../Types/goal.types.js";

export const updateGoalService = async({title, description, deadline, userId, goalId, status}: extGoal) => {
    await prisma.goal.update({
        where:{
            id: goalId,
            userId: userId
        },
        data: {
            title, 
            description,
            deadline,
            status
        }
    })
}