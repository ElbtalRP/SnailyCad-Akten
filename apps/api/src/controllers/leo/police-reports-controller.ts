import { BodyParams, PathParams, QueryParams, UseBeforeEach } from "@tsed/common";
import { Controller } from "@tsed/di";
import { BadRequest, NotFound } from "@tsed/exceptions";
import { ContentType, Description, Get, Post, Put, Delete } from "@tsed/schema";
import { prisma } from "lib/data/prisma";
import { IsAuth } from "middlewares/auth/is-auth";
import { UsePermissions, Permissions } from "middlewares/use-permissions";
import { generateString } from "utils/generate-string";
import type { 
  CreateInterviewDto,
  UpdateInterviewDto,
  CreateCriminalReportDto,
  UpdateCriminalReportDto,
  CreateCallReportDto,
  UpdateCallReportDto,
  CreatePoliceFileNoteDto,
  UpdatePoliceFileNoteDto,
  SearchReportsDto
} from "../../types/police-files";

@Controller("/leo/police-reports")
@UseBeforeEach(IsAuth)
@ContentType("application/json")
export class PoliceReportsController {
  
  private generateReportId(type: 'B' | 'A' | 'E' | 'N'): string {
    const randomString = generateString(8, { type: "numbers-only" });
    return `${type}${randomString}`;
  }

  @Get("/")
  @Description("Search reports across all types")
  @UsePermissions({
    permissions: [Permissions.ViewPoliceFiles],
  })
  async searchReports(
    @QueryParams() params: SearchReportsDto,
  ): Promise<{ reports: any[], totalCount: number }> {
    const skip = params.skip || 0;
    const take = params.take || 35;

    const where: any = {};

    if (params.reportId) {
      where.reportId = {
        contains: params.reportId,
        mode: "insensitive"
      };
    }

    if (params.createdById) {
      where.createdById = params.createdById;
    }

    const commonInclude = {
      policeFile: {
        select: { fileNumber: true }
      },
      createdBy: {
        include: {
          citizen: { select: { name: true, surname: true } }
        }
      }
    };

    let reports: any[] = [];
    let totalCount = 0;

    switch (params.reportType) {
      case "INTERVIEW":
        const [interviews, interviewCount] = await prisma.$transaction([
          prisma.interview.findMany({
            where,
            include: {
              ...commonInclude,
              interviewingOfficer: {
                include: {
                  citizen: { select: { name: true, surname: true } }
                }
              }
            },
            orderBy: { createdAt: "desc" },
            skip,
            take
          }),
          prisma.interview.count({ where })
        ]);
        reports = interviews;
        totalCount = interviewCount;
        break;

      case "CRIMINAL_REPORT":
        const [criminalReports, criminalCount] = await prisma.$transaction([
          prisma.criminalReport.findMany({
            where,
            include: {
              ...commonInclude,
              reportingOfficer: {
                include: {
                  citizen: { select: { name: true, surname: true } }
                }
              },
              partnerOfficer: {
                include: {
                  citizen: { select: { name: true, surname: true } }
                }
              },
              offenses: true
            },
            orderBy: { createdAt: "desc" },
            skip,
            take
          }),
          prisma.criminalReport.count({ where })
        ]);
        reports = criminalReports;
        totalCount = criminalCount;
        break;

      case "CALL_REPORT":
        const [callReports, callCount] = await prisma.$transaction([
          prisma.callReport.findMany({
            where,
            include: {
              ...commonInclude,
              callType: true,
              partnerOfficer: {
                include: {
                  citizen: { select: { name: true, surname: true } }
                }
              }
            },
            orderBy: { createdAt: "desc" },
            skip,
            take
          }),
          prisma.callReport.count({ where })
        ]);
        reports = callReports;
        totalCount = callCount;
        break;

      case "NOTE":
        const [notes, noteCount] = await prisma.$transaction([
          prisma.policeFileNote.findMany({
            where,
            include: commonInclude,
            orderBy: { createdAt: "desc" },
            skip,
            take
          }),
          prisma.policeFileNote.count({ where })
        ]);
        reports = notes;
        totalCount = noteCount;
        break;

      default:
        throw new BadRequest("invalidReportType");
    }

    return { reports, totalCount };
  }

  // ==== INTERVIEW ENDPOINTS ====

