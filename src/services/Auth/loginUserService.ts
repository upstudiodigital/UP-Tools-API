import { compare } from "bcryptjs";
import prismaClient from "../../prisma";
import { sign } from "jsonwebtoken"; 
import { validatorCPF } from "@/utils/validators/validatorCPF";

interface ILoginUserService {
  cpf: string; // CPF
  password: string; // senha

}

class LoginUserService {
  async execute({ cpf, password }: ILoginUserService) {
    if (cpf === "" && password === "") {
      return {
        data: {
          message: "Verifique e preencha os campos (CPF, senha).",
        
        },
        status: 400,
      };
    }
    if (!validatorCPF(cpf)) {
      return {
        data: {
          message: "CPF inválido, preencha o campo corretamente.",
        
        },
        status: 400,
      };
    }

    const userExists = await prismaClient.user.findFirst({
      where: {
        cpf: cpf,
      },
    });

    if (!userExists) {
      return {
        data: {
          message: "Não foi possível prosseguir, usuário não existe!",
          
        },
        status: 400,
      
      };
    }

    const verifyPasswordHash = await compare(password, userExists.password);

    if (!verifyPasswordHash) {
      return {
        data: {
          message: "Credenciais CPF ou senha incorretas.",
        },
        status: 400,
      };
    }

    const token = sign(
      {
        name: userExists.name,
        password: userExists.password
      },
      process.env.JWT_SECRET ?? "",
      {
        subject: userExists?.id,
        expiresIn: "30d",
      }
    );

    return {
      data: {
        id: userExists.id,
        token: token,
        message: `Bem vindo ${userExists.name}`
      },
      status: 200,
    };
  }
}

export { LoginUserService };
