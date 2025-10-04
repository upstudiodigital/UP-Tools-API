import { Request, Response } from "express";
import { RegisterUsersService } from "../../services/Users/registerUsersServices";



class RegisterUsersController {
  async handle(req: Request, res: Response) {
    const id_user_logged = req.user_id
    const {
      name,
      email,
      password,
      cpf,
      phone,
      birthDate,
      gender,
      residence,
      neighborhood,
      address, 
      city, 
      cep,       
      region_code,  
      number_address, 
      typeAccessParam,
      status,
      termsUsePlatform,
      termsUseLGPD,
      termsUsePark,
      termsPrivacyPolicy,
      termsReceiptNews
    } = req.body;

    const registerUser = new RegisterUsersService();
    const responseRegisterUser = await registerUser.execute({
      id_user_logged,
      name,
      email,
      password,
      cpf,
      phone,
      birthDate,
      gender,
      residence,
      neighborhood,
      address, 
      city, 
      cep,       
      region_code,  
      number_address, 
      typeAccessParam,
      status,
      termsUsePlatform,
      termsUseLGPD,
      termsUsePark,
      termsPrivacyPolicy,
      termsReceiptNews
      
    });

    return res
      .status(responseRegisterUser.data.status)
      .json(responseRegisterUser.data);
  }
}

export { RegisterUsersController };
