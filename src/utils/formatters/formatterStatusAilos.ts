let httpStatus = 200;

export const formatterStatusAilos = (responsePix: string) => {
  switch (responsePix?.toUpperCase()) {
    case "ATIVA":
      httpStatus = 200; // ok
      break;
    case "CONCLUIDA":
      httpStatus = 409; // já foi paga
      break;
    case "EXPIRADA":
      httpStatus = 408; // expirou
      break;
    case "REMOVIDA_PELO_USUARIO_RECEBEDOR":
      httpStatus = 410; // removida
      break;
    default:
      httpStatus = 500; // erro inesperado
  }

  return httpStatus;
};
