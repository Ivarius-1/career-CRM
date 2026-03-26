import { Router } from "express";
import { AuthMiddleware } from "../../Middleware/AuthMiddleware.js";
import { rateLimit } from "../../Middleware/rateLimit.js";
import { requireUser } from "../../Middleware/requireUser.js";
import { goalController } from "../../Controllers/CRMControllers/goalController.js";

const goalRouter = Router()

goalRouter.use(AuthMiddleware, requireUser)

goalRouter.post('/', 
    rateLimit({keyPrefix:'createGoal', limit: 10, windowSec: 60}), 
    goalController.createGoalController
)
goalRouter.post('/',
    rateLimit({keyPrefix: 'updateGoal/:id', limit: 10, windowSec: 60}),
    goalController.updateGoalController
)
goalRouter.delete('/:id', 
    rateLimit({keyPrefix: 'deleteGoal', limit: 10, windowSec: 60}),
    goalController.deleteGoalController
)
goalRouter.get('/',
    rateLimit({keyPrefix: 'deleteGoal', limit: 10, windowSec: 60}),
    goalController.getGoalController
)

export default goalRouter