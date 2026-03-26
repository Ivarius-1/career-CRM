import z from 'zod'

export const stepsSchema = z.object({
    title: z 
        .string()
        .min(3, 'Название слишком короткое')
        .max(20, 'Название слишком длинное'),
    description: z
        .string()
        .min(3, 'Описание слишком короткое')
        .max(100, 'Описание слишком длинное')
        .optional()
})