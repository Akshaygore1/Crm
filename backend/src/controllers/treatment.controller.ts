import { Request, Response, NextFunction } from "express";
import { TreatmentService } from "../services/treatment.service.js";
import { successResponse, paginatedResponse } from "../utils/response.js";

export class TreatmentController {
  constructor(private treatmentService: TreatmentService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const treatment = await this.treatmentService.createTreatment(req.body);
      res
        .status(201)
        .json(successResponse(treatment, "Treatment created successfully"));
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const treatment = await this.treatmentService.getTreatmentById(
        req.params.id
      );
      res.json(successResponse(treatment));
    } catch (error) {
      next(error);
    }
  };

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { treatments, total } = await this.treatmentService.getTreatments({
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        patientId: req.query.patientId as string,
        doctorId: req.query.doctorId as string,
        departmentId: req.query.departmentId as string,
        status: req.query.status as any,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
      });

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      res.json(paginatedResponse(treatments, page, limit, total));
    } catch (error) {
      next(error);
    }
  };

  getByPatient = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const treatments = await this.treatmentService.getPatientTreatments(
        req.params.patientId
      );
      res.json(successResponse(treatments));
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const treatment = await this.treatmentService.updateTreatment(
        req.params.id,
        req.body
      );
      res.json(successResponse(treatment, "Treatment updated successfully"));
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.treatmentService.deleteTreatment(req.params.id);
      res.json(successResponse(null, "Treatment deleted successfully"));
    } catch (error) {
      next(error);
    }
  };

  getStats = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await this.treatmentService.getStats();
      res.json(successResponse(stats));
    } catch (error) {
      next(error);
    }
  };
}
