import prisma from "../../../Configs/prisma.js";
import { type Goal } from "../../../Types/goal.types.js";

export const createGoalService = async({title, description, deadline, userId}: Goal) => {
    await prisma.goal.create({
        data: {
            title,
            description,
            deadline,
            userId
        }
    })
}