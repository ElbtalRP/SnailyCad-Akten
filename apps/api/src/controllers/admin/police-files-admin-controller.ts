import { BodyParams, PathParams, QueryParams, UseBeforeEach } from "@tsed/common";
import { Controller } from "@tsed/di";
import { BadRequest, NotFound } from "@tsed/exceptions";
import { ContentType, Description, Get, Post, Put, Delete } from "@tsed/schema";
import { prisma } from "lib/data/prisma";
import { IsAuth } from "middlewares/auth/is-auth";
import { UsePermissions, Permissions } from "middlewares/use-permissions";
import type { 
  CreatePoliceFileStatusDto,
  UpdatePoliceFileStatusDto,
  CreateOffenseValueDto,
  UpdateOffenseValueDto,
  CreateCallTypeDto,
  UpdateCallTypeDto,
  UpdatePoliceFileAdminSettingsDto
} from "../../types/police-files";

@Controller("/admin/police-files")
@UseBeforeEach(IsAuth)
@ContentType("application/json")
export class PoliceFilesAdminController {

  // ==== ADMIN SETTINGS ====

  @Get("/settings")
  @Description("Get police file admin settings")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async getAdminSettings(): Promise<any> {
    let settings = await prisma.policeFileAdminSettings.findFirst();
    
    if (!settings) {
      // Create default settings if none exist
      settings = await prisma.policeFileAdminSettings.create({
        data: {}
      });
    }

    return settings;
  }

  @Put("/settings")
  @Description("Update police file admin settings")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async updateAdminSettings(
    @BodyParams() body: UpdatePoliceFileAdminSettingsDto,
  ): Promise<any> {
    let settings = await prisma.policeFileAdminSettings.findFirst();
    
    if (!settings) {
      // Create settings if none exist
      return prisma.policeFileAdminSettings.create({
        data: body
      });
    }

    return prisma.policeFileAdminSettings.update({
      where: { id: settings.id },
      data: body
    });
  }

  // ==== POLICE FILE STATUSES ====

  @Get("/statuses")
  @Description("Get all police file statuses")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async getAllStatuses(): Promise<any[]> {
    return prisma.policeFileStatus.findMany({
      orderBy: [{ position: "asc" }, { value: "asc" }]
    });
  }

  @Post("/statuses")
  @Description("Create a new police file status")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async createStatus(
    @BodyParams() body: CreatePoliceFileStatusDto,
  ): Promise<any> {
    // Check if value already exists
    const existing = await prisma.policeFileStatus.findFirst({
      where: { value: body.value }
    });

    if (existing) {
      throw new BadRequest("statusValueAlreadyExists");
    }

    return prisma.policeFileStatus.create({
      data: body
    });
  }

  @Put("/statuses/:id")
  @Description("Update a police file status")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async updateStatus(
    @PathParams("id") id: string,
    @BodyParams() body: UpdatePoliceFileStatusDto,
  ): Promise<any> {
    const existing = await prisma.policeFileStatus.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFound("statusNotFound");
    }

    // Check if new value already exists (if changing)
    if (body.value && body.value !== existing.value) {
      const existingWithValue = await prisma.policeFileStatus.findFirst({
        where: { value: body.value, id: { not: id } }
      });
      if (existingWithValue) {
        throw new BadRequest("statusValueAlreadyExists");
      }
    }

