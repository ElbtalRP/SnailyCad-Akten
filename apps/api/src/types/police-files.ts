import { Property, Required } from "@tsed/schema";
import { Type } from "class-transformer";
import { IsOptional, IsString, IsArray, IsUUID, IsDateString, IsNumber, Min, IsEnum } from "class-validator";

// ==== DTOs for Police Files ====

export class CreatePoliceFileDto {
  @Property()
  @IsString()
  @IsOptional()
  fileNumber?: string;

  @Property()
  @IsArray()
  @IsUUID("4", { each: true })
  @IsOptional()
  suspectIds?: string[];

  @Property()
  @IsArray()
  @IsUUID("4", { each: true })
  @IsOptional()
  victimIds?: string[];

  @Property()
  @IsUUID("4")
  @IsOptional()
  statusId?: string;

  @Property()
  @IsUUID("4")
  @IsOptional()
  caseOfficerId?: string;

  @Property()
  @IsUUID("4")
  @IsOptional()
  representativeId?: string;
}

export class UpdatePoliceFileDto {
  @Property()
  @IsString()
  @IsOptional()
  fileNumber?: string;

  @Property()
  @IsArray()
  @IsUUID("4", { each: true })
  @IsOptional()
  suspectIds?: string[];

  @Property()
  @IsArray()
  @IsUUID("4", { each: true })
  @IsOptional()
  victimIds?: string[];

  @Property()
  @IsUUID("4")
  @IsOptional()
  statusId?: string;

  @Property()
  @IsUUID("4")
  @IsOptional()
  caseOfficerId?: string;

  @Property()
  @IsUUID("4")
  @IsOptional()
  representativeId?: string;
}

// ==== DTOs for Police File Status ====

export class CreatePoliceFileStatusDto {
  @Property()
  @IsString()
  @Required()
  value: string;

  @Property()
  @IsString()
  @IsOptional()
  color?: string;

  @Property()
  @IsNumber()
  @IsOptional()
  position?: number;
}

export class UpdatePoliceFileStatusDto {
  @Property()
  @IsString()
  @IsOptional()
  value?: string;

  @Property()
  @IsString()
  @IsOptional()
  color?: string;

  @Property()
  @IsNumber()
  @IsOptional()
  position?: number;

  @Property()
  @IsOptional()
  isDisabled?: boolean;
}

// ==== DTOs for Interviews ====

export class CreateInterviewDto {
  @Property()
  @IsUUID("4")
  @Required()
  policeFileId: string;

  @Property()
  @IsUUID("4")
  @Required()
  interviewingOfficerId: string;

  @Property()
  @IsString()
  @Required()
  interviewedPersonName: string;

  @Property()
  @IsDateString()
  @Required()
  interviewDate: string;

  @Property()
  @IsDateString()
  @Required()
  startTime: string;

  @Property()
  @IsDateString()
  @IsOptional()
  endTime?: string;

  @Property()
  @IsNumber()
  @IsOptional()
  duration?: number;

  @Property()
  @IsString()
  @Required()
  reason: string;

  @Property()
  @IsString()
  @IsOptional()
  witnesses?: string;

  @Property()
  @IsString()
  @IsOptional()
  presentOfficers?: string;

  @Property()
  @IsString()
  @Required()
  transcript: string;

  @Property()
  @IsString()
  @IsOptional()
  additionalRemarks?: string;
}

export class UpdateInterviewDto {
  @Property()
  @IsString()
  @IsOptional()
  interviewedPersonName?: string;

  @Property()
  @IsDateString()
  @IsOptional()
  interviewDate?: string;

  @Property()
  @IsDateString()
  @IsOptional()
  startTime?: string;

  @Property()
  @IsDateString()
  @IsOptional()
  endTime?: string;

  @Property()
  @IsNumber()
  @IsOptional()
  duration?: number;

  @Property()
  @IsString()
  @IsOptional()
  reason?: string;

  @Property()
  @IsString()
  @IsOptional()
  witnesses?: string;

  @Property()
  @IsString()
  @IsOptional()
  presentOfficers?: string;

  @Property()
  @IsString()
  @IsOptional()
  transcript?: string;

  @Property()
  @IsString()
  @IsOptional()
  additionalRemarks?: string;
}

// ==== DTOs for Criminal Reports ====

export class CreateCriminalReportDto {
  @Property()
  @IsUUID("4")
  @Required()
  policeFileId: string;

  @Property()
  @IsUUID("4")
  @Required()
  reportingOfficerId: string;

  @Property()
  @IsUUID("4")
  @IsOptional()
  partnerOfficerId?: string;

  @Property()
  @IsArray()
  @IsUUID("4", { each: true })
  @IsOptional()
  suspectIds?: string[];

  @Property()
  @IsArray()
  @IsUUID("4", { each: true })
  @IsOptional()
  victimIds?: string[];

