import { useTranslations } from "use-intl";
import { Button, FullDate, TabsContent, TabsList, TabsTrigger, Tabs } from "@snailycad/ui";
import { Layout } from "components/Layout";
import { getSessionUser } from "lib/auth";
import { getTranslations } from "lib/getTranslation";
import { requestAll } from "lib/utils";
import type { GetServerSideProps } from "next";
import { Table, useAsyncTable, useTableState } from "components/shared/Table";
import { Title } from "components/shared/Title";
import { Permissions } from "hooks/usePermission";
import useFetch from "lib/useFetch";
import { useModal } from "state/modalState";
import { ModalIds } from "types/modal-ids";
import { useState } from "react";
import { AlertModal } from "components/modal/AlertModal";
import { useRouter } from "next/router";
import { useInvalidateQuery } from "hooks/use-invalidate-query";

interface ReportsData {
  interviews: any[];
  criminalReports: any[];
  callReports: any[];
  notes: any[];
  totalCount: number;
}

interface Props {
  data: ReportsData;
}

export default function PoliceReports({ data }: Props) {
  const t = useTranslations("Leo");
  const common = useTranslations("Common");
  const { state, execute } = useFetch();
  const modalState = useModal();
  const router = useRouter();
  const { invalidateQuery } = useInvalidateQuery(["officer", "police-reports"]);
  const [tempReport, setTempReport] = useState<any>(null);
  const [reportType, setReportType] = useState<"interview" | "criminal" | "call" | "note" | null>(null);

  async function handleDelete() {
    if (!tempReport || !reportType) return;

    const endpoints = {
      interview: `/leo/police-reports/interviews/${tempReport.id}`,
      criminal: `/leo/police-reports/criminal-reports/${tempReport.id}`,
      call: `/leo/police-reports/call-reports/${tempReport.id}`,
      note: `/leo/police-reports/notes/${tempReport.id}`,
    };

    const { json } = await execute({
      path: endpoints[reportType],
      method: "DELETE",
    });

    if (json) {
      modalState.closeModal(ModalIds.AlertDeletePoliceReport);
      await invalidateQuery();
      router.reload();
    }
  }

  function openDeleteModal(report: any, type: "interview" | "criminal" | "call" | "note") {
    setTempReport(report);
    setReportType(type);
    modalState.openModal(ModalIds.AlertDeletePoliceReport);
  }

  function renderReportActions(report: any, type: "interview" | "criminal" | "call" | "note") {
    const modalIds = {
      interview: ModalIds.ManageInterview,
      criminal: ModalIds.ManageCriminalReport,
      call: ModalIds.ManageCallReport,
      note: ModalIds.ManagePoliceNote,
    };

    return (
      <>
        <Button
          onPress={() => modalState.openModal(modalIds[type], report)}
          size="xs"
          variant="success"
        >
          {common("edit")}
        </Button>
        <Button
          onPress={() => openDeleteModal(report, type)}
          size="xs"
          variant="danger"
          className="ml-2"
        >
          {common("delete")}
        </Button>
      </>
    );
  }

  return (
    <Layout
      permissions={{
        permissions: [Permissions.ViewPoliceFiles, Permissions.EditPoliceFileReports],
      }}
      className="dark:text-white"
    >
      <Title>{t("policeReports")}</Title>

      <Tabs defaultValue="interviews">
        <TabsList>
          <TabsTrigger value="interviews">{t("interview")}en</TabsTrigger>
          <TabsTrigger value="criminal">{t("criminalReport")}en</TabsTrigger>
          <TabsTrigger value="calls">{t("callReport")}e</TabsTrigger>
          <TabsTrigger value="notes">{t("policeNote")}en</TabsTrigger>
        </TabsList>

        <TabsContent value="interviews" className="mt-5">
          <header className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">{t("interview")}en</h3>
            <Button onPress={() => modalState.openModal(ModalIds.ManageInterview)}>
              {t("createInterview")}
            </Button>
          </header>

          {data.interviews.length === 0 ? (
            <p>{t("noReports")}</p>
          ) : (
            <Table
              data={data.interviews.map((interview) => ({
                id: interview.id,
                reportId: interview.reportId,
                interviewingOfficer: interview.interviewingOfficer 
                  ? `${interview.interviewingOfficer.name} ${interview.interviewingOfficer.surname}`
                  : "—",
                interviewedPerson: interview.interviewedPerson
                  ? `${interview.interviewedPerson.name} ${interview.interviewedPerson.surname}`
                  : "—",
                dateTime: <FullDate>{interview.interviewDateTime}</FullDate>,
                assignedFile: interview.policeFile?.fileNumber || "—",
                createdAt: <FullDate>{interview.createdAt}</FullDate>,
                actions: renderReportActions(interview, "interview"),
              }))}
              columns={[
                { header: t("reportId"), accessorKey: "reportId" },
                { header: t("interviewingOfficer"), accessorKey: "interviewingOfficer" },
                { header: t("interviewedPerson"), accessorKey: "interviewedPerson" },
                { header: t("interviewDateTime"), accessorKey: "dateTime" },
                { header: t("assignedFile"), accessorKey: "assignedFile" },
                { header: common("createdAt"), accessorKey: "createdAt" },
                { header: common("actions"), accessorKey: "actions" },
              ]}
            />
          )}
        </TabsContent>

        <TabsContent value="criminal" className="mt-5">
          <header className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">{t("criminalReport")}en</h3>
            <Button onPress={() => modalState.openModal(ModalIds.ManageCriminalReport)}>
              {t("createCriminalReport")}
            </Button>
          </header>

          {data.criminalReports.length === 0 ? (
            <p>{t("noReports")}</p>
          ) : (
            <Table
              data={data.criminalReports.map((report) => ({
                id: report.id,
                reportId: report.reportId,
                reportingOfficer: report.reportingOfficer
                  ? `${report.reportingOfficer.name} ${report.reportingOfficer.surname}`
                  : "—",
                suspects: report.suspects ? report.suspects.map((s: any) => s.name).join(", ") : "—",
                victims: report.victims ? report.victims.map((v: any) => v.name).join(", ") : "—",
                incidentDateTime: <FullDate>{report.incidentDateTime}</FullDate>,
                assignedFile: report.policeFile?.fileNumber || "—",
                createdAt: <FullDate>{report.createdAt}</FullDate>,
                actions: renderReportActions(report, "criminal"),
              }))}
              columns={[
                { header: t("reportId"), accessorKey: "reportId" },
                { header: t("reportingOfficer"), accessorKey: "reportingOfficer" },
                { header: t("suspects"), accessorKey: "suspects" },
                { header: t("victims"), accessorKey: "victims" },
                { header: t("incidentDateTime"), accessorKey: "incidentDateTime" },
                { header: t("assignedFile"), accessorKey: "assignedFile" },
                { header: common("createdAt"), accessorKey: "createdAt" },
                { header: common("actions"), accessorKey: "actions" },
              ]}
            />
          )}
        </TabsContent>

        <TabsContent value="calls" className="mt-5">
          <header className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">{t("callReport")}e</h3>
            <Button onPress={() => modalState.openModal(ModalIds.ManageCallReport)}>
              {t("createCallReport")}
            </Button>
          </header>

          {data.callReports.length === 0 ? (
            <p>{t("noReports")}</p>
          ) : (
            <Table
              data={data.callReports.map((report) => ({
                id: report.id,
                reportId: report.reportId,
                reportingOfficer: report.reportingOfficer
                  ? `${report.reportingOfficer.name} ${report.reportingOfficer.surname}`
                  : "—",
                callType: report.callType?.value || "—",
                dispatchDateTime: <FullDate>{report.dispatchDateTime}</FullDate>,
                duration: report.calculatedDuration || "—",
                assignedFile: report.policeFile?.fileNumber || "—",
                createdAt: <FullDate>{report.createdAt}</FullDate>,
                actions: renderReportActions(report, "call"),
              }))}
              columns={[
                { header: t("reportId"), accessorKey: "reportId" },
                { header: t("reportingOfficer"), accessorKey: "reportingOfficer" },
                { header: t("callType"), accessorKey: "callType" },
                { header: t("dispatchDateTime"), accessorKey: "dispatchDateTime" },
                { header: t("calculatedDuration"), accessorKey: "duration" },
                { header: t("assignedFile"), accessorKey: "assignedFile" },
                { header: common("createdAt"), accessorKey: "createdAt" },
                { header: common("actions"), accessorKey: "actions" },
              ]}
            />
          )}
        </TabsContent>

        <TabsContent value="notes" className="mt-5">
          <header className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">{t("policeNote")}en</h3>
            <Button onPress={() => modalState.openModal(ModalIds.ManagePoliceNote)}>
              {t("createNote")}
            </Button>
          </header>

          {data.notes.length === 0 ? (
            <p>{t("noReports")}</p>
          ) : (
            <Table
              data={data.notes.map((note) => ({
                id: note.id,
                reportId: note.reportId,
                title: note.title,
                officer: note.officer
                  ? `${note.officer.name} ${note.officer.surname}`
                  : "—",
                assignedFile: note.policeFile?.fileNumber || "—",
                createdAt: <FullDate>{note.createdAt}</FullDate>,
                actions: renderReportActions(note, "note"),
              }))}
              columns={[
                { header: t("reportId"), accessorKey: "reportId" },
                { header: t("noteTitle"), accessorKey: "title" },
                { header: t("officer"), accessorKey: "officer" },
                { header: t("assignedFile"), accessorKey: "assignedFile" },
                { header: common("createdAt"), accessorKey: "createdAt" },
                { header: common("actions"), accessorKey: "actions" },
              ]}
            />
          )}
        </TabsContent>
      </Tabs>

      <AlertModal
        id={ModalIds.AlertDeletePoliceReport}
        title={common("delete")}
        description={t("alert_deleteReport")}
        onDeleteClick={handleDelete}
        state={state}
      />
    </Layout>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ req, locale }) => {
  const user = await getSessionUser(req);
  const [interviews, criminalReports, callReports, notes] = await requestAll(req, [
    ["/leo/police-reports/interviews", []],
    ["/leo/police-reports/criminal-reports", []],
    ["/leo/police-reports/call-reports", []],
    ["/leo/police-reports/notes", []],
  ]);

  return {
    props: {
      session: user,
      data: {
        interviews,
        criminalReports,
        callReports,
        notes,
        totalCount: interviews.length + criminalReports.length + callReports.length + notes.length,
      },
      messages: {
        ...(await getTranslations(["leo", "common"], user?.locale ?? locale)),
      },
    },
  };
}; 