import { hash } from "bcryptjs";
import { TypesAccess } from "../../keys/typeAccess/typesAccess";
import prismaClient from "../../prisma";
import {
  formatterDate,
  formatterDateToIso,
} from "../../utils/formatters/formatterDate";
import { validationsUserService } from "../../utils/validationsServices/validationsUserService";
import { validatorPermissions } from "../../utils/validators/validatorPermissions";
import { deformatter } from "../../utils/desformatter";
import e from "express";

interface IEditUserService {
  id: string;
  id_user_logged: string;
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
  typeAccessParam?: string | null
  termsUsePlatform?: boolean | null
  termsUseLGPD?: boolean | null
  termsUsePark?: boolean | null
  termsPrivacyPolicy?: boolean | null
  gender?: string; // gênero
  status?: boolean | null;
}

class EditUserServices {
  async execute({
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
    typeAccessParam,
    termsUsePlatform,
    termsUseLGPD,
    termsUsePark,
    termsPrivacyPolicy,
    gender,
    status,
  }: IEditUserService) {
    if (!id) {
      return {
        data: {
          message:
            "Não foi possível realizar está ação, por favor informe o (id) do usuário.",
          status: 400,
        },
      };
    }

    const userExistsLogged = await prismaClient.user.findFirst({
      where: {
        id: id_user_logged,
      },
    });
    
    if (!userExistsLogged) {
      return {
        data: {
          message:
            "Não foi possível realizar a ação, o usuário responsável não foi encontrado.",
          status: 404,
        },
      };
    }
    const userExists = await prismaClient.user.findFirst({
      where: { 
        id: id
      },
    });

    const userEmailExists = await prismaClient.user.findFirst({
      where: { email: email, NOT: { id: id } },
    });


    const userCPFExists = await prismaClient.user.findFirst({
      where: { cpf: cpf, NOT: { id: id, cpf: cpf } },
    });

    const validationPermission = validatorPermissions({
      typeAccess: userExistsLogged.typeAccess || "",
    });

    if(!userExists){
      return {
        data: {
          message: "Não foi possível realizar esta ação, o usuário não existe.",
          status: 400,
        },
      };
    }

    if (id !== id_user_logged && !validationPermission) {
      return {
        data: {
          message:
            "Sua conta não possui permissão para realizar esta ação, sua conta pode editar apenas o seus dados.",
          status: 403,
        },
      };
    }

    
    if(email !== userExists.email && userEmailExists){
      return {
        data: {
          message: "Não foi possível realizar esta ação, este email já está em uso.",
          status: 400,
        },
      };
    }
 
    if (cpf !== userExists.cpf && userCPFExists) {
      return {
        data: {
          message:
            "Não foi possível realizar está ação, esse CPF está em uso.",
          status: 400,
        },
      };
    }
 
    if(password && password.length < 8 ){
      return {
        data: {
          message:
            "A senha deve ter de 8 a 14 caracteres para garantir maior segurança.",
          status: 401,
        },
      };
    }

    
    if(password && password.length > 14 ){
      return {
        data: {
          message:
            "A senha deve ter de 8 a 14 caracteres para garantir maior segurança. você ultrapassou o limite de caracteres",
          status: 401,
        },
      };
    }

    if (id === id_user_logged) {
      await prismaClient.user.update({
        where: {
          id: id_user_logged,
        },
        data: {
          name: name ? name : userExistsLogged.name,
          email: email ? email : userExistsLogged.email,
          password: password ? await hash(password, 8) : userExistsLogged.password,
          cpf: cpf ? deformatter(cpf) : userExistsLogged.cpf,
          phone: phone ? deformatter(phone) : userExistsLogged.phone,
          birthDate: birthDate ? formatterDateToIso(birthDate) : userExistsLogged.birthDate,
          residence: residence ? residence : null,
          neighborhood: neighborhood ? neighborhood : null,
          address: address ? address : null,
          city: city ? city : null,
          gender: gender ? gender : userExistsLogged.gender,
          cep: cep ? deformatter(cep) : null,
          region_code: region_code ? region_code : null,
          number_address: number_address ? number_address : null,

          termsUsePlatform: termsUsePlatform !== null ? termsUsePlatform : userExistsLogged?.termsUsePlatform,
          termsUseLGPD: termsUseLGPD !== null ? termsUseLGPD :  userExistsLogged?.termsUseLGPD,
          termsUsePark: termsUsePark !== null ? termsUsePark : userExistsLogged?.termsUsePark,
          termsPrivacyPolicy: termsPrivacyPolicy !== null ? termsPrivacyPolicy : userExistsLogged?.termsPrivacyPolicy,
    
          status:
            status !== null && userExistsLogged.typeAccess !== TypesAccess.User
              ? status
              : userExistsLogged.status,
        },
      });

      return {
        data: {
          message: "Sua conta foi atualizada com sucesso!",
          status: 201,
        },
      };
    }

    
    if (password && password?.length < 8) {
      return {
        data: {
          message:
            "A senha deve ter no mínimo 8 caracteres para garantir maior segurança.",
          status: 401,
        },
      };
    }


    
    if(password && password.length > 14 ){
      return {
        data: {
          message:
            "A senha deve ter de 8 a 14 caracteres para garantir maior segurança. você ultrapassou o limite de caracteres",
          status: 401,
        },
      };
    }

    if (status && userExistsLogged.typeAccess === TypesAccess.User || userExistsLogged.typeAccess === TypesAccess.Promoter  || userExistsLogged.typeAccess === TypesAccess.Worker) {
      return {
        data: {
          message:
            "Não foi possível realizar essa ação, sua conta não tem permissão para alterar o status do usuário",
          status: 403,
        },
      };
    }

    const dateEditedBy = new Date()

    await prismaClient.user.update({
      where: {
        id: id,
      },
      data: {
        name: name ? name : userExists.name,
        email: email ? email : userExists.email,
        password: password ? await hash(password, 8) : userExists.password,
        cpf: cpf ? cpf : userExists.cpf,
        phone: phone ? phone : userExists.phone,
        birthDate: birthDate ? formatterDateToIso(birthDate) : userExists.birthDate,
        residence: residence ? residence : userExists.residence,
        neighborhood: neighborhood ? neighborhood : userExists.neighborhood,
        address: address ? address : userExists.address,
        city: city ? city : userExists.city,
        cep: cep ? cep : userExists.cep,
        region_code: region_code ? region_code : userExists.region_code,
        number_address: number_address ? number_address : userExists.number_address,
        gender: gender ? gender : userExists.gender,
        typeAccess: typeAccessParam ? typeAccessParam : userExists.typeAccess,
        termsUsePlatform: termsUsePlatform !== null ? termsUsePlatform : userExists?.termsUsePlatform,
        termsUseLGPD: termsUseLGPD !== null ? termsUseLGPD : userExists?.termsUseLGPD,
        termsUsePark: termsUsePark !== null ? termsUsePark : userExists?.termsUsePark,
        termsPrivacyPolicy: termsPrivacyPolicy !== null ? termsPrivacyPolicy : userExists?.termsPrivacyPolicy,
       
        editedBy: userExistsLogged?.name ? userExistsLogged?.name : null,
        typeAccessEditedBy: userExistsLogged?.typeAccess ? userExistsLogged?.typeAccess : null, 
        cpfEditedBy: userExistsLogged?.cpf ? userExistsLogged?.cpf : null,
        dateEditedBy: dateEditedBy ? formatterDateToIso(dateEditedBy) : null,

       
        /*masterAccess:
          masterAccess !== null &&
          userExistsLogged.typeAccess === TypesAccess.Master &&
          userExistsLogged.masterAccess
            ? masterAccess
            : userExists.masterAccess,
        typeAccess:
          typeAccess &&
          userExistsLogged.typeAccess === TypesAccess.Master &&
          userExistsLogged.masterAccess
            ? typeAccess
            : userExists.typeAccess ?? TypesAccess.User,*/
        status:
          status !== null && userExistsLogged.typeAccess !== TypesAccess.User
            ? status
            : userExists.status,
      },
    });

    return {
      data: {
        message: "Usuário atualizado com sucesso!",
        status: 201,
      },
    };
  }
}

export { EditUserServices };
