import z from 'zod'

export const goalsSchema = z.object({
    title: z
        .string()
        .min(4, 'Название слишком короткое')
        .max(70, 'Название слишком длинное'),
    description: z
        .string('Описание должно быть строкой')
        .min(10, 'Описание слишком короткое')
        .max(200, 'Описание слишком длинное'),
    deadline: z.coerce
        .date()
        .min(new Date(), 'Дедлайн не может быть в прошлом'),
})