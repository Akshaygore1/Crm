import { Request, Response, NextFunction } from "express";
import { DepartmentService } from "../services/department.service.js";
import { successResponse, paginatedResponse } from "../utils/response.js";

export class DepartmentController {
  constructor(private departmentService: DepartmentService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const department = await this.departmentService.createDepartment(
        req.body
      );
      res
        .status(201)
        .json(successResponse(department, "Department created successfully"));
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const department = await this.departmentService.getDepartmentById(
        req.params.id
      );
      res.json(successResponse(department));
    } catch (error) {
      next(error);
    }
  };

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const isActive =
        req.query.isActive === "true"
          ? true
          : req.query.isActive === "false"
            ? false
            : undefined;

      const { departments, total } =
        await this.departmentService.getDepartments(page, limit, isActive);
      res.json(paginatedResponse(departments, page, limit, total));
    } catch (error) {
      next(error);
    }
  };

  getAllActive = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const departments =
        await this.departmentService.getAllActiveDepartments();
      res.json(successResponse(departments));
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const department = await this.departmentService.updateDepartment(
        req.params.id,
        req.body
      );
      res.json(successResponse(department, "Department updated successfully"));
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.departmentService.deleteDepartment(req.params.id);
      res.json(successResponse(null, "Department deleted successfully"));
    } catch (error) {
      next(error);
    }
  };
}
