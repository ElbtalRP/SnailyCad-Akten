import { useTranslations } from "use-intl";
import { Button, FullDate, Status } from "@snailycad/ui";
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

interface PoliceFilesData {
  policeFiles: any[];
  totalCount: number;
}

interface Props {
  data: PoliceFilesData;
}

export default function PoliceFiles({ data }: Props) {
  const t = useTranslations("Leo");
  const common = useTranslations("Common");
  const { state, execute } = useFetch();
  const modalState = useModal();
  const router = useRouter();
  const { invalidateQuery } = useInvalidateQuery(["officer", "police-files"]);
  const [tempFile, setTempFile] = useState<any>(null);

  const asyncTable = useAsyncTable({
    fetchOptions: {
      onResponse: (json: PoliceFilesData) => ({
        data: json.policeFiles,
        totalCount: json.totalCount,
      }),
      path: "/leo/police-files",
    },
    initialData: data.policeFiles,
    totalCount: data.totalCount,
  });
  const tableState = useTableState({ pagination: asyncTable.pagination });

  async function handleDelete() {
    if (!tempFile) return;

    const { json } = await execute({
      path: `/leo/police-files/${tempFile.id}`,
      method: "DELETE",
    });

    if (json) {
      modalState.closeModal(ModalIds.AlertDeletePoliceFile);
      asyncTable.remove(tempFile.id);
      await invalidateQuery();
    }
  }

  function openDeleteModal(file: any) {
    setTempFile(file);
    modalState.openModal(ModalIds.AlertDeletePoliceFile);
  }

  return (
    <Layout
      permissions={{
        permissions: [Permissions.ViewPoliceFiles, Permissions.ManagePoliceFiles],
      }}
      className="dark:text-white"
    >
      <header className="flex items-center justify-between">
        <Title className="!mb-0">{t("policeFiles")}</Title>

        <Button onPress={() => modalState.openModal(ModalIds.ManagePoliceFile)}>
          {t("createPoliceFile")}
        </Button>
      </header>

      {asyncTable.noItemsAvailable ? (
        <p className="mt-5">{t("noPoliceFiles")}</p>
      ) : (
        <Table
          tableState={tableState}
          data={asyncTable.items.map((file) => {
            return {
              id: file.id,
              fileNumber: file.fileNumber,
              suspects: file.suspects ? file.suspects.map((s: any) => s.name).join(", ") : "—",
              victims: file.victims ? file.victims.map((v: any) => v.name).join(", ") : "—",
              caseOfficer: file.caseOfficer ? `${file.caseOfficer.name} ${file.caseOfficer.surname}` : "—",
              representative: file.representative ? `${file.representative.name} ${file.representative.surname}` : "—",
              status: <Status fallback="—">{file.status?.value}</Status>,
              createdAt: <FullDate>{file.createdAt}</FullDate>,
              actions: (
                <>
                  <Button
                    onPress={() => modalState.openModal(ModalIds.ManagePoliceFile, file)}
                    size="xs"
                    variant="success"
                  >
                    {common("edit")}
                  </Button>
                  <Button
                    onPress={() => openDeleteModal(file)}
                    size="xs"
                    variant="danger"
                    className="ml-2"
                  >
                    {common("delete")}
                  </Button>
                </>
              ),
            };
          })}
          columns={[
            { header: t("fileNumber"), accessorKey: "fileNumber" },
            { header: t("suspects"), accessorKey: "suspects" },
            { header: t("victims"), accessorKey: "victims" },
            { header: t("caseOfficer"), accessorKey: "caseOfficer" },
            { header: t("representative"), accessorKey: "representative" },
            { header: t("fileStatus"), accessorKey: "status" },
            { header: common("createdAt"), accessorKey: "createdAt" },
            { header: common("actions"), accessorKey: "actions" },
          ]}
        />
      )}

      <AlertModal
        id={ModalIds.AlertDeletePoliceFile}
        title={t("deletePoliceFile")}
        description={t("alert_deletePoliceFile")}
        onDeleteClick={handleDelete}
        state={state}
      />
    </Layout>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ req, locale }) => {
  const user = await getSessionUser(req);
  const [policeFilesData] = await requestAll(req, [
    ["/leo/police-files", { policeFiles: [], totalCount: 0 }],
  ]);

  return {
    props: {
      session: user,
      data: policeFilesData,
      messages: {
        ...(await getTranslations(["leo", "common"], user?.locale ?? locale)),
      },
    },
  };
}; 