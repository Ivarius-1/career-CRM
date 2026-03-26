import { type Request, type Response, type NextFunction } from "express";
import { regService } from "../Services/UserServices/regService.js";
import catchAsync from "../Utils/catchAsync.js";
import { registrationSchema } from "../Validators/reg.schema.js";
import { authService } from "../Services/UserServices/authService.js";
import { logoutService } from "../Services/UserServices/logoutService.js";

export class userController{
    static regController = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
        const validators = registrationSchema.parse(req.body)

        await regService(validators.email, validators.password)

        res.status(201).json({
            status:true,
            message:'Пользователь создан'
        })
    })

    static authController = catchAsync(async(req:Request, res:Response, next: NextFunction) => {
        const { email, password } = req.body
        const { accessToken, refreshToken } = await authService(email, password)

        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000
        })

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000
        })

        res.status(200).json({
            status: true,
            message: 'Успешный вход'
        })
    })

    static logoutController = catchAsync(async(req:Request, res:Response, next:NextFunction)=>{
        const refreshToken = req.cookies.refreshToken

        await logoutService(refreshToken)

        res.clearCookie('accessToken')
        res.clearCookie('refreshToken')

        res.status(200).json({status: true})
    })
}