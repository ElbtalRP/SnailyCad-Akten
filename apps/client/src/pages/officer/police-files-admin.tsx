import { useTranslations } from "use-intl";
import { Button, TabsContent, TabsList, TabsTrigger } from "@snailycad/ui";
import { Layout } from "components/Layout";
import { getSessionUser } from "lib/auth";
import { getTranslations } from "lib/getTranslation";
import { requestAll } from "lib/utils";
import type { GetServerSideProps } from "next";
import { Table, useAsyncTable, useTableState } from "components/shared/Table";
import { Title } from "components/shared/Title";
import { Permissions } from "hooks/usePermission";
import { Tabs } from "@snailycad/ui";
import { useModal } from "state/modalState";
import { ModalIds } from "types/modal-ids";
import useFetch from "lib/useFetch";
import { useState } from "react";
import { AlertModal } from "components/modal/AlertModal";
import { useRouter } from "next/router";
import { FullDate } from "@snailycad/ui";

interface AdminData {
  fileStatuses: any[];
  offenseValues: any[];
  callTypes: any[];
  adminSettings: any;
}

interface Props {
  data: AdminData;
}

export default function PoliceFilesAdmin({ data }: Props) {
  const t = useTranslations("Leo");
  const common = useTranslations("Common");
  const { state, execute } = useFetch();
  const modalState = useModal();
  const router = useRouter();
  const [tempItem, setTempItem] = useState<any>(null);
  const [deleteType, setDeleteType] = useState<"status" | "offense" | "callType" | null>(null);

  // Admin Settings State
  const [adminSettings, setAdminSettings] = useState(data.adminSettings || {
    transcriptMinWords: 50,
    evidenceDescMinWords: 25,
    dispatchInfoMinWords: 30,
    situationDescMinWords: 40,
    noteField1MinWords: 20,
    noteField2MinWords: 20,
    noteField3MinWords: 20,
  });

  async function handleSaveSettings() {
    const { json } = await execute({
      path: "/leo/police-files/admin/settings",
      method: "PUT",
      data: adminSettings,
    });

    if (json.id) {
      // Show success message
    }
  }

  async function handleDelete() {
    if (!tempItem || !deleteType) return;

    const endpoints = {
      status: `/leo/police-files/admin/statuses/${tempItem.id}`,
      offense: `/leo/police-files/admin/offenses/${tempItem.id}`,
      callType: `/leo/police-files/admin/call-types/${tempItem.id}`,
    };

    const { json } = await execute({
      path: endpoints[deleteType],
      method: "DELETE",
    });

    if (json) {
      modalState.closeModal(ModalIds.AlertDeletePoliceFileItem);
      router.reload();
    }
  }

  function openDeleteModal(item: any, type: "status" | "offense" | "callType") {
    setTempItem(item);
    setDeleteType(type);
    modalState.openModal(ModalIds.AlertDeletePoliceFileItem);
  }

  return (
    <Layout
      permissions={{
        permissions: [Permissions.ManagePoliceFileAdminSettings],
      }}
      className="dark:text-white"
    >
      <Title>{t("policeFilesAdmin")}</Title>

      <Tabs defaultValue="settings">
        <TabsList>
          <TabsTrigger value="settings">{t("adminSettings")}</TabsTrigger>
          <TabsTrigger value="statuses">{t("fileStatuses")}</TabsTrigger>
          <TabsTrigger value="offenses">{t("offenseValues")}</TabsTrigger>
          <TabsTrigger value="callTypes">{t("callTypes")}</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="mt-5">
          <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-md">
            <h3 className="text-xl font-semibold mb-4">{t("minWordsSettings")}</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  {t("transcriptMinWords")}
                </label>
                <input
                  type="number"
                  value={adminSettings.transcriptMinWords}
                  onChange={(e) => setAdminSettings({
                    ...adminSettings,
                    transcriptMinWords: parseInt(e.target.value) || 0
                  })}
                  className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {t("evidenceDescMinWords")}
                </label>
                <input
                  type="number"
                  value={adminSettings.evidenceDescMinWords}
                  onChange={(e) => setAdminSettings({
                    ...adminSettings,
                    evidenceDescMinWords: parseInt(e.target.value) || 0
                  })}
                  className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {t("dispatchInfoMinWords")}
                </label>
                <input
                  type="number"
                  value={adminSettings.dispatchInfoMinWords}
                  onChange={(e) => setAdminSettings({
                    ...adminSettings,
                    dispatchInfoMinWords: parseInt(e.target.value) || 0
                  })}
                  className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {t("situationDescMinWords")}
                </label>
                <input
                  type="number"
                  value={adminSettings.situationDescMinWords}
                  onChange={(e) => setAdminSettings({
                    ...adminSettings,
                    situationDescMinWords: parseInt(e.target.value) || 0
                  })}
                  className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {t("noteField1MinWords")}
                </label>
                <input
                  type="number"
                  value={adminSettings.noteField1MinWords}
                  onChange={(e) => setAdminSettings({
                    ...adminSettings,
                    noteField1MinWords: parseInt(e.target.value) || 0
                  })}
                  className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {t("noteField2MinWords")}
                </label>
                <input
                  type="number"
                  value={adminSettings.noteField2MinWords}
                  onChange={(e) => setAdminSettings({
                    ...adminSettings,
                    noteField2MinWords: parseInt(e.target.value) || 0
                  })}
                  className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {t("noteField3MinWords")}
                </label>
                <input
                  type="number"
                  value={adminSettings.noteField3MinWords}
                  onChange={(e) => setAdminSettings({
                    ...adminSettings,
                    noteField3MinWords: parseInt(e.target.value) || 0
                  })}
                  className="w-full p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600"
                  min="0"
                />
              </div>
            </div>

            <Button
              onPress={handleSaveSettings}
              disabled={state === "loading"}
              className="mt-4"
            >
              {common("save")}
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="statuses" className="mt-5">
          <header className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">{t("fileStatuses")}</h3>
            <Button onPress={() => modalState.openModal(ModalIds.ManagePoliceFileStatus)}>
              {t("createFileStatus")}
            </Button>
          </header>

          {data.fileStatuses.length === 0 ? (
            <p>{t("noFileStatuses")}</p>
          ) : (
            <Table
              data={data.fileStatuses.map((status) => ({
                id: status.id,
                value: status.value,
                actions: (
                  <>
                    <Button
                      onPress={() => modalState.openModal(ModalIds.ManagePoliceFileStatus, status)}
                      size="xs"
                      variant="success"
                    >
                      {common("edit")}
                    </Button>
                    <Button
                      onPress={() => openDeleteModal(status, "status")}
                      size="xs"
                      variant="danger"
                      className="ml-2"
                    >
                      {common("delete")}
                    </Button>
                  </>
                ),
              }))}
              columns={[
                { header: common("value"), accessorKey: "value" },
                { header: common("actions"), accessorKey: "actions" },
              ]}
            />
          )}
        </TabsContent>

        <TabsContent value="offenses" className="mt-5">
          <header className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">{t("offenseValues")}</h3>
            <Button onPress={() => modalState.openModal(ModalIds.ManagePoliceFileOffense)}>
              {t("createOffenseValue")}
            </Button>
          </header>

          {data.offenseValues.length === 0 ? (
            <p>{t("noOffenseValues")}</p>
          ) : (
            <Table
              data={data.offenseValues.map((offense) => ({
                id: offense.id,
                value: offense.value,
                actions: (
                  <>
                    <Button
                      onPress={() => modalState.openModal(ModalIds.ManagePoliceFileOffense, offense)}
                      size="xs"
                      variant="success"
                    >
                      {common("edit")}
                    </Button>
                    <Button
                      onPress={() => openDeleteModal(offense, "offense")}
                      size="xs"
                      variant="danger"
                      className="ml-2"
                    >
                      {common("delete")}
                    </Button>
                  </>
                ),
              }))}
              columns={[
                { header: common("value"), accessorKey: "value" },
                { header: common("actions"), accessorKey: "actions" },
              ]}
            />
          )}
        </TabsContent>

        <TabsContent value="callTypes" className="mt-5">
          <header className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">{t("callTypes")}</h3>
            <Button onPress={() => modalState.openModal(ModalIds.ManagePoliceFileCallType)}>
              {t("createCallType")}
            </Button>
          </header>

          {data.callTypes.length === 0 ? (
            <p>{t("noCallTypes")}</p>
          ) : (
            <Table
              data={data.callTypes.map((callType) => ({
                id: callType.id,
                value: callType.value,
                actions: (
                  <>
                    <Button
                      onPress={() => modalState.openModal(ModalIds.ManagePoliceFileCallType, callType)}
                      size="xs"
                      variant="success"
                    >
                      {common("edit")}
                    </Button>
                    <Button
                      onPress={() => openDeleteModal(callType, "callType")}
                      size="xs"
                      variant="danger"
                      className="ml-2"
                    >
                      {common("delete")}
                    </Button>
                  </>
                ),
              }))}
              columns={[
                { header: common("value"), accessorKey: "value" },
                { header: common("actions"), accessorKey: "actions" },
              ]}
            />
          )}
        </TabsContent>
      </Tabs>

      <AlertModal
        id={ModalIds.AlertDeletePoliceFileItem}
        title={common("delete")}
        description={
          deleteType === "status"
            ? t("alert_deleteFileStatus")
            : deleteType === "offense"
            ? t("alert_deleteOffenseValue")
            : t("alert_deleteCallType")
        }
        onDeleteClick={handleDelete}
        state={state}
      />
    </Layout>
  );
}

export const getServerSideProps: GetServerSideProps = async ({ req, locale }) => {
  const user = await getSessionUser(req);
  const [fileStatuses, offenseValues, callTypes, adminSettings] = await requestAll(req, [
    ["/leo/police-files/admin/statuses", []],
    ["/leo/police-files/admin/offenses", []],
    ["/leo/police-files/admin/call-types", []],
    ["/leo/police-files/admin/settings", null],
  ]);

  return {
    props: {
      session: user,
      data: {
        fileStatuses,
        offenseValues,
        callTypes,
        adminSettings,
      },
      messages: {
        ...(await getTranslations(["leo", "common"], user?.locale ?? locale)),
      },
    },
  };
}; 