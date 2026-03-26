import { Router } from "express";
import { AuthMiddleware } from "../../Middleware/AuthMiddleware.js";
import { rateLimit } from "../../Middleware/rateLimit.js";
import { requireUser } from "../../Middleware/requireUser.js";
import { checkGoalOwner } from "../../Middleware/checkGoalOwner.js";
import { stepController } from "../../Controllers/CRMControllers/stepController.js";

const stepRouter = Router()

stepRouter.use(AuthMiddleware, requireUser)

stepRouter.post('/:id', 
    rateLimit({keyPrefix:'createStep', limit: 5, windowSec: 60}), 
    checkGoalOwner,
    stepController.createStepController
)
stepRouter.post('/:id/:stepId',
    rateLimit({keyPrefix:'updateStep', limit: 10, windowSec: 60}),
    checkGoalOwner,
    stepController.updateStepController
)
stepRouter.delete('/:id/:stepId',
    rateLimit({keyPrefix:'deleteStep', limit: 5, windowSec: 60}),
    checkGoalOwner,
    stepController.deleteStepController
)
stepRouter.get('/:id',
    stepController.getStepController
)

export default stepRouter