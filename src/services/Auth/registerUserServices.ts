import { hash } from "bcryptjs";
import prismaClient from "../../prisma";
import { formatterDateToIso } from "@/utils/formatters/formatterDate"; 
import { validationsUserService } from "@/utils/validationsServices/validationsUserService"; 
import { todayWithTime } from "@/utils/formatters/formatterToday";

interface IRegisterUserService {
  name: string; // nome do cliente ou administrador
  email: string; // email
  password: string; // senha
  cpf: string; // cpf
  phone: string; // numero de telefone
  birthDate: string; // Data de nascimento
  gender?: string; // gênero
  termsUsePlatform?: boolean | null
  termsUseLGPD?: boolean | null
  termsUsePark?: boolean | null
  termsPrivacyPolicy?: boolean | null
  termsReceiptNews?: boolean | null
}

class RegisterUserService {
  async execute({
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
  }: IRegisterUserService) {

   
    const userCPFExists = await prismaClient.user.findFirst({
      where: { cpf: cpf },
    });
  
    const validationError = validationsUserService({
      name,
      email,
      password,
      cpf,
      phone,
      birthDate,
      gender: gender ?? null,
      cpfExists: userCPFExists ? true : false,   
    });

    if (validationError) {
       return validationError;
    }

    if(password.length < 8 ){
      return {
        data: {
          message:
            "A senha deve ter de 8 a 14 caracteres para garantir maior segurança.",
          status: 401,
        },
      };
    }

    
    if(password.length > 14 ){
      return {
        data: {
          message:
            "A senha deve ter de 8 a 14 caracteres para garantir maior segurança. você ultrapassou o limite de caracteres",
          status: 401,
        },
      };
    }


    if(!termsPrivacyPolicy){
      return {
        data: {
          message:
            "Para prosseguir com o cadastro, leia atentamente aos termos de privacidade e concorde.",
          status: 401,
        },
      }
    }

    if(!termsUsePlatform){
      return {
        data: {
          message:
            "Para prosseguir com o cadastro, leia atentamente aos termos de uso da plataforma e concorde.",
          status: 401,
        },
      }
    }

    if(!termsUseLGPD){
      return {
        data: {
          message:
            "Para prosseguir com o cadastro, leia atentamente aos termos de LGPD e concorde.",
          status: 401,
        },
      }
    }

    
    
    const passwordHash = await hash(password,8)
    const todayAt = todayWithTime();
    await prismaClient.user.create({
      data: {
        name,
        email,
        password: passwordHash,
        cpf,
        phone,
        birthDate: formatterDateToIso(birthDate),
        gender,
        termsUsePlatform: termsUsePlatform !== null ? termsUsePlatform : null,
        termsUseLGPD: termsUseLGPD !== null ? termsUseLGPD : null,
        termsUsePark: termsUsePark !== null ? termsUsePark : null,
        termsPrivacyPolicy: termsPrivacyPolicy !== null ? termsPrivacyPolicy : null,
        termsReceiptNews: termsReceiptNews !== null ? termsReceiptNews : null,
        created_At: todayAt
      },
    });

    return {
      data: {
        message: "Usuário cadastrado com sucesso!",
        status: 201,
      },
    };
  }
}

export { RegisterUserService };
