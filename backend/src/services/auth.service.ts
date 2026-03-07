import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { UserRepository } from "../repositories/user.repository.js";
import { UnauthorizedError, ConflictError } from "../utils/errors.js";
import type { CreateUserDTO, LoginDTO, AuthResponse } from "@/types";

export class AuthService {
  constructor(private userRepository: UserRepository) {}

  async register(userData: CreateUserDTO): Promise<AuthResponse> {
    const existingUser = await this.userRepository.findByEmail(userData.email);

    if (existingUser) {
      throw new ConflictError("Email already exists");
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const user = await this.userRepository.create({
      ...userData,
      password: hashedPassword,
    });

    const accessToken = this.generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const refreshToken = this.generateRefreshToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role as any,
        departmentId: user.department_id ?? undefined,
        phone: user.phone ?? undefined,
        specialization: user.specialization ?? undefined,
        isActive: user.is_active ?? true,
        lastLoginAt: user.last_login_at?.toISOString(),
        createdAt: user.created_at.toISOString(),
        updatedAt: user.updated_at.toISOString(),
      },
    };
  }

  async login(loginData: LoginDTO): Promise<AuthResponse> {
    console.log("[DEBUG] Login attempt for:", loginData.email);
    const user = await this.userRepository.findByEmail(loginData.email);

    if (!user) {
      console.log("[DEBUG] User not found:", loginData.email);
      throw new UnauthorizedError("Invalid credentials");
    }

    console.log("[DEBUG] User found, comparing password");
    const isValid = await bcrypt.compare(loginData.password, user.password);
    console.log("[DEBUG] Password valid:", isValid);

    if (!isValid) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const accessToken = this.generateToken({
      id: user.id,
      userId: user.id, // Keep for backwards compatibility
      email: user.email,
      role: user.role,
    });

    const refreshToken = this.generateRefreshToken({
      id: user.id,
      userId: user.id, // Keep for backwards compatibility
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role as any,
        departmentId: user.department_id ?? undefined,
        phone: user.phone ?? undefined,
        specialization: user.specialization ?? undefined,
        isActive: user.is_active ?? true,
        lastLoginAt: user.last_login_at?.toISOString(),
        createdAt: user.created_at.toISOString(),
        updatedAt: user.updated_at.toISOString(),
      },
    };
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    try {
      const payload = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET!
      ) as any;

      const user = await this.userRepository.findById(payload.userId || payload.id);

      if (!user) {
        throw new UnauthorizedError("User not found");
      }

      const accessToken = this.generateToken({
        id: user.id,
        userId: user.id, // Keep for backwards compatibility
        email: user.email,
        role: user.role,
      });

      return { accessToken };
    } catch (error) {
      throw new UnauthorizedError("Invalid refresh token");
    }
  }

  private generateToken(payload: any): string {
    return jwt.sign(payload, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN || "15m",
    } as jwt.SignOptions);
  }

  private generateRefreshToken(payload: any): string {
    return jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
    } as jwt.SignOptions);
  }
}
