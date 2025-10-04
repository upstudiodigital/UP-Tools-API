import {Request,Response} from 'express'

import { EditUserServices } from '../../services/Users/editUserServices'

class EditUserController {
  async handle(req: Request,res: Response){
    const id_user_logged = req.user_id

    const {
      id,
      name,
      email,
      password,
      cpf,
      phone,
      birthDate,
      residence,
      neighborhood,
      address, 
      city, 
      cep,       
      region_code,  
      number_address,
      typeAccessParam, 
      termsUsePlatform,
      termsUseLGPD,
      termsUsePark,
      termsPrivacyPolicy,
      gender,
      status,
    } = req.body
    
    const editUser = new EditUserServices()
    const responseEditUser = await editUser.execute({
      id,
      id_user_logged,
      name,
      email,
      password,
      cpf,
      phone,
      birthDate,
      residence,
      neighborhood,
      address,
      city,
      cep,       
      region_code,  
      number_address, 
      gender,
      typeAccessParam,
      termsUsePlatform,
      termsUseLGPD,
      termsUsePark,
      termsPrivacyPolicy,
      status
    })


    return res.status(responseEditUser.data.status).json(responseEditUser.data)

  }
}

export { EditUserController };
