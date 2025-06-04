import { BodyParams, PathParams, QueryParams, UseBeforeEach } from "@tsed/common";
import { Controller } from "@tsed/di";
import { NotFound } from "@tsed/exceptions";
import { ContentType, Description, Get, Post, Put, Delete } from "@tsed/schema";
import { prisma } from "lib/data/prisma";
import { IsAuth } from "middlewares/auth/is-auth";
import { UsePermissions, Permissions } from "middlewares/use-permissions";
import { PoliceFilesService } from "../../services/police-files-service";
import type * as APITypes from "@snailycad/types/api";
import { 
  CreatePoliceFileDto, 
  UpdatePoliceFileDto, 
  SearchPoliceFilesDto 
} from "../../types/police-files";

@Controller("/leo/police-files")
@UseBeforeEach(IsAuth)
@ContentType("application/json")
export class PoliceFilesController {
  constructor(private policeFilesService: PoliceFilesService) {}

  @Get("/")
  @Description("Get police files with search and pagination")
  @UsePermissions({
    permissions: [Permissions.ViewPoliceFiles],
  })
  async getPoliceFiles(
    @QueryParams() params: SearchPoliceFilesDto,
  ): Promise<{ files: any[], totalCount: number }> {
    return this.policeFilesService.searchPoliceFiles(params);
  }

  @Get("/:id")
  @Description("Get a police file by ID")
  @UsePermissions({
    permissions: [Permissions.ViewPoliceFiles],
  })
  async getPoliceFileById(
    @PathParams("id") id: string,
  ): Promise<any> {
    return this.policeFilesService.getPoliceFileById(id);
  }

  @Post("/")
  @Description("Create a new police file")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFiles],
  })
  async createPoliceFile(
    @BodyParams() body: CreatePoliceFileDto,
  ): Promise<any> {
    return this.policeFilesService.createPoliceFile(body);
  }

  @Put("/:id")
  @Description("Update a police file")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFiles],
  })
  async updatePoliceFile(
    @PathParams("id") id: string,
    @BodyParams() body: UpdatePoliceFileDto,
  ): Promise<any> {
    return this.policeFilesService.updatePoliceFile(id, body);
  }

  @Delete("/:id")
  @Description("Delete a police file")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFiles],
  })
  async deletePoliceFile(
    @PathParams("id") id: string,
  ): Promise<{ success: boolean }> {
    await this.policeFilesService.deletePoliceFile(id);
    return { success: true };
  }

  @Get("/statuses")
  @Description("Get all police file statuses")
  @UsePermissions({
    permissions: [Permissions.ViewPoliceFiles],
  })
  async getPoliceFileStatuses(): Promise<any[]> {
    return this.policeFilesService.getPoliceFileStatuses();
  }

  @Get("/offense-values")
  @Description("Get all offense values")
  @UsePermissions({
    permissions: [Permissions.ViewPoliceFiles],
  })
  async getOffenseValues(): Promise<any[]> {
    return this.policeFilesService.getOffenseValues();
  }

  @Get("/call-types")
  @Description("Get all call types")
  @UsePermissions({
    permissions: [Permissions.ViewPoliceFiles],
  })
  async getCallTypes(): Promise<any[]> {
    return this.policeFilesService.getCallTypes();
  }
} 