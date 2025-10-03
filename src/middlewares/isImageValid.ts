import { Request, Response, NextFunction} from 'express'
import { UploadedFile } from 'express-fileupload';


export const isImageValid = (req: Request, res: Response, next: NextFunction) => {
    const imagesFile = req.files?.identificationPhotoUrl as UploadedFile;
    const allowTypeFile = ["image/jpeg", "image/png"];

    if(!allowTypeFile.includes(imagesFile?.mimetype)){
        return res.status(401).json({
           message: "Esse formato de imagem não é aceito pelo sistema. Por favor, verifique se a imagem está nos formatos permitidos (JPG ou PNG).",
        })
    }

    return next()
        
}