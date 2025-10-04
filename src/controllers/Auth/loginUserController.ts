import {Request,Response} from 'express'
import { LoginUserService } from '../../../services/Users/Auth/loginUserService'

class LoginUserController {
  async handle(req: Request,res: Response){
    const {cpf,password} = req.body
    
    const loginUser = new LoginUserService()
    const responseLoginUser = await loginUser.execute({
       cpf,
       password
    })


    return res.status(responseLoginUser.status).json(responseLoginUser.data)

  }
}

export { LoginUserController };
