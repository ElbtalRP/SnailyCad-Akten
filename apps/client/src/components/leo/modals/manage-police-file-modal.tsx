import { useTranslations } from "use-intl";
import { Button, Loader, TextField } from "@snailycad/ui";
import { Modal } from "components/modal/Modal";
import { useModal } from "state/modalState";
import { ModalIds } from "types/modal-ids";
import { Form, Formik } from "formik";
import useFetch from "lib/useFetch";
import { toastMessage } from "lib/toastMessage";
import { FormField } from "components/form/FormField";
import { Select } from "components/form/Select";
import { CitizenSuggestionsField } from "components/shared/CitizenSuggestionsField";
import { OfficerSelect } from "components/form/OfficerSelect";
import { useState, useEffect } from "react";

interface Props {
  policeFile?: any;
  onUpdate?: (policeFile: any) => void;
  onCreate?: (policeFile: any) => void;
}

export function ManagePoliceFileModal({ policeFile, onUpdate, onCreate }: Props) {
  const { isOpen, closeModal } = useModal();
  const { state, execute } = useFetch();
  const t = useTranslations("Leo");
  const common = useTranslations("Common");
  const [fileStatuses, setFileStatuses] = useState<any[]>([]);

  useEffect(() => {
    async function fetchStatuses() {
      const { json } = await execute({
        path: "/leo/police-files/admin/statuses",
        method: "GET",
      });
      if (Array.isArray(json)) {
        setFileStatuses(json);
      }
    }
    
    if (isOpen(ModalIds.ManagePoliceFile)) {
      fetchStatuses();
    }
  }, [isOpen, execute]);

  async function onSubmit(values: any) {
    const { json } = await execute({
      path: policeFile ? `/leo/police-files/${policeFile.id}` : "/leo/police-files",
      method: policeFile ? "PUT" : "POST",
      data: values,
    });

    if (json?.id) {
      if (policeFile) {
        onUpdate?.(json);
        toastMessage({
          title: common("success"),
          message: t("successEditPoliceFile"),
          icon: "success",
        });
      } else {
        onCreate?.(json);
        toastMessage({
          title: common("success"),
          message: t("successCreatePoliceFile"),
          icon: "success",
        });
      }
      closeModal(ModalIds.ManagePoliceFile);
    }
  }

  const INITIAL_VALUES = {
    fileNumber: policeFile?.fileNumber ?? "",
    suspects: policeFile?.suspects ?? [],
    victims: policeFile?.victims ?? [],
    caseOfficerId: policeFile?.caseOfficerId ?? "",
    representativeId: policeFile?.representativeId ?? "",
    statusId: policeFile?.statusId ?? "",
  };

  return (
    <Modal
      title={policeFile ? t("editPoliceFile") : t("createPoliceFile")}
      onClose={() => closeModal(ModalIds.ManagePoliceFile)}
      isOpen={isOpen(ModalIds.ManagePoliceFile)}
      className="w-[600px]"
    >
      <Formik initialValues={INITIAL_VALUES} onSubmit={onSubmit}>
        {({ handleChange, setFieldValue, values, errors }) => (
          <Form>
            <FormField errorMessage={errors.fileNumber} label={t("fileNumber")}>
              <TextField
                value={values.fileNumber}
                onChange={(value) => setFieldValue("fileNumber", value)}
                placeholder="SN-24-12-0001"
                disabled={!!policeFile} // File numbers shouldn't be editable
              />
            </FormField>

            <FormField errorMessage={errors.suspects} label={t("suspects")}>
              <CitizenSuggestionsField
                allowsCustomValue={false}
                fromAuthUserOnly={false}
                labelFieldName="name"
                valueFieldName="id"
                value={values.suspects}
                onChange={(value) => setFieldValue("suspects", value)}
                isMulti
              />
            </FormField>

            <FormField errorMessage={errors.victims} label={t("victims")}>
              <CitizenSuggestionsField
                allowsCustomValue={false}
                fromAuthUserOnly={false}
                labelFieldName="name"
                valueFieldName="id"
                value={values.victims}
                onChange={(value) => setFieldValue("victims", value)}
                isMulti
              />
            </FormField>

            <FormField errorMessage={errors.caseOfficerId} label={t("caseOfficer")}>
              <OfficerSelect
                value={values.caseOfficerId}
                onSelectionChange={(value) => setFieldValue("caseOfficerId", value)}
              />
            </FormField>

            <FormField errorMessage={errors.representativeId} label={t("representative")}>
              <OfficerSelect
                value={values.representativeId}
                onSelectionChange={(value) => setFieldValue("representativeId", value)}
              />
            </FormField>

            <FormField errorMessage={errors.statusId} label={t("fileStatus")}>
              <Select
                value={values.statusId}
                onSelectionChange={(value) => setFieldValue("statusId", value)}
                values={fileStatuses.map((status) => ({
                  label: status.value,
                  value: status.id,
                }))}
              />
            </FormField>

            <footer className="flex justify-end mt-5">
              <Button
                type="reset"
                onPress={() => closeModal(ModalIds.ManagePoliceFile)}
                variant="cancel"
              >
                {common("cancel")}
              </Button>
              <Button
                className="flex items-center"
                disabled={state === "loading"}
                type="submit"
              >
                {state === "loading" ? <Loader className="mr-2" /> : null}
                {policeFile ? common("save") : common("create")}
              </Button>
            </footer>
          </Form>
        )}
      </Formik>
    </Modal>
  );
} 