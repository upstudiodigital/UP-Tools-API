import {Router, Response, Request} from 'express';
import { isLogged} from './middlewares/isLogged';

const router = Router()

router.get("/", (_: Request, res: Response) => {
    return res.status(200).json({
        message: "API Online"
    })
})


export { router }