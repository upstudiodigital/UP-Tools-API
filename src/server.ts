import express, {type Express, type Request, type Response, type NextFunction} from 'express'
import cors from 'cors'
import 'dotenv/config'
import 'express-async-errors'

import fileUpload from 'express-fileupload';
import {router} from './routes'

import path from 'path'

const app: Express = express()

app.use(cors())
app.use(fileUpload({
    limits: {
        fileSize: 50 * 1024 * 1024
    }
}))

app.use(express.json())

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    if(err instanceof Error && err.name == "LimitExceeded"){
        res.status(500).json({
            status: "error",
            message: "Arquivo excede o tamanho máximo permitido de 50 MB"
        })
    }
    
    if(err instanceof Error){
        return res.status(400).json({
            err: err.message
        })
    }
    
    return res.status(500).json({
        status: "error",
        message: "Internal server error"
    })
})

app.use(router)
app.use('/assets', express.static(path.join(__dirname, 'assets')))

const port = 3333;

app.listen(port, () => {
    console.log(`Servidor online | http://localhost:${port}`)
});