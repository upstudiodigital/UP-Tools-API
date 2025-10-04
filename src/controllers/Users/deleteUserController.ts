import {Request,Response} from 'express'

import { DeleteUserService } from '../../services/Users/deleteUserServices'

class DeleteUserController {
  async handle(req: Request,res: Response){
    const id_user_logged = req.user_id

    const {
      id,
    } = req.params
    
    const editUser = new DeleteUserService()
    const responseRegisterUser = await editUser.execute({
      id,
      id_user_logged,
    })


    return res.status(responseRegisterUser.data.status).json(responseRegisterUser.data)

  }
}

export { DeleteUserController };