    return prisma.policeFileStatus.update({
      where: { id },
      data: body
    });
  }

  @Delete("/statuses/:id")
  @Description("Delete a police file status")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async deleteStatus(
    @PathParams("id") id: string,
  ): Promise<{ success: boolean }> {
    const existing = await prisma.policeFileStatus.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFound("statusNotFound");
    }

    // Check if status is in use
    const filesUsingStatus = await prisma.policeFile.count({
      where: { statusId: id }
    });

    if (filesUsingStatus > 0) {
      throw new BadRequest("statusInUseCannotDelete");
    }

    await prisma.policeFileStatus.delete({
      where: { id }
    });

    return { success: true };
  }

  // ==== OFFENSE VALUES ====

  @Get("/offense-values")
  @Description("Get all offense values")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async getAllOffenseValues(): Promise<any[]> {
    return prisma.offenseValue.findMany({
      orderBy: [{ position: "asc" }, { value: "asc" }]
    });
  }

  @Post("/offense-values")
  @Description("Create a new offense value")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async createOffenseValue(
    @BodyParams() body: CreateOffenseValueDto,
  ): Promise<any> {
    // Check if value already exists
    const existing = await prisma.offenseValue.findFirst({
      where: { value: body.value }
    });

    if (existing) {
      throw new BadRequest("offenseValueAlreadyExists");
    }

    return prisma.offenseValue.create({
      data: body
    });
  }

  @Put("/offense-values/:id")
  @Description("Update an offense value")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async updateOffenseValue(
    @PathParams("id") id: string,
    @BodyParams() body: UpdateOffenseValueDto,
  ): Promise<any> {
    const existing = await prisma.offenseValue.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFound("offenseValueNotFound");
    }

    // Check if new value already exists (if changing)
    if (body.value && body.value !== existing.value) {
      const existingWithValue = await prisma.offenseValue.findFirst({
        where: { value: body.value, id: { not: id } }
      });
      if (existingWithValue) {
        throw new BadRequest("offenseValueAlreadyExists");
      }
    }

    return prisma.offenseValue.update({
      where: { id },
      data: body
    });
  }

  @Delete("/offense-values/:id")
  @Description("Delete an offense value")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async deleteOffenseValue(
    @PathParams("id") id: string,
  ): Promise<{ success: boolean }> {
    const existing = await prisma.offenseValue.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFound("offenseValueNotFound");
    }

    // Check if offense is in use
    const reportsUsingOffense = await prisma.criminalReport.count({
      where: {
        offenses: {
          some: { id }
        }
      }
    });

    if (reportsUsingOffense > 0) {
      throw new BadRequest("offenseInUseCannotDelete");
    }

    await prisma.offenseValue.delete({
      where: { id }
    });

    return { success: true };
  }

  // ==== CALL TYPES ====

  @Get("/call-types")
  @Description("Get all call types")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async getAllCallTypes(): Promise<any[]> {
    return prisma.callType.findMany({
      orderBy: [{ position: "asc" }, { value: "asc" }]
    });
  }

  @Post("/call-types")
  @Description("Create a new call type")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async createCallType(
    @BodyParams() body: CreateCallTypeDto,
  ): Promise<any> {
    // Check if value already exists
    const existing = await prisma.callType.findFirst({
      where: { value: body.value }
    });

    if (existing) {
      throw new BadRequest("callTypeValueAlreadyExists");
    }

    return prisma.callType.create({
      data: body
    });
  }

  @Put("/call-types/:id")
  @Description("Update a call type")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async updateCallType(
    @PathParams("id") id: string,
    @BodyParams() body: UpdateCallTypeDto,
  ): Promise<any> {
    const existing = await prisma.callType.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFound("callTypeNotFound");
    }

    // Check if new value already exists (if changing)
    if (body.value && body.value !== existing.value) {
      const existingWithValue = await prisma.callType.findFirst({
        where: { value: body.value, id: { not: id } }
      });
      if (existingWithValue) {
        throw new BadRequest("callTypeValueAlreadyExists");
      }
    }

    return prisma.callType.update({
      where: { id },
      data: body
    });
  }

  @Delete("/call-types/:id")
  @Description("Delete a call type")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFileAdminSettings],
  })
  async deleteCallType(
    @PathParams("id") id: string,
  ): Promise<{ success: boolean }> {
    const existing = await prisma.callType.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFound("callTypeNotFound");
    }

    // Check if call type is in use
    const reportsUsingCallType = await prisma.callReport.count({
      where: { callTypeId: id }
    });

    if (reportsUsingCallType > 0) {
      throw new BadRequest("callTypeInUseCannotDelete");
    }

    await prisma.callType.delete({
      where: { id }
    });

    return { success: true };
  }
} 