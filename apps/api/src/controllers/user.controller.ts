import { Request, Response, NextFunction } from "express";
import { UserService } from "../services/user.service.js";
import { ApiResponse } from "../utils/response.js";
import type { UserListQuery } from "@repo/types";

export class UserController {
  constructor(private userService: UserService) {}

  getUsers = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query: UserListQuery = {
        page: parseInt(req.query.page as string) || 1,
        limit: parseInt(req.query.limit as string) || 10,
        search: req.query.search as string,
        role: req.query.role as any,
        departmentId: req.query.departmentId as string,
        isActive:
          req.query.isActive !== undefined
            ? req.query.isActive === "true"
            : undefined,
      };

      const { users, total } = await this.userService.getUsers(query);
      return ApiResponse.paginated(
        res,
        users,
        query.page!,
        query.limit!,
        total
      );
    } catch (error) {
      next(error);
    }
  };

  getUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const user = await this.userService.getUserById(id);
      return ApiResponse.success(res, user);
    } catch (error) {
      next(error);
    }
  };

  createUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.userService.createUser(req.body);
      return ApiResponse.success(res, user, "User created successfully", 201);
    } catch (error) {
      next(error);
    }
  };

  updateUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const user = await this.userService.updateUser(id, req.body);
      return ApiResponse.success(res, user, "User updated successfully");
    } catch (error) {
      next(error);
    }
  };

  deleteUser = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      await this.userService.deleteUser(id);
      return res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
