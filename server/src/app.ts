import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import router from './Routes/index.js'
import { globalErrorHandler } from './Middleware/errorMiddleware.js'
import './Configs/env.js'

export const app = express()

app.use(express.json())

app.use(helmet())
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}))
app.use(cookieParser(process.env.COOKIE_SECRET))

app.use('/app', router)
app.use(globalErrorHandler)