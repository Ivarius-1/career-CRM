import { type ErrorRequestHandler } from "express";
import { AppError } from "../Utils/AppError.js";

export const globalErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500
    let message = err.message || 'Ошибка сервера'
    let status = err.status || 'error'
    let isOperational = err.isOperational || false

    if(err.code === 'P2025'){
        statusCode = 404
        message = 'Запись не найдена'
    }
    if(err.code === 'P2002'){
        statusCode = 400
        message = 'Значение занято'
    }
    if(err === 403){
        message = 'У вас нет прав на это действие'
    }
    if(err.name === 'JsonWebTokenError'){
        statusCode = 401
        message = 'Срок действия токена истёк'
    }
    if(statusCode === 500){
        console.error(`Критическая ошибка: ${message}`)
    }

    res.status(statusCode).json({
        status: status,
        message: message,
        isOperational: isOperational,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    })
}