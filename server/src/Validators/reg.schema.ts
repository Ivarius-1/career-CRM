import z from "zod";

export const registrationSchema = z.object({
    email: z
        .email('Некорректный формат почты')
        .min(6, 'Почта слишком короткая')
        .max(320, 'почта слишком длинная'),
    password: z
        .string('Пароль должен быть строкой')
        .min(3, 'Пароль слишком короткий')
})