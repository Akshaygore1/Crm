import bcrypt from "bcrypt";
import { UserRepository, UserEntity } from "../repositories/user.repository.js";
import { NotFoundError } from "../utils/errors.js";
import type {
  CreateUserDTO,
  UpdateUserDTO,
  User,
  UserListQuery,
  UserRole,
} from "@repo/types";

export class UserService {
  constructor(private userRepository: UserRepository) {}

  async getUsers(
    query: UserListQuery = {}
  ): Promise<{ users: User[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      search,
      role,
      departmentId,
      isActive,
    } = query;

    const { users, total } = await this.userRepository.findAll(
      page,
      limit,
      search,
      role as UserRole,
      departmentId,
      isActive
    );

    return {
      users: users.map(this.mapToUser),
      total,
    };
  }

  async getUserById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new NotFoundError("User not found");
    }
    return this.mapToUser(user);
  }

  async createUser(userData: CreateUserDTO): Promise<User> {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const user = await this.userRepository.create({
      ...userData,
      password: hashedPassword,
    });
    return this.mapToUser(user);
  }

  async updateUser(id: string, updates: UpdateUserDTO): Promise<User> {
    const user = await this.userRepository.update(id, updates);
    if (!user) {
      throw new NotFoundError("User not found");
    }
    return this.mapToUser(user);
  }

  async deleteUser(id: string): Promise<void> {
    const deleted = await this.userRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("User not found");
    }
  }

  private mapToUser(entity: UserEntity): User {
    return {
      id: entity.id,
      name: entity.name,
      email: entity.email,
      role: entity.role as UserRole,
      departmentId: entity.department_id ?? undefined,
      phone: entity.phone ?? undefined,
      specialization: entity.specialization ?? undefined,
      isActive: entity.is_active ?? true,
      lastLoginAt: entity.last_login_at?.toISOString(),
      createdAt: entity.created_at.toISOString(),
      updatedAt: entity.updated_at.toISOString(),
    };
  }
}
