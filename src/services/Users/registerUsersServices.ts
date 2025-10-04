import { hash } from "bcryptjs";
import prismaClient from "../../prisma";
import { formatterDateToIso } from "../../utils/formatters/formatterDate";
import { validationsUserService } from "../../utils/validationsServices/validationsUserService";
import { TypesAccess } from "../../keys/typeAccess/typesAccess";
import { todayWithTime } from "../../utils/formatters/formatterToday";

interface IRegisterUsersService {
  id_user_logged?: string;
  name: string; // nome do cliente ou administrador
  email: string; // email
  password: string; // senha
  cpf: string; // cpf
  phone: string; // numero de telefone
  birthDate: string; // Data de nascimento
  residence?: string; // casa ou detalhe da morada
  neighborhood?: string; // bairro
  address?: string; // endereço
  city?: string; // cidade
  cep?: string;
  region_code?: string;
  number_address: string;
  gender?: string; // gênero
  status?: boolean | null;
  typeAccessParam?: string | null
  termsUsePlatform?: boolean | null
  termsUseLGPD?: boolean | null
  termsUsePark?: boolean | null
  termsPrivacyPolicy?: boolean | null
  termsReceiptNews?: boolean | null
}

class RegisterUsersService {
  async execute({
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
    termsUsePlatform,
    termsUseLGPD,
    termsUsePark,
    termsPrivacyPolicy,
    termsReceiptNews,
    typeAccessParam,
    status,
  }: IRegisterUsersService) {
    
    if (!id_user_logged) {
      return {
        data: {
          message: "Não foi possível prosseguir com esta ação,informe o id do responsável",
          status: 400,
        },
      };
    }

    const userExistsLogged = await prismaClient.user.findFirst({
      where: {
        id: id_user_logged,
      },
    });

    const userCPFExists = await prismaClient.user.findFirst({
      where: { cpf: cpf },
    });

    if (!userExistsLogged) {
      return {
        data: {
          message: "Não foi possível prosseguir com esta ação, usuário responsável não existe",
          status: 404,
        },
      };
    }

    if (
      userExistsLogged.typeAccess === TypesAccess.User ||
      userExistsLogged.typeAccess === TypesAccess.Promoter ||
      userExistsLogged.typeAccess === TypesAccess.Worker
    ) {
      return {
        data: {
          message: "Não foi possível prosseguir com esta ação, sua conta não possui permissão para está ação apenas (Master e Admin)",
          status: 404,
        },
      };
    }
    
    const validationError = validationsUserService({
      name,
      email,
      password,
      cpf,
      phone,
      gender: gender ?? null,
      cpfExists: userCPFExists ? true : false,
    });

    if (validationError) {
     return validationError;
    }

    if (password.length < 8) {
      return {
        data: {
          message: "A senha deve ter no mínimo 8 caracteres para garantir maior segurança.",
          status: 401,
        },
      };
    }

    const todayAt = todayWithTime();

    const passwordHash = await hash(password, 8);
    const dateRegisteredBy = new Date();

    const responseRegisterUser = await prismaClient.user.create({
      data: {
        name,
        email,
        password: passwordHash,
        cpf,
        phone,
        birthDate: formatterDateToIso(birthDate),
        gender,
        residence,
        neighborhood,
        address,
        city,
        cep, 
        region_code,
        number_address,
        status,        
        termsUsePlatform: termsUsePlatform !== null ? termsUsePlatform : true,
        termsUseLGPD: termsUseLGPD !== null ? termsUseLGPD : true,
        termsUsePark: termsUsePark !== null ? termsUsePark : true,
        termsReceiptNews: termsReceiptNews !== null ? termsReceiptNews : true,
        termsPrivacyPolicy: termsPrivacyPolicy !== null ? termsPrivacyPolicy : true,
        typeAccess: typeAccessParam ? typeAccessParam : TypesAccess.User,
        masterAccess: typeAccessParam === TypesAccess.Master || typeAccessParam === TypesAccess.Owner || typeAccessParam === TypesAccess.Developer ? true : false,
        registeredBy: userExistsLogged?.name ? userExistsLogged?.name : null,
        typeAccessRegisteredBy: userExistsLogged?.typeAccess ? userExistsLogged?.typeAccess : null,
        cpfRegisteredBy: userExistsLogged?.cpf ? userExistsLogged?.cpf : null,
        dateRegisteredBy: dateRegisteredBy ? formatterDateToIso(dateRegisteredBy) : null,
        tutorialFirstAccess: true,
        created_At: todayAt,
      },
    });

    return {
      data: {
        id: responseRegisterUser.id,
        message: "Usuário cadastrado com sucesso!",
        status: 201,
      },
    };
  }
}

export { RegisterUsersService };
