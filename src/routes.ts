import {Router, Response, Request} from 'express';
import { isLogged} from './middlewares/isLogged';
import { LoginUserController } from './controllers/Auth/loginUserController';
import { RegisterUserController } from './controllers/Auth/registerUserController';
import { RecoverPasswordController } from './controllers/Auth/PasswordRecover/recoverPasswordUserController';
import { RedefinePasswordController } from './controllers/Auth/PasswordRecover/redefinePasswordUserController';
import { GetAllUserController } from './controllers/Users/getAllUserController';
import { GetListUsersController } from './controllers/Users/getListUsersController';
import { GetDetailsUserController } from './controllers/Users/getDetailsUserController';
import { RegisterUsersController } from './controllers/Users/registerUsersController';
import { EditUserController } from './controllers/Users/editUserController';
import { DeleteUserController } from './controllers/Users/deleteUserController';

const router = Router()

router.get("/", (_: Request, res: Response) => {
    return res.status(200).json({
        message: "API Online"
    })
})

//router.post("/support", new SendEmailSuportController().handle)
// rotas para o login e cadastro do usuario, get de todos usuários cadastrados e get de detalhes de 1 usuário

router.post("/auth/login", new LoginUserController().handle); // endpoint para login
router.post("/auth/register", new RegisterUserController().handle); // endpoint para cadastrar uma conta cliente normal
router.post("/auth/recoverpassword", new RecoverPasswordController().handle) // endpoint para requerir a recuperação de senha com email
router.post("/auth/redefinepassword", new RedefinePasswordController().handle) // endpoint para redefinir a senha com token gerado pelo sistema.
 
router.get("/users", isLogged, new GetAllUserController().handle); // endpoint para dar get de usuários se tiver o masterAccess true ou for admim conseguir ver os clientes, o master vê todos usuários
router.get("/users/list", isLogged, new GetListUsersController().handle);
router.get("/users/:id", isLogged, new GetDetailsUserController().handle); // endpoint para dar get em detalhe da minha conta, se tiver acesso master ou admin consegue ver os detalhes das contas dos outros.
router.post("/users", isLogged, new RegisterUsersController().handle)
router.put("/users", isLogged, new EditUserController().handle); // endpoint para editar um usuário, se ele for cliente ele edita apenas a conta dele, se ele for admin ele edita a dele e a de um cliente se for master ele pode editar a dele e todos usuários
router.delete("/users/:id", isLogged, new DeleteUserController().handle); // endpoint para contas master ou admin poderem deletar contas do sistema

//router.put("/users/permissions", isLogged, new AllowAccessUserController().handle); // endpoint para contas master poderem tornar outras contas master
//router.put("/users/firstAcess", isLogged, new AllowUpdateTutorialFirstAccessController().handle)
 
//router.put("/users/terms", isLogged, new AllowUpdateTermsController().handle);//atualiza


export { router }