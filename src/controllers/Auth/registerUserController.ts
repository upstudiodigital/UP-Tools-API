import { Request, Response } from "express";
import { RegisterUserService } from "../../../services/Users/Auth/registerUserServices";


class RegisterUserController {
  async handle(req: Request, res: Response) {
    const {
      name,
      email,
      password,
      cpf,
      phone,
      birthDate,
      gender,
      termsUsePlatform,
      termsUseLGPD,
      termsUsePark,
      termsPrivacyPolicy,
      termsReceiptNews
    } = req.body;

    const registerUser = new RegisterUserService();
    const responseRegisterUser = await registerUser.execute({
      name,
      email,
      password,
      cpf,
      phone,
      birthDate,
      gender,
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

export { RegisterUserController };