  @Property()
  @IsDateString()
  @Required()
  incidentDateTime: string;

  @Property()
  @IsArray()
  @IsUUID("4", { each: true })
  @Required()
  offenseIds: string[];

  @Property()
  @IsString()
  @IsOptional()
  evidence?: string;

  @Property()
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  evidenceImageIds?: string[];

  @Property()
  @IsString()
  @Required()
  transcript: string;

  @Property()
  @IsString()
  @IsOptional()
  additionalRemarks?: string;
}

export class UpdateCriminalReportDto {
  @Property()
  @IsUUID("4")
  @IsOptional()
  partnerOfficerId?: string;

  @Property()
  @IsArray()
  @IsUUID("4", { each: true })
  @IsOptional()
  suspectIds?: string[];

  @Property()
  @IsArray()
  @IsUUID("4", { each: true })
  @IsOptional()
  victimIds?: string[];

  @Property()
  @IsDateString()
  @IsOptional()
  incidentDateTime?: string;

  @Property()
  @IsArray()
  @IsUUID("4", { each: true })
  @IsOptional()
  offenseIds?: string[];

  @Property()
  @IsString()
  @IsOptional()
  evidence?: string;

  @Property()
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  evidenceImageIds?: string[];

  @Property()
  @IsString()
  @IsOptional()
  transcript?: string;

  @Property()
  @IsString()
  @IsOptional()
  additionalRemarks?: string;
}

// ==== DTOs for Call Reports ====

export class CreateCallReportDto {
  @Property()
  @IsUUID("4")
  @Required()
  policeFileId: string;

  @Property()
  @IsUUID("4")
  @Required()
  callTypeId: string;

  @Property()
  @IsUUID("4")
  @IsOptional()
  partnerOfficerId?: string;

  @Property()
  @IsDateString()
  @Required()
  callDate: string;

  @Property()
  @IsDateString()
  @Required()
  alertTime: string;

  @Property()
  @IsDateString()
  @IsOptional()
  arrivalTime?: string;

  @Property()
  @IsDateString()
  @IsOptional()
  endTime?: string;

  @Property()
  @IsString()
  @IsOptional()
  dispatchNumber?: string;

  @Property()
  @IsString()
  @Required()
  alertReason: string;

  @Property()
  @IsString()
  @Required()
  situationOnArrival: string;

  @Property()
  @IsString()
  @Required()
  situationProgress: string;

  @Property()
  @IsString()
  @Required()
  finalSituation: string;

  @Property()
  @IsString()
  @Required()
  situationSummary: string;

  @Property()
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  vehiclePlates?: string[];

  @Property()
  @IsDateString()
  @IsOptional()
  followUpAlertTime?: string;

  @Property()
  @IsString()
  @IsOptional()
  followUpMessage?: string;

  @Property()
  @IsString()
  @IsOptional()
  followUpUnits?: string;

  @Property()
  @IsString()
  @IsOptional()
  additionalRemarks?: string;

  @Property()
  @IsNumber()
  @IsOptional()
  timeToArrival?: number;

  @Property()
  @IsNumber()
  @IsOptional()
  callDuration?: number;
}

export class UpdateCallReportDto {
  @Property()
  @IsUUID("4")
  @IsOptional()
  callTypeId?: string;

  @Property()
  @IsUUID("4")
  @IsOptional()
  partnerOfficerId?: string;

  @Property()
  @IsDateString()
  @IsOptional()
  callDate?: string;

  @Property()
  @IsDateString()
  @IsOptional()
  alertTime?: string;

  @Property()
  @IsDateString()
  @IsOptional()
  arrivalTime?: string;

  @Property()
  @IsDateString()
  @IsOptional()
  endTime?: string;

  @Property()
  @IsString()
  @IsOptional()
  dispatchNumber?: string;

  @Property()
  @IsString()
  @IsOptional()
  alertReason?: string;

  @Property()
  @IsString()
  @IsOptional()
  situationOnArrival?: string;

  @Property()
  @IsString()
  @IsOptional()
  situationProgress?: string;

  @Property()
  @IsString()
  @IsOptional()
  finalSituation?: string;

  @Property()
  @IsString()
  @IsOptional()
  situationSummary?: string;

  @Property()
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  vehiclePlates?: string[];

  @Property()
  @IsDateString()
  @IsOptional()
  followUpAlertTime?: string;

  @Property()
  @IsString()
  @IsOptional()
  followUpMessage?: string;

  @Property()
  @IsString()
  @IsOptional()
  followUpUnits?: string;

  @Property()
  @IsString()
  @IsOptional()
  additionalRemarks?: string;

  @Property()
  @IsNumber()
  @IsOptional()
  timeToArrival?: number;

  @Property()
  @IsNumber()
  @IsOptional()
  callDuration?: number;
}

// ==== DTOs for Police File Notes ====

