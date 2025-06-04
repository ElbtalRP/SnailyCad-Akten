import { Service } from "@tsed/di";
import { BadRequest, NotFound } from "@tsed/exceptions";
import { prisma } from "lib/data/prisma";
import { generateString } from "utils/generate-string";
import type { 
  CreatePoliceFileDto, 
  UpdatePoliceFileDto, 
  SearchPoliceFilesDto,
  ReportType,
  SearchReportsDto
} from "../types/police-files";

const POLICE_FILE_INCLUDE = {
  status: true,
  caseOfficer: {
    include: {
      citizen: { select: { name: true, surname: true } },
      rank: { include: { value: true } },
      department: { include: { value: true } }
    }
  },
  representative: {
    include: {
      citizen: { select: { name: true, surname: true } },
      rank: { include: { value: true } },
      department: { include: { value: true } }
    }
  },
  interviews: {
    orderBy: { createdAt: "desc" as const },
    include: {
      interviewingOfficer: {
        include: {
          citizen: { select: { name: true, surname: true } }
        }
      }
    }
  },
  criminalReports: {
    orderBy: { createdAt: "desc" as const },
    include: {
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
    }
  },
  callReports: {
    orderBy: { createdAt: "desc" as const },
    include: {
      callType: true,
      partnerOfficer: {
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
  },
  notes: {
    orderBy: { createdAt: "desc" as const },
    include: {
      createdBy: {
        include: {
          citizen: { select: { name: true, surname: true } }
        }
      }
    }
  }
};

@Service()
export class PoliceFilesService {
  /**
   * Generate unique report ID with prefix based on report type
   */
  private generateReportId(type: 'B' | 'A' | 'E' | 'N'): string {
    const randomString = generateString(8, { type: "numbers-only" });
    return `${type}${randomString}`;
  }

  /**
   * Generate unique file number with format: SN-YY-MM-NNNN
   * Example: SN-24-12-0001 (for December 2024, first file of the month)
   */
  async generateFileNumber(): Promise<string> {
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2); // Last 2 digits of year
    const month = (now.getMonth() + 1).toString().padStart(2, '0'); // Month as 2-digit number
    
    const prefix = `SN-${year}-${month}-`;
    
    // Find the highest existing number for this month
    const existingFiles = await prisma.policeFile.findMany({
      where: {
        fileNumber: {
          startsWith: prefix
        }
      },
      select: { fileNumber: true },
      orderBy: { fileNumber: 'desc' },
      take: 1
    });
    
    let nextNumber = 1;
    
    if (existingFiles.length > 0) {
      // Extract the number part from the existing file number
      const lastFileNumber = existingFiles[0].fileNumber;
      const numberPart = lastFileNumber.split('-')[3]; // Get the NNNN part
      nextNumber = parseInt(numberPart, 10) + 1;
    }
    
    // Format the number as 4-digit with leading zeros
    const formattedNumber = nextNumber.toString().padStart(4, '0');
    
    return `${prefix}${formattedNumber}`;
  }

  /**
   * Create a new police file
   */
  async createPoliceFile(data: CreatePoliceFileDto): Promise<any> {
    // Generate file number if not provided
    if (!data.fileNumber) {
      data.fileNumber = await this.generateFileNumber();
    } else {
      // Check if provided file number already exists
      const existing = await prisma.policeFile.findUnique({
        where: { fileNumber: data.fileNumber }
      });
      if (existing) {
        throw new BadRequest("fileNumberAlreadyExists");
      }
    }

    // Validate referenced entities exist
    if (data.statusId) {
      const status = await prisma.policeFileStatus.findUnique({
        where: { id: data.statusId }
      });
      if (!status) {
        throw new NotFound("policeFileStatusNotFound");
      }
    }

    if (data.caseOfficerId) {
      const officer = await prisma.officer.findUnique({
        where: { id: data.caseOfficerId }
      });
      if (!officer) {
        throw new NotFound("officerNotFound");
      }
    }

    if (data.representativeId) {
      const officer = await prisma.officer.findUnique({
        where: { id: data.representativeId }
      });
      if (!officer) {
        throw new NotFound("representativeNotFound");
      }
    }

    // Validate citizens exist
    if (data.suspectIds?.length) {
      const citizens = await prisma.citizen.findMany({
        where: { id: { in: data.suspectIds } }
      });
      if (citizens.length !== data.suspectIds.length) {
        throw new NotFound("oneOrMoreSuspectsNotFound");
      }
    }

    if (data.victimIds?.length) {
      const citizens = await prisma.citizen.findMany({
        where: { id: { in: data.victimIds } }
      });
      if (citizens.length !== data.victimIds.length) {
        throw new NotFound("oneOrMoreVictimsNotFound");
      }
    }

    return prisma.policeFile.create({
      data: {
        ...data,
        suspectIds: data.suspectIds || [],
        victimIds: data.victimIds || []
      },
      include: POLICE_FILE_INCLUDE
    });
  }

  /**
   * Get police file by ID
   */
  async getPoliceFileById(id: string): Promise<any> {
    const policeFile = await prisma.policeFile.findUnique({
      where: { id },
      include: POLICE_FILE_INCLUDE
    });

    if (!policeFile) {
      throw new NotFound("policeFileNotFound");
    }

    return policeFile;
  }

  /**
   * Update police file
   */
  async updatePoliceFile(id: string, data: UpdatePoliceFileDto): Promise<any> {
    const existing = await prisma.policeFile.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFound("policeFileNotFound");
    }

    // Check if file number already exists (if changing)
    if (data.fileNumber && data.fileNumber !== existing.fileNumber) {
      const existingWithNumber = await prisma.policeFile.findUnique({
        where: { fileNumber: data.fileNumber }
      });
      if (existingWithNumber) {
        throw new BadRequest("fileNumberAlreadyExists");
      }
    }

    // Validate referenced entities exist (similar to create)
    if (data.statusId) {
      const status = await prisma.policeFileStatus.findUnique({
        where: { id: data.statusId }
      });
      if (!status) {
        throw new NotFound("policeFileStatusNotFound");
      }
    }

    return prisma.policeFile.update({
      where: { id },
      data,
      include: POLICE_FILE_INCLUDE
    });
  }

  /**
   * Delete police file
   */
  async deletePoliceFile(id: string): Promise<void> {
    const existing = await prisma.policeFile.findUnique({
      where: { id }
    });

    if (!existing) {
      throw new NotFound("policeFileNotFound");
    }

    await prisma.policeFile.delete({
      where: { id }
    });
  }

  /**
   * Search police files
   */
  async searchPoliceFiles(params: SearchPoliceFilesDto): Promise<{ files: any[], totalCount: number }> {
    const skip = params.skip || 0;
    const take = params.take || 35;

    const where: any = {};

    if (params.fileNumber) {
      where.fileNumber = {
        contains: params.fileNumber,
        mode: "insensitive"
      };
    }

    if (params.statusId) {
      where.statusId = params.statusId;
    }

    if (params.caseOfficerId) {
      where.caseOfficerId = params.caseOfficerId;
    }

    const [files, totalCount] = await prisma.$transaction([
      prisma.policeFile.findMany({
        where,
        include: POLICE_FILE_INCLUDE,
        orderBy: { createdAt: "desc" },
        skip,
        take
      }),
      prisma.policeFile.count({ where })
    ]);

    return { files, totalCount };
  }

  /**
   * Search reports across all types
   */
  async searchReports(params: SearchReportsDto): Promise<{ reports: any[], totalCount: number }> {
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

    let reports: any[] = [];
    let totalCount = 0;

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

    // Truncate long text fields for list view
    reports = reports.map(report => ({
      ...report,
      transcript: report.transcript && report.transcript.length > 50 
        ? report.transcript.substring(0, 50) + "..." 
        : report.transcript,
      additionalRemarks: report.additionalRemarks && report.additionalRemarks.length > 50 
        ? report.additionalRemarks.substring(0, 50) + "..." 
        : report.additionalRemarks,
      noteField1: report.noteField1 && report.noteField1.length > 50 
        ? report.noteField1.substring(0, 50) + "..." 
        : report.noteField1
    }));

    return { reports, totalCount };
  }

  /**
   * Get all police file statuses
   */
  async getPoliceFileStatuses(): Promise<any[]> {
    return prisma.policeFileStatus.findMany({
      orderBy: [{ position: "asc" }, { value: "asc" }]
    });
  }

  /**
   * Get all offense values
   */
  async getOffenseValues(): Promise<any[]> {
    return prisma.offenseValue.findMany({
      where: { isDisabled: false },
      orderBy: [{ position: "asc" }, { value: "asc" }]
    });
  }

  /**
   * Get all call types
   */
  async getCallTypes(): Promise<any[]> {
    return prisma.callType.findMany({
      where: { isDisabled: false },
      orderBy: [{ position: "asc" }, { value: "asc" }]
    });
  }
} 