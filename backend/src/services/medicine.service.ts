import { MedicineRepository, MedicineEntity } from "../repositories/medicine.repository.js";
import { NotFoundError } from "../utils/errors.js";
import type {
  Medicine,
  CreateMedicineDTO,
  UpdateMedicineDTO,
  MedicineListQuery,
} from "../types/medicine.js";

export class MedicineService {
  constructor(private medicineRepository: MedicineRepository) {}

  async createMedicine(data: CreateMedicineDTO): Promise<Medicine> {
    const medicine = await this.medicineRepository.create({
      ...data,
    });
    return this.mapToMedicine(medicine);
  }

  async getMedicineById(id: string): Promise<Medicine> {
    const medicine = await this.medicineRepository.findById(id);
    if (!medicine) {
      throw new NotFoundError("Medicine not found");
    }
    return this.mapToMedicine(medicine);
  }

  async getMedicines(query: MedicineListQuery) {
    const page = query.page || 1;
    const limit = query.limit || 100;

    const { medicines, total } = await this.medicineRepository.findAll(
      page,
      limit,
      {
        search: query.search,
        category: query.category,
        form: query.form,
        isActive: query.isActive ?? true,
      }
    );

    return {
      medicines: medicines.map((m) => this.mapToMedicine(m)),
      total,
    };
  }

  async updateMedicine(id: string, updates: UpdateMedicineDTO): Promise<Medicine> {
    const medicine = await this.medicineRepository.update(id, updates);
    if (!medicine) {
      throw new NotFoundError("Medicine not found");
    }
    return this.mapToMedicine(medicine);
  }

  async deleteMedicine(id: string): Promise<void> {
    const deleted = await this.medicineRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError("Medicine not found");
    }
  }

  async getCategories(): Promise<string[]> {
    return this.medicineRepository.getCategories();
  }

  private mapToMedicine(entity: MedicineEntity): Medicine {
    return {
      id: entity.id,
      name: entity.name,
      genericName: entity.generic_name ?? undefined,
      category: entity.category ?? undefined,
      form: entity.form as Medicine["form"],
      isActive: entity.is_active,
      createdAt: entity.created_at?.toISOString?.() ?? String(entity.created_at),
      updatedAt: entity.updated_at?.toISOString?.() ?? String(entity.updated_at),
    };
  }
}
