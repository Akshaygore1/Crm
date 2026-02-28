import { Request, Response, NextFunction } from "express";
import { InvoiceService } from "../services/invoice.service.js";
import { successResponse, paginatedResponse } from "../utils/response.js";

export class InvoiceController {
  constructor(private invoiceService: InvoiceService) {}

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user?.userId;
      const invoice = await this.invoiceService.createInvoice(req.body, userId);
      res
        .status(201)
        .json(successResponse(invoice, "Invoice created successfully"));
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const invoice = await this.invoiceService.getInvoiceById(req.params.id);
      res.json(successResponse(invoice));
    } catch (error) {
      next(error);
    }
  };

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { invoices, total } = await this.invoiceService.getInvoices({
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        patientId: req.query.patientId as string,
        status: req.query.status as any,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        overdue: req.query.overdue === "true",
      });

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      res.json(paginatedResponse(invoices, page, limit, total));
    } catch (error) {
      next(error);
    }
  };

  getByPatient = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const invoices = await this.invoiceService.getPatientInvoices(
        req.params.patientId
      );
      res.json(successResponse(invoices));
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const invoice = await this.invoiceService.updateInvoice(
        req.params.id,
        req.body
      );
      res.json(successResponse(invoice, "Invoice updated successfully"));
    } catch (error) {
      next(error);
    }
  };

  recordPayment = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const invoice = await this.invoiceService.recordPayment(
        req.params.id,
        req.body
      );
      res.json(successResponse(invoice, "Payment recorded successfully"));
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.invoiceService.deleteInvoice(req.params.id);
      res.json(successResponse(null, "Invoice deleted successfully"));
    } catch (error) {
      next(error);
    }
  };

  getStats = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await this.invoiceService.getStats();
      res.json(successResponse(stats));
    } catch (error) {
      next(error);
    }
  };
}