export class CreatePoliceFileNoteDto {
  @Property()
  @IsUUID("4")
  @Required()
  policeFileId: string;

  @Property()
  @IsString()
  @Required()
  title: string;

  @Property()
  @IsString()
  @Required()
  noteField1: string;

  @Property()
  @IsString()
  @IsOptional()
  noteField2?: string;

  @Property()
  @IsString()
  @IsOptional()
  noteField3?: string;
}

export class UpdatePoliceFileNoteDto {
  @Property()
  @IsString()
  @IsOptional()
  title?: string;

  @Property()
  @IsString()
  @IsOptional()
  noteField1?: string;

  @Property()
  @IsString()
  @IsOptional()
  noteField2?: string;

  @Property()
  @IsString()
  @IsOptional()
  noteField3?: string;
}

// ==== DTOs for Offense Values ====

export class CreateOffenseValueDto {
  @Property()
  @IsString()
  @Required()
  value: string;

  @Property()
  @IsString()
  @IsOptional()
  description?: string;

  @Property()
  @IsNumber()
  @IsOptional()
  position?: number;
}

export class UpdateOffenseValueDto {
  @Property()
  @IsString()
  @IsOptional()
  value?: string;

  @Property()
  @IsString()
  @IsOptional()
  description?: string;

  @Property()
  @IsNumber()
  @IsOptional()
  position?: number;

  @Property()
  @IsOptional()
  isDisabled?: boolean;
}

// ==== DTOs for Call Types ====

export class CreateCallTypeDto {
  @Property()
  @IsString()
  @Required()
  value: string;

  @Property()
  @IsString()
  @IsOptional()
  description?: string;

  @Property()
  @IsNumber()
  @IsOptional()
  position?: number;
}

export class UpdateCallTypeDto {
  @Property()
  @IsString()
  @IsOptional()
  value?: string;

  @Property()
  @IsString()
  @IsOptional()
  description?: string;

  @Property()
  @IsNumber()
  @IsOptional()
  position?: number;

  @Property()
  @IsOptional()
  isDisabled?: boolean;
}

// ==== DTOs for Admin Settings ====

export class UpdatePoliceFileAdminSettingsDto {
  @Property()
  @IsNumber()
  @Min(1)
  @IsOptional()
  interviewTranscriptMinWords?: number;

  @Property()
  @IsNumber()
  @Min(1)
  @IsOptional()
  interviewRemarksMinWords?: number;

  @Property()
  @IsNumber()
  @Min(1)
  @IsOptional()
  criminalReportTranscriptMinWords?: number;

  @Property()
  @IsNumber()
  @Min(1)
  @IsOptional()
  criminalReportRemarksMinWords?: number;

  @Property()
  @IsNumber()
  @Min(1)
  @IsOptional()
  callReportSituationMinWords?: number;

  @Property()
  @IsNumber()
  @Min(1)
  @IsOptional()
  callReportProgressMinWords?: number;

  @Property()
  @IsNumber()
  @Min(1)
  @IsOptional()
  callReportFinalMinWords?: number;

  @Property()
  @IsNumber()
  @Min(1)
  @IsOptional()
  callReportSummaryMinWords?: number;

  @Property()
  @IsNumber()
  @Min(1)
  @IsOptional()
  noteTitleMinWords?: number;

  @Property()
  @IsNumber()
  @Min(1)
  @IsOptional()
  noteField1MinWords?: number;

  @Property()
  @IsNumber()
  @Min(1)
  @IsOptional()
  noteField2MinWords?: number;

  @Property()
  @IsNumber()
  @Min(1)
  @IsOptional()
  noteField3MinWords?: number;
}

// ==== Search DTOs ====

export class SearchPoliceFilesDto {
  @Property()
  @IsString()
  @IsOptional()
  fileNumber?: string;

  @Property()
  @IsUUID("4")
  @IsOptional()
  statusId?: string;

  @Property()
  @IsUUID("4")
  @IsOptional()
  caseOfficerId?: string;

  @Property()
  @IsNumber()
  @IsOptional()
  skip?: number;

  @Property()
  @IsNumber()
  @IsOptional()
  take?: number;
}

export enum ReportType {
  INTERVIEW = "INTERVIEW",
  CRIMINAL_REPORT = "CRIMINAL_REPORT", 
  CALL_REPORT = "CALL_REPORT",
  NOTE = "NOTE"
}

export class SearchReportsDto {
  @Property()
  @IsEnum(ReportType)
  @Required()
  reportType: ReportType;

  @Property()
  @IsString()
  @IsOptional()
  reportId?: string;

  @Property()
  @IsUUID("4")
  @IsOptional()
  createdById?: string;

  @Property()
  @IsNumber()
  @IsOptional()
  skip?: number;

  @Property()
  @IsNumber()
  @IsOptional()
  take?: number;
} 