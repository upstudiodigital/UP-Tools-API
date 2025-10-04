import { PrismaClient } from "@prisma/client";
import { TypesAccess } from "@/keys/typeAccess/typesAccess"; 

const prisma = new PrismaClient();

interface RoleInput {
  name: string;
  description?: string;
  canCreate?: boolean;
  canRead?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
  canAdmin?: boolean;
}

export class RoleService {
  private allowedRoles = [TypesAccess.Owner, TypesAccess.Developer, TypesAccess.Master];

  // Criar Role
  async createRole(currentUser: any, data: RoleInput) {
    if (!this.allowedRoles.includes(currentUser.role?.name)) {
      throw new Error("Não autorizado para criar roles");
    }

    return prisma.role.create({
      data: {
        ...data,
      },
    });
  }

  // Listar todas Roles
  async getAllRoles() {
    return prisma.role.findMany();
  }

  // Buscar por ID
  async getRoleById(id: string) {
    return prisma.role.findUnique({ where: { id } });
  }

  // Atualizar Role
  async updateRole(currentUser: any, id: string, data: Partial<RoleInput>) {
    if (!this.allowedRoles.includes(currentUser.role?.name)) {
      throw new Error("Não autorizado para atualizar roles");
    }

    return prisma.role.update({
      where: { id },
      data,
    });
  }

  // Deletar Role
  async deleteRole(currentUser: any, id: string) {
    if (!this.allowedRoles.includes(currentUser.role?.name)) {
      throw new Error("Não autorizado para deletar roles");
    }

    return prisma.role.delete({ where: { id } });
  }
}
