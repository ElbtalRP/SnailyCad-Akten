-- CreateTable
CREATE TABLE "PoliceFileStatus" (
    "id" TEXT NOT NULL,
    "value" VARCHAR(255) NOT NULL,
    "color" VARCHAR(255),
    "position" INTEGER DEFAULT 0,
    "isDisabled" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PoliceFileStatus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoliceFile" (
    "id" TEXT NOT NULL,
    "fileNumber" VARCHAR(255) NOT NULL,
    "suspectIds" TEXT[],
    "victimIds" TEXT[],
    "statusId" TEXT,
    "caseOfficerId" TEXT,
    "representativeId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PoliceFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Interview" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "policeFileId" TEXT NOT NULL,
    "interviewingOfficerId" TEXT NOT NULL,
    "interviewedPersonName" VARCHAR(255) NOT NULL,
    "interviewDate" TIMESTAMP(3) NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3),
    "duration" INTEGER,
    "reason" TEXT NOT NULL,
    "witnesses" TEXT,
    "presentOfficers" TEXT,
    "transcript" TEXT NOT NULL,
    "additionalRemarks" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Interview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OffenseValue" (
    "id" TEXT NOT NULL,
    "value" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "isDisabled" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OffenseValue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CriminalReport" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "policeFileId" TEXT NOT NULL,
    "reportingOfficerId" TEXT NOT NULL,
    "partnerOfficerId" TEXT,
    "suspectIds" TEXT[],
    "victimIds" TEXT[],
    "incidentDateTime" TIMESTAMP(3) NOT NULL,
    "evidence" TEXT,
    "evidenceImageIds" TEXT[],
    "transcript" TEXT NOT NULL,
    "additionalRemarks" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CriminalReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CallType" (
    "id" TEXT NOT NULL,
    "value" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "isDisabled" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CallType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CallReport" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "policeFileId" TEXT NOT NULL,
    "callTypeId" TEXT NOT NULL,
    "partnerOfficerId" TEXT,
    "callDate" TIMESTAMP(3) NOT NULL,
    "alertTime" TIMESTAMP(3) NOT NULL,
    "arrivalTime" TIMESTAMP(3),
    "endTime" TIMESTAMP(3),
    "dispatchNumber" VARCHAR(255),
    "alertReason" TEXT NOT NULL,
    "situationOnArrival" TEXT NOT NULL,
    "situationProgress" TEXT NOT NULL,
    "finalSituation" TEXT NOT NULL,
    "situationSummary" TEXT NOT NULL,
    "vehiclePlates" TEXT[],
    "followUpAlertTime" TIMESTAMP(3),
    "followUpMessage" TEXT,
    "followUpUnits" TEXT,
    "additionalRemarks" TEXT,
    "timeToArrival" INTEGER,
    "callDuration" INTEGER,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CallReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoliceFileNote" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "policeFileId" TEXT NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "noteField1" TEXT NOT NULL,
    "noteField2" TEXT,
    "noteField3" TEXT,
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PoliceFileNote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PoliceFileAdminSettings" (
    "id" TEXT NOT NULL,
    "interviewTranscriptMinWords" INTEGER NOT NULL DEFAULT 50,
    "interviewRemarksMinWords" INTEGER NOT NULL DEFAULT 10,
    "criminalReportTranscriptMinWords" INTEGER NOT NULL DEFAULT 50,
    "criminalReportRemarksMinWords" INTEGER NOT NULL DEFAULT 10,
    "callReportSituationMinWords" INTEGER NOT NULL DEFAULT 20,
    "callReportProgressMinWords" INTEGER NOT NULL DEFAULT 20,
    "callReportFinalMinWords" INTEGER NOT NULL DEFAULT 20,
    "callReportSummaryMinWords" INTEGER NOT NULL DEFAULT 10,
    "noteTitleMinWords" INTEGER NOT NULL DEFAULT 3,
    "noteField1MinWords" INTEGER NOT NULL DEFAULT 10,
    "noteField2MinWords" INTEGER NOT NULL DEFAULT 5,
    "noteField3MinWords" INTEGER NOT NULL DEFAULT 5,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PoliceFileAdminSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable for many-to-many relationship between CriminalReport and OffenseValue
