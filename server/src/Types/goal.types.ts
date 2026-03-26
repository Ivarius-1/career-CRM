import { type Status } from "@prisma/client"

export interface Goal {
    title: string,
    description?: string | undefined,
    deadline: Date,
    userId: number
}

export interface extGoal extends Partial<Goal> {
    goalId: number
    status?: Status
}