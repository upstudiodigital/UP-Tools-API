import { TypesAccess } from "../../../../../Freelancers/Resort dos Canyons/backend/backend_resort_v2/src/keys/typeAccess/typesAccess";

interface IValidatorPermissions {
    typeAccess: string,
}


export const validatorPermissions = ({typeAccess}: IValidatorPermissions) => {
  return (typeAccess === TypesAccess.Owner || typeAccess === TypesAccess.Developer || typeAccess === TypesAccess.Master || typeAccess === TypesAccess.Admin || typeAccess === TypesAccess.Worker)
 
}
