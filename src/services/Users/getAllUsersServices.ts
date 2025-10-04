import { TypesAccess } from "../../keys/typeAccess/typesAccess";
import { TypesExpiration } from "../../keys/typeExpiration/typesExpiration";
import { TypeUser } from "../../keys/typeUsers/typesAccess";
import prismaClient from "../../prisma";
import { formatterCEP } from "../../utils/formatters/formatterCEP";
import { formatterCPF } from "../../utils/formatters/formatterCPF";
import { formatterDate, formatterDateToIso } from "../../utils/formatters/formatterDate";
import { todayFormatted } from "../../utils/formatters/formatterToday";
import { validatorPermissions } from "../../utils/validators/validatorPermissions";
import dayjs from "dayjs";
interface IGetAllUserService {
  id_user_logged: string;
  idOtherUser: string | null;
  name?: string | null;
  email?: string | null;
  cpf?: string | null;
  phone?: string | null;
  birthDate?: string | null;
  residence?: string | null;
  neighborhood?: string | null;
  address?: string | null;
  city?: string | null;
  gender?: string | null;
  cep?: string | null;
  typeAccess?: string | null;
  masterAccess?: boolean | null;
  status?: boolean;
  page?: number | null;
  limit?: number | null;
}

class GetAllUserService {
  async execute({
    id_user_logged,
    idOtherUser,
    name,
    email,
    cpf,
    phone,
    birthDate,
    residence,
    neighborhood,
    address,
    city,
    gender,
    cep,
    typeAccess,
    masterAccess,
    status,
    page,
    limit,
  }: IGetAllUserService) {
    const userExistsLogged = await prismaClient.user.findFirst({
      where: { id: id_user_logged },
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

    const responseValidation = validatorPermissions({
      typeAccess: userExistsLogged.typeAccess,
    });

    if (!responseValidation) {
      return {
        data: {
          message: "Sua conta não possui permissão para realizar esta ação.",
          status: 403,
        },
      };
    }

    if (typeAccess && userExistsLogged.typeAccess === TypesAccess.User ||  userExistsLogged.typeAccess === TypesAccess.Promoter) {
      return {
        data: {
          message: "Sua conta não possui permissão para buscar pelos parâmetros de tipo do usuário",
          status: 403,
        },
      };
    }
   

    const where: any = { id: { not: id_user_logged } };
    
    if((userExistsLogged?.typeAccess === TypesAccess.Owner || userExistsLogged?.typeAccess === TypesAccess.Developer) ){
       where.typeAccess = { contains: typeAccess, mode: "insensitive" };
    }
      
    if (userExistsLogged.typeAccess === TypesAccess.Master) {
      where.typeAccess = { notIn: [TypesAccess.Master, TypesAccess.Owner, TypesAccess.Developer] };
    }
    
    if (userExistsLogged.typeAccess === TypesAccess.Admin) {
      where.typeAccess = { notIn: [TypesAccess.Admin, TypesAccess.Master, TypesAccess.Owner, TypesAccess.Developer] };
    } 

    else if (userExistsLogged.typeAccess === TypesAccess.Worker) {
      where.typeAccess = { notIn: [TypesAccess.Admin, TypesAccess.Owner, TypesAccess.Developer, TypesAccess.Master, TypesAccess.Worker] };
    }
    // Aplicar filtros adicionais
    if (idOtherUser) where.id = { contains: idOtherUser, mode: "insensitive"}
 
    if (name) where.OR = [
      { name: { contains: name, mode: "insensitive" }},
      { dependents: {
        some: {
          name: {
            contains: name,
            mode: "insensitive"
      }
     }
    }}
    ];
    
    if (email) where.email = { contains: email, mode: "insensitive" };
    if (cpf) where.OR = [
      { cpf: { contains: cpf }},
      { dependents: {
        some: {
          cpf: {
            contains: cpf
      }
     }
    }}
    ];
    if (phone) where.phone = { contains: phone };
    if (birthDate) where.birthDate = formatterDate(birthDate);
    if (residence) where.residence = { contains: residence, mode: "insensitive" };
    if (neighborhood) where.neighborhood = { contains: neighborhood, mode: "insensitive" };
    if (address) where.address = { contains: address, mode: "insensitive" };
    if (cep) where.cep = { contains: address, mode: "insensitive" };
    if (city) where.city = { contains: city, mode: "insensitive" };
    if (gender) where.gender = gender;
    if (status !== null) where.status = status;
    if (typeAccess) where.typeAccess = { contains: typeAccess, mode: "insensitive" };

    // Configurar paginação
    const shouldPaginate = page !== undefined || limit !== undefined;
    const skip = shouldPaginate ? ((page ?? 1) - 1) * (limit ?? 10) : undefined;
    const take = shouldPaginate ? (limit ?? 10) : undefined;

    // Consulta dos usuários
    const users = await prismaClient.user.findMany({
      where,
      skip,
      take,
      orderBy: { created_At: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        cpf: true,
        phone: true,
        birthDate: true,
        gender: true,
        city: true,
        residence: true,
        neighborhood: true,
        address: true,
        cep: true,
        number_address: true,
        region_code: true,
        typeAccess: true,

        masterAccess: true,
        termsUsePlatform: true,
        termsUseLGPD: true,
        termsUsePark: true,
        termsPrivacyPolicy: true,
        termsReceiptNews: true,
        
        registeredBy: true, 
        typeAccessRegisteredBy: true,
        cpfRegisteredBy: true,
        dateRegisteredBy: true,
        dependents: true,
        editedBy: true,
        typeAccessEditedBy: true, // para quando o admin ou master cadastrar um novo cliente saber quem cadastrou esse novo usuário
        cpfEditedBy: true, 
        dateEditedBy: true, 

        tutorialFirstAccess:true,
        status: true,
        created_At: true,
      },
    });

    const userIds = users.map((user: any) => user.id);


    const formattedUsers = users.map((user: any) => ({
      ...user,
      cpf: formatterCPF(user.cpf),
      cep: formatterCEP(user.cep),
      birthDate: user.birthDate ? formatterDateToIso(user.birthDate) : null,
    }));

    const totalUsers = await prismaClient.user.count({ where });
    const totalDependents = await prismaClient.dependents.count();
    const totalPages = shouldPaginate ? Math.ceil(totalUsers / (limit ?? 10)) : 1;

    
    return {
      data: {
        items: formattedUsers,
        totalDependents: totalDependents,
        totalItems: totalUsers,
        totalPages,
        currentPage: shouldPaginate ? page ?? 1 : 1,
        status: 200,
      },
      status: 200,
    };
  }
}

export { GetAllUserService };