CREATE TABLE "_criminalReportOffenses" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "PoliceFile_fileNumber_key" ON "PoliceFile"("fileNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Interview_reportId_key" ON "Interview"("reportId");

-- CreateIndex
CREATE UNIQUE INDEX "CriminalReport_reportId_key" ON "CriminalReport"("reportId");

-- CreateIndex
CREATE UNIQUE INDEX "CallReport_reportId_key" ON "CallReport"("reportId");

-- CreateIndex
CREATE UNIQUE INDEX "PoliceFileNote_reportId_key" ON "PoliceFileNote"("reportId");

-- CreateIndex
CREATE UNIQUE INDEX "_criminalReportOffenses_AB_unique" ON "_criminalReportOffenses"("A", "B");

-- CreateIndex
CREATE INDEX "_criminalReportOffenses_B_index" ON "_criminalReportOffenses"("B");

-- AddForeignKey
ALTER TABLE "PoliceFile" ADD CONSTRAINT "PoliceFile_statusId_fkey" FOREIGN KEY ("statusId") REFERENCES "PoliceFileStatus"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoliceFile" ADD CONSTRAINT "PoliceFile_caseOfficerId_fkey" FOREIGN KEY ("caseOfficerId") REFERENCES "Officer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoliceFile" ADD CONSTRAINT "PoliceFile_representativeId_fkey" FOREIGN KEY ("representativeId") REFERENCES "Officer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Interview" ADD CONSTRAINT "Interview_policeFileId_fkey" FOREIGN KEY ("policeFileId") REFERENCES "PoliceFile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Interview" ADD CONSTRAINT "Interview_interviewingOfficerId_fkey" FOREIGN KEY ("interviewingOfficerId") REFERENCES "Officer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Interview" ADD CONSTRAINT "Interview_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Officer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CriminalReport" ADD CONSTRAINT "CriminalReport_policeFileId_fkey" FOREIGN KEY ("policeFileId") REFERENCES "PoliceFile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CriminalReport" ADD CONSTRAINT "CriminalReport_reportingOfficerId_fkey" FOREIGN KEY ("reportingOfficerId") REFERENCES "Officer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CriminalReport" ADD CONSTRAINT "CriminalReport_partnerOfficerId_fkey" FOREIGN KEY ("partnerOfficerId") REFERENCES "Officer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CriminalReport" ADD CONSTRAINT "CriminalReport_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Officer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallReport" ADD CONSTRAINT "CallReport_policeFileId_fkey" FOREIGN KEY ("policeFileId") REFERENCES "PoliceFile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallReport" ADD CONSTRAINT "CallReport_callTypeId_fkey" FOREIGN KEY ("callTypeId") REFERENCES "CallType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallReport" ADD CONSTRAINT "CallReport_partnerOfficerId_fkey" FOREIGN KEY ("partnerOfficerId") REFERENCES "Officer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CallReport" ADD CONSTRAINT "CallReport_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Officer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoliceFileNote" ADD CONSTRAINT "PoliceFileNote_policeFileId_fkey" FOREIGN KEY ("policeFileId") REFERENCES "PoliceFile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PoliceFileNote" ADD CONSTRAINT "PoliceFileNote_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Officer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_criminalReportOffenses" ADD CONSTRAINT "_criminalReportOffenses_A_fkey" FOREIGN KEY ("A") REFERENCES "CriminalReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_criminalReportOffenses" ADD CONSTRAINT "_criminalReportOffenses_B_fkey" FOREIGN KEY ("B") REFERENCES "OffenseValue"("id") ON DELETE CASCADE ON UPDATE CASCADE; 