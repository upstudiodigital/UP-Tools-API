import { validatorAge } from "../validators/validatorAge";
import { validatorCPF } from "../validators/validatorCPF";
import { validateBirthDate } from "../validators/validatorDate";
import { validatorEmail } from "../validators/validatorEmail";
import { validatorFieldsEmpty } from "../validators/validatorFieldsEmpty";
import { isValidPhoneNumber } from "../validators/validatorPhone";

interface IParamsUserService {
  name: string; // nome do cliente ou administrador
  email: string; // email
  password?: string; // senha
  cpf: string; // cpf
  phone: string; // numero de telefone
  birthDate?: string | null; // Data de nascimento
  residence?: string; // casa ou detalhe da morada
  neighborhood?: string; // bairro
  address?: string; // endereço
  city?: string; // cidade
  cep?: string,
  region_code?: string,
  number_address?: string,
  gender?: string | null; // é o genero ele pode mandar masculino, feminino ou prefiro não dizer
  cpfExists?: boolean | null;
  userExists?: boolean | null;
}

export const validationsUserService = ({
  name,
  email,
  cpf,
  phone,
  birthDate,
  gender,
  cpfExists,
  userExists
}: IParamsUserService) => {

  const validatorEmpty = validatorFieldsEmpty(
    name,
    email,
    cpf,
    phone,
    gender
  );

  if (validatorEmpty) {
    return {
      data: {
        message:
          "Não foi possível realizar está ação, Preencha todos os campos obrigatórios.", //  (nome, e-mail, senha, cpf, telefone, data de nascimento, residencia, bairro, endereço, cidade e genero)
        fields: ['name','email','cpf','phone','gender'],
        status: 400,
      },
    };
  }

  
  if (!validatorEmail(email)) {
    return {
      data: {
        message: "Não foi possível realizar está ação, E-mail inválido.",
        status: 400,
      },
    };
  }

  if(!isValidPhoneNumber(phone)){
    return {
      data: {
        message: "Não foi possível realizar está ação, Número de telefone inválido.",
        status: 400,
      },
    };
  }

  if (!validatorCPF(cpf)) {
    return {
      data: {
        message:
          "Não foi possível realizar está ação, CPF inválido. Deve conter 11 dígitos.",
        status: 400,
      },
    };
  }

  if (birthDate && birthDate === '') {
    return {
      data: {
        message: "Não foi possível realizar está ação, é necessário informar sua data de nascimento !",
        status: 400,
      },
    };
  }
  if (birthDate && !validateBirthDate(birthDate)) {
    return {
      data: {
        message:
          "Não foi possível realizar está ação, É necessário ter pelo menos 18 anos para se cadastrar!",
        status: 400,
      },
    };
  }
  if (birthDate && validatorAge(birthDate)) {
    return {
      data: {
        message:
          "A ação não pode ser realizada. É necessário ter pelo menos 18 anos para prosseguir.",
        status: 400,
      },
    };
  }


  if(userExists !== null && userExists){
    return {
      data: {
        message: "Não foi possível realizar o esta ação, o usuário não existe.",
        status: 400,
      },
    };
  }
  

  if (cpfExists) {
    return {
      data: {
        message:
          "Não foi possível realizar está ação, esse CPF está em uso.",
        status: 400,
      },
    };
  }

 


 
};
