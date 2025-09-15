import { Prisma, RecordStatus } from "@/src/generated/prisma";

export type RecordPopulated = Prisma.RecordGetPayload<{
  include: {
    surgery: true;
    respondent: true;
    reviewer: true;
  };
}>;

export const RECORD_STATUS_LABELS = {
    [RecordStatus.UNCOMPLETED]: "Incompleto",
    [RecordStatus.PENDING]: "Pendiente",
    [RecordStatus.CORRECTED]: "Corregido",
    [RecordStatus.REVIEWED]: "Revisado",
    [RecordStatus.CANCELED]: "Cancelado",
    [RecordStatus.COMPLETED]: "Completado",
};