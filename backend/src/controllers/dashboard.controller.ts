import { Request, Response, NextFunction } from "express";
import { DashboardService } from "../services/dashboard.service.js";
import { successResponse } from "../utils/response.js";

export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  getStats = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await this.dashboardService.getStats();
      res.json(successResponse(stats));
    } catch (error) {
      next(error);
    }
  };

  getRevenueChart = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const days = parseInt(req.query.days as string) || 30;
      const data = await this.dashboardService.getRevenueChart(days);
      res.json(successResponse(data));
    } catch (error) {
      next(error);
    }
  };

  getAppointmentStatusChart = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const data = await this.dashboardService.getAppointmentStatusChart();
      res.json(successResponse(data));
    } catch (error) {
      next(error);
    }
  };

  getTodayAppointments = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const appointments = await this.dashboardService.getTodayAppointments();
      res.json(successResponse(appointments));
    } catch (error) {
      next(error);
    }
  };

  getRecentActivity = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const activity = await this.dashboardService.getRecentActivity(limit);
      res.json(successResponse(activity));
    } catch (error) {
      next(error);
    }
  };
}
