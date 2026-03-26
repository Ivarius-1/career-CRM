import bcrypt from 'bcrypt'
import { workerData, parentPort } from 'worker_threads'

const {type, password, hash} = workerData

if(type === 'hash'){
    bcrypt.hash(password, 10).then(result => parentPort?.postMessage(result))
} else if(type === 'compare'){
    bcrypt.compare(password, hash).then(result => parentPort?.postMessage(result))
}