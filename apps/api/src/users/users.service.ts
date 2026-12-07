import { Injectable } from "@nestjs/common";
import { Role, User } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  createUser(
    email: string,
    nombre: string,
    passwordHash: string,
    rol: Role = Role.CLIENTE,
  ): Promise<User> {
    return this.prisma.user.create({
      data: { email, nombre, passwordHash, rol },
    });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }
}
