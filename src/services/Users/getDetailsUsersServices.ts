import { TypesAccess } from "../../keys/typeAccess/typesAccess";
import prismaClient from "../../prisma";
import { formatterCEP } from "../../utils/formatters/formatterCEP";
import { formatterCPF } from "../../utils/formatters/formatterCPF";
import { formatterDateToIso } from "../../utils/formatters/formatterDate";

interface IGetDetailsUserService {
    id: string; 
    id_user_logged: string;
}

class GetDetailsUserService {
  async execute({
    id_user_logged,
    id
  }: IGetDetailsUserService) {
 
    if (!id) {
        return {
          data: {
            message: "Não foi possível realizar esta ação, por favor informe o (id) do usuário.",
          },
          status: 400,
        };
    }

    const userExistsLogged = await prismaClient.user.findFirst({
        where: { id: id_user_logged },
        select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            cpf: true,
            birthDate: true,
            gender: true,
            city: true,
            residence: true,
            neighborhood: true, 
            address: true,
            cep: true,
            number_address: true,
            region_code: true,
            masterAccess: true,
            typeAccess: true,
            status: true, 
            created_At: true
        }
    });

    if (!userExistsLogged) {
        return {
            data: {
                message: "Não foi possível realizar a ação, o usuário responsável não foi encontrado.",
            },
            status: 404,  
        };
    }

    const userExists = await prismaClient.user.findFirst({
        where: {  id: {
            contains: id, // `id` é a sequência parcial que você quer buscar
        }, 
       },
        select: {
            id: true,
            name: true,
            email: true,
            cpf: true,
            birthDate: true,
            phone: true,
            gender: true,
            city: true,
            residence: true,
            neighborhood: true, 
            address: true,
            cep: true,
            number_address: true,
            region_code: true,
            masterAccess: true,
            typeAccess: true,
            termsUsePlatform: true,
            termsUseLGPD: true,
            termsUsePark: true,
            termsPrivacyPolicy: true,
            termsReceiptNews: true,
            registeredBy: true, 
            typeAccessRegisteredBy: true,
            cpfRegisteredBy: true,
            dateRegisteredBy: true,

            editedBy: true,
            typeAccessEditedBy: true, // para quando o admin ou master cadastrar um novo cliente saber quem cadastrou esse novo usuário
            cpfEditedBy: true, 
            dateEditedBy: true, 
            
            tutorialFirstAccess: true,
            status: true, 
            created_At: true,
            
            //dependents: true,
            //passports: true,
            //vouchers: true,
            //wallets: true,
        },
    });

    if (!userExists) {
        return {
            data: {
              message: "Não foi possível realizar esta ação, o usuário não existe.",
            },
            status: 404,
        };
    }

    // Restringir acesso aos dados do usuário Master se o usuário logado for Administrador
    if (
      userExistsLogged.typeAccess === TypesAccess.Admin &&
      userExists.masterAccess
    ) {
        return {
            data: {
                message: "Acesso negado. Administradores não podem visualizar dados de contas master.",
            },
            status: 403,
        };
    }

    // Buscar e formatar os detalhes do usuário se o acesso for permitido
    /*const formattedVouchers = userExists.vouchers.map(voucher => ({
        ...voucher,
        products: typeof voucher.products === 'string' ? JSON.parse(voucher.products) : voucher.products,
    })); 
    */
    return {
        data: {
            items: {
            ...userExists,
            //vouchers: formattedVouchers,
            cpf: formatterCPF(userExists.cpf),
            cep: formatterCEP(userExists.cep),
            birthDate: formatterDateToIso(userExists.birthDate),
            }
        },
        status: 200,
    };
  }
}

export { GetDetailsUserService };
