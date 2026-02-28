import {
  DepartmentRepository,
  DepartmentEntity,
} from "../repositories/department.repository.js";
import { NotFoundError } from "../utils/errors.js";
import type {
  Department,
  CreateDepartmentDTO,
  UpdateDepartmentDTO,
} from "@repo/types";

export class DepartmentService {
  constructor(private departmentRepository: DepartmentRepository) {}

  async createDepartment(data: CreateDepartmentDTO): Promise<Department> {
    const department = await this.departmentRepository.create(data);
    return this.mapToDepartment(department);
  }

  async getDepartmentById(id: string): Promise<Department> {
    const department = await this.departmentRepository.findById(id);
    if (!department) {
      throw new NotFoundError("Department not found");
    }
    return this.mapToDepartment(department);
  }

  async getDepartments(
    page: number = 1,
    limit: number = 10,
    isActive?: boolean
  ) {
    const { departments, total } = await this.departmentRepository.findAll(
      page,
      limit,
      isActive
    );
    return {
      departments: departments.map(this.mapToDepartment),
      total,
    };
  }

  async getAllActiveDepartments(): Promise<Department[]> {
    const departments = await this.departmentRepository.findAllActive();
    return departments.map(this.mapToDepartment);
  }

  async updateDepartment(
    id: string,
    updates: UpdateDepartmentDTO
  ): Promise<Department> {
    const department = await this.departmentRepository.update(id, updates);
    if (!department) {
      throw new NotFoundError("Department not found");
    }
    return this.mapToDepartment(department);
  }

  async deleteDepartment(id: string): Promise<void> {
    const deleted = await this.departmentRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Department not found");
    }
  }

  private mapToDepartment(entity: DepartmentEntity): Department {
    return {
      id: entity.id,
      name: entity.name,
      description: entity.description ?? undefined,
      headDoctorId: entity.head_doctor_id ?? undefined,
      headDoctorName: entity.head_doctor_name ?? undefined,
      color: entity.color,
      isActive: entity.is_active,
      createdAt: entity.created_at.toISOString(),
      updatedAt: entity.updated_at.toISOString(),
    };
  }
}
