import { type Request, type Response, type NextFunction } from "express";
import catchAsync from "../Utils/catchAsync.js";
import { refreshService } from "../Services/TokenServices/refreshService.js";

export class tokenController{
    static refreshController = catchAsync(async(req:Request, res:Response, next:NextFunction) => {
        const refreshToken = req.cookies.refreshToken

        const {accessToken, newRefreshToken} = await refreshService(refreshToken)
    
        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000
        })

        res.cookie('refreshToken', newRefreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: 'strict',
            maxAge: 30 * 24 * 60 * 60 * 1000
        })

        res.status(200).json({status: true})
    })
}