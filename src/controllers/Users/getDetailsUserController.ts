import { Request, Response } from "express";
 
import { GetDetailsUserService } from "../../services/Users/getDetailsUsersServices";

class GetDetailsUserController {
  async handle(req: Request, res: Response) {
    const id_user_logged = req.user_id;

    const { id } = req.params;

    const getDetailsUser = new GetDetailsUserService();
    const responseGetDetailsUser = await getDetailsUser.execute({
      id,
      id_user_logged,
    });

    return res
      .status(responseGetDetailsUser.status)
      .json(responseGetDetailsUser.data);
  }
}

export { GetDetailsUserController };
