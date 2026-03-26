import prisma from "../../Configs/prisma.js";
import { hashPassword } from "../../Utils/bcrypt.js";

export const regService = async (email: string, password: string) => {
    const hashedPassword = await hashPassword(password)

    await prisma.user.create({
        data: {
            email,
            password: hashedPassword
        }
    })
}