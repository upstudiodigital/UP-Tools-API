import {Request,Response} from 'express'
import { GetAllUserService } from '../../services/Users/getAllUsersServices'
import { deformatter } from '../../utils/desformatter'

class GetAllUserController {
  async handle(req: Request,res: Response){
    const id_user_logged = req.user_id
    const idOtherUser = req.query.idOtherUser as string
    const name = req.query.name as string
    const email = req.query.email as string
    const cpf = req.query.cpf as string
    const cep = req.query.cep as string
    const phone = req.query.phone as string
    const birthDate = req.query.birthDate as string
    const residence = req.query.residence as string
    const neighborhood = req.query.neighborhood as string
    const address = req.query.address as string
    const city = req.query.city as string;
    const gender = req.query.gender as string;
    const typeAccess = req.query.typeAccess as string;
    const masterAccess = req.query.masterAccess as string
    const status = req.query.status as string
    const page = req.query.page as string; 
    const limit = req.query.limit as string

   
    
    const getAllUser = new GetAllUserService()
    const responseGetAllUser = await getAllUser.execute({
      id_user_logged,
      idOtherUser,
      name,
      email,
      cpf: cpf ? deformatter(cpf) : null,
      phone: phone ? deformatter(phone) : null,
      birthDate,
      residence,
      neighborhood,
      address,
      city,
      gender,
      typeAccess,
      cep,
      masterAccess: masterAccess === 'true' ? true : false,
      status: status !== 'false' ? true : false,
      page: page ? Number(page) : null,
      limit: limit ? Number(limit) : null
    })


    return res.status(responseGetAllUser.data.status).json(responseGetAllUser.data)

  }
}

export { GetAllUserController };