  @Post("/interviews")
  @Description("Create a new interview")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFiles],
  })
  async createInterview(
    @BodyParams() body: CreateInterviewDto,
  ): Promise<any> {
    const reportId = this.generateReportId('B');
    
    // Validate police file exists
    const policeFile = await prisma.policeFile.findUnique({
      where: { id: body.policeFileId }
    });
    if (!policeFile) {
      throw new NotFound("policeFileNotFound");
    }

    // Validate interviewing officer exists
    const officer = await prisma.officer.findUnique({
      where: { id: body.interviewingOfficerId }
    });
    if (!officer) {
      throw new NotFound("officerNotFound");
    }

    return prisma.interview.create({
      data: {
        ...body,
        reportId,
        createdById: body.interviewingOfficerId // Officer who creates is the same as interviewing officer
      },
      include: {
        policeFile: { select: { fileNumber: true } },
        interviewingOfficer: {
          include: {
            citizen: { select: { name: true, surname: true } }
          }
        },
        createdBy: {
          include: {
            citizen: { select: { name: true, surname: true } }
          }
        }
      }
    });
  }

  @Get("/interviews/:id")
  @Description("Get interview by ID")
  @UsePermissions({
    permissions: [Permissions.ViewPoliceFiles],
  })
  async getInterviewById(
    @PathParams("id") id: string,
  ): Promise<any> {
    const interview = await prisma.interview.findUnique({
      where: { id },
      include: {
        policeFile: { select: { fileNumber: true } },
        interviewingOfficer: {
          include: {
            citizen: { select: { name: true, surname: true } }
          }
        },
        createdBy: {
          include: {
            citizen: { select: { name: true, surname: true } }
          }
        }
      }
    });

    if (!interview) {
      throw new NotFound("interviewNotFound");
    }

    return interview;
  }

  @Put("/interviews/:id")
  @Description("Update interview")
  @UsePermissions({
    permissions: [Permissions.EditPoliceFileReports],
  })
  async updateInterview(
    @PathParams("id") id: string,
    @BodyParams() body: UpdateInterviewDto,
  ): Promise<any> {
    const existing = await prisma.interview.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFound("interviewNotFound");
    }

    return prisma.interview.update({
      where: { id },
      data: body,
      include: {
        policeFile: { select: { fileNumber: true } },
        interviewingOfficer: {
          include: {
            citizen: { select: { name: true, surname: true } }
          }
        },
        createdBy: {
          include: {
            citizen: { select: { name: true, surname: true } }
          }
        }
      }
    });
  }

  @Delete("/interviews/:id")
  @Description("Delete interview")
  @UsePermissions({
    permissions: [Permissions.EditPoliceFileReports],
  })
  async deleteInterview(
    @PathParams("id") id: string,
  ): Promise<{ success: boolean }> {
    const existing = await prisma.interview.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFound("interviewNotFound");
    }

    await prisma.interview.delete({
      where: { id }
    });

    return { success: true };
  }

  // ==== CRIMINAL REPORT ENDPOINTS ====

  @Post("/criminal-reports")
  @Description("Create a new criminal report")
  @UsePermissions({
    permissions: [Permissions.ManagePoliceFiles],
  })
  async createCriminalReport(
    @BodyParams() body: CreateCriminalReportDto,
  ): Promise<any> {
    const reportId = this.generateReportId('A');
    
    // Validate police file exists
    const policeFile = await prisma.policeFile.findUnique({
      where: { id: body.policeFileId }
    });
    if (!policeFile) {
      throw new NotFound("policeFileNotFound");
    }

    // Validate reporting officer exists
    const officer = await prisma.officer.findUnique({
      where: { id: body.reportingOfficerId }
    });
    if (!officer) {
      throw new NotFound("officerNotFound");
    }

    // Validate offenses exist
    const offenses = await prisma.offenseValue.findMany({
      where: { id: { in: body.offenseIds } }
    });
    if (offenses.length !== body.offenseIds.length) {
      throw new NotFound("oneOrMoreOffensesNotFound");
    }

    return prisma.criminalReport.create({
      data: {
        ...body,
        reportId,
        createdById: body.reportingOfficerId,
        offenses: {
          connect: body.offenseIds.map(id => ({ id }))
        }
      },
      include: {
        policeFile: { select: { fileNumber: true } },
        reportingOfficer: {
          include: {
            citizen: { select: { name: true, surname: true } }
          }
        },
        partnerOfficer: {
          include: {
            citizen: { select: { name: true, surname: true } }
          }
        },
        offenses: true,
        createdBy: {
          include: {
            citizen: { select: { name: true, surname: true } }
          }
        }
      }
    });
  }

  // Continue with similar patterns for call reports and notes...

  @Get("/criminal-reports/:id")
  @Description("Get criminal report by ID")
  @UsePermissions({
    permissions: [Permissions.ViewPoliceFiles],
  })
  async getCriminalReportById(
    @PathParams("id") id: string,
  ): Promise<any> {
    const report = await prisma.criminalReport.findUnique({
      where: { id },
      include: {
        policeFile: { select: { fileNumber: true } },
        reportingOfficer: {
          include: {
            citizen: { select: { name: true, surname: true } }
          }
        },
        partnerOfficer: {
          include: {
            citizen: { select: { name: true, surname: true } }
          }
        },
        offenses: true,
        createdBy: {
          include: {
            citizen: { select: { name: true, surname: true } }
          }
        }
      }
    });

    if (!report) {
      throw new NotFound("criminalReportNotFound");
    }

    return report;
  }

  // Additional endpoints for call reports and notes would follow similar patterns...
} 