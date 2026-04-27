import { Router, type Request, type Response, type NextFunction } from "express";
import { AppError } from "../Utils/AppError.js";
import userRoute from "./userRoutes.js";
import { tokenController } from "../Controllers/tokenController.js";
import stepRouter from "./CRMRoutes/stepRoutes.js";
import goalRouter from "./CRMRoutes/goalRoutes.js";

const router = Router()

router.use('/user', userRoute)

router.use('/goal', goalRouter)
router.use('/step', stepRouter)

router.post('/refresh', tokenController.refreshController)

router.get('/health', (req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' })
})

router.all('*splat', (req: Request, res: Response, next: NextFunction) => {
    next(new AppError(`Роут ${req.originalUrl} не найден`, 404))
})

export default router