
import nodemailer from 'nodemailer'

type TransporterProps = {
    authEmail: string,
    authPassword: string
}
export const transporter = ({authEmail,authPassword}: TransporterProps) => {
   return nodemailer.createTransport({
        host: process.env.SMTP_HOST_NODEMAILER ?? 'smtp.gmail.com',
        port: 465,
        secure: true, // Usar true para 465 e false para 587
        auth: {
            user: authEmail ?? "parquesuport@gmail.com",
            pass: authPassword ?? "bgmaoarwyqtqtuxm",
        },
    })

}

