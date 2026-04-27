import {Worker, workerData} from 'worker_threads'
import path from 'path'
import { fileURLToPath } from 'url'

const _dirname = path.dirname(fileURLToPath(import.meta.url))

const runWorker = <T>(workerData: object): Promise<T> => {
    return new Promise<T>((resolve, reject) => {
        const worker = new Worker(
            path.resolve(_dirname, '../Workers/bcrypt.worker.js'),
            {
                workerData,
                execArgv: ['--require', 'ts-node/register']
            }
        )
        worker.on('message', resolve)
        worker.on('error', reject)
    })
}

export const hashPassword = ((password: string) => {
    return runWorker<string>({type:'hash', password})
})

export const comparePassword = ((password: string, hash: string) => {
    return runWorker<boolean>({type: 'compare', password, hash})
})