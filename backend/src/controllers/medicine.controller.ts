import { Request, Response, NextFunction } from "express";
import { MedicineService } from "../services/medicine.service.js";
import { successResponse, paginatedResponse } from "../utils/response.js";

export class MedicineController {
  constructor(private medicineService: MedicineService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const medicine = await this.medicineService.createMedicine(req.body);
      res
        .status(201)
        .json(successResponse(medicine, "Medicine created successfully"));
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const medicine = await this.medicineService.getMedicineById(req.params.id);
      res.json(successResponse(medicine));
    } catch (error) {
      next(error);
    }
  };

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { medicines, total } = await this.medicineService.getMedicines(
        {
          page: parseInt(req.query.page as string) || 1,
          limit: parseInt(req.query.limit as string) || 100,
          search: req.query.search as string,
          category: req.query.category as string,
          form: req.query.form as any,
          isActive: req.query.isActive === "false" ? false : true,
        }
      );

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 100;
      res.json(paginatedResponse(medicines, page, limit, total));
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const medicine = await this.medicineService.updateMedicine(
        req.params.id,
        req.body
      );
      res.json(successResponse(medicine, "Medicine updated successfully"));
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.medicineService.deleteMedicine(req.params.id);
      res.json(successResponse(null, "Medicine deleted successfully"));
    } catch (error) {
      next(error);
    }
  };

  getCategories = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const categories = await this.medicineService.getCategories();
      res.json(successResponse(categories));
    } catch (error) {
      next(error);
    }
  };
}
