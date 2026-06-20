import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { setSessionCookie } from "@/lib/session";
import { loginSchema, registerSchema, userCreateSchema } from "@/lib/validators";

export class AuthService {
  static async hashPassword(password: string) {
    return bcrypt.hash(password, 12);
  }

  static async validatePassword(password: string, hash: string) {
    return bcrypt.compare(password, hash);
  }

  static async register(input: unknown) {
    const data = registerSchema.parse(input);
    const existing = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (existing) throw new Error("Ya existe un usuario con ese correo.");

    const household = await prisma.household.create({ data: { name: data.householdName } });
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        passwordHash: await this.hashPassword(data.password),
        role: "ADMIN",
        householdId: household.id
      }
    });
    await setSessionCookie(user);
    return user;
  }

  static async login(input: unknown) {
    const data = loginSchema.parse(input);
    const user = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (!user || !(await this.validatePassword(data.password, user.passwordHash))) {
      throw new Error("Credenciales invalidas.");
    }
    await setSessionCookie(user);
    return user;
  }

  static async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) return null;
    const token = crypto.randomBytes(32).toString("hex");
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60)
      }
    });
    return token;
  }

  static async resetPassword(token: string, password: string) {
    const record = await prisma.passwordResetToken.findUnique({ where: { token } });
    if (!record || record.used || record.expiresAt < new Date()) {
      throw new Error("Token invalido o vencido.");
    }
    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash: await this.hashPassword(password) }
      }),
      prisma.passwordResetToken.update({ where: { id: record.id }, data: { used: true } })
    ]);
  }

  static async createHouseholdUser(householdId: string, input: unknown) {
    const data = userCreateSchema.parse(input);
    return prisma.user.create({
      data: {
        name: data.name,
        email: data.email.toLowerCase(),
        role: data.role,
        passwordHash: await this.hashPassword(data.password),
        householdId
      }
    });
  }
}
