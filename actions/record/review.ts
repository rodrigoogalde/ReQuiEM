"use server";

import { emailService } from "@/src/lib/email/email.service";
import prisma from "@/src/lib/prisma";
import { getCurrentUser } from "../user/getUser";
import { RecordStatus } from "@/src/generated/prisma";

export async function reviewRecord(formData: FormData) {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("User not authenticated");
  }
  const recordId = formData.get("recordId");
  const feedback = formData.get("feedback");
  const reviewerJudgment = formData.get("reviewerJudgment");
  const summaryScale = formData.get("summaryScale");

  if (!recordId || typeof recordId !== "string") {
    throw new Error("Record ID is required");
  }

  const record = await prisma.record.findUnique({
    where: { id: recordId },
    include: {
      respondent: true,
      reviewer: true,
      surgery: true,
    },
  });

  if (!record) {
    throw new Error("Record not found");
  }

  const stepsIdxs = new Set<number>();
  for (const key of formData.keys()) {
    const m = key.match(/^steps\.(\d+)\./);
    if (m) stepsIdxs.add(Number(m[1]));
  }
  const osatsIdxs = new Set<number>();
  for (const key of formData.keys()) {
    const m = key.match(/^osats\.(\d+)\./);
    if (m) osatsIdxs.add(Number(m[1]));
  }

  const steps = Array.from(stepsIdxs)
    .sort((a, b) => a - b)
    .map((i) => ({
      name: String(formData.get(`steps.${i}.name`) ?? ""),
      teacherDone: Boolean(formData.get(`steps.${i}.teacherDone`) === "true"),
      score: String(formData.get(`steps.${i}.score`) ?? "n/a"),
    }));
  const osatsArray = Array.from(osatsIdxs)
    .sort((a, b) => a - b)
    .map((i) => ({
      item: String(formData.get(`osats.${i}.item`) ?? ""),
      obtained: Number(formData.get(`osats.${i}.obtained`) ?? 0),
    }));

  for (let i = 0; i < steps.length; i++) {
    const newStep = steps.find((s) => s.name === steps[i].name);
    if (newStep) {
      steps[i].teacherDone = newStep.teacherDone;
      steps[i].score = newStep.score;
    }
  }

  for (let i = 0; i < osatsArray.length; i++) {
    const newOsat = osatsArray.find((o) => o.item === osatsArray[i].item);
    if (newOsat) {
      osatsArray[i].obtained = newOsat.obtained;
    }
  }

  const final_steps = steps.map((step) => ({
    name: step.name,
    // @ts-expect-error residentDone is not defined in Step
    residentDone: record?.steps.find((s) => s.name === step.name)?.residentDone,
    teacherDone: step.teacherDone,
    score: step.score,
  }));

  const final_osats = osatsArray.map((osat) => ({
    item: osat.item,
    // @ts-expect-error scale is not defined in OSAT
    scale: record?.osats.find((s) => s.item === osat.item)?.scale,
    obtained: osat.obtained,
  }));

  await prisma.record.update({
    where: { id: recordId },
    data: {
      steps: final_steps,
      osats: final_osats,
      reviewerJudgment: Number(reviewerJudgment),
      status: RecordStatus.CORRECTED,
      summaryScale: summaryScale ? summaryScale.toString() : undefined,
      feedback: feedback ? feedback.toString() : undefined,
    },
  })



  // Send email notification to resident
  try {
    await emailService.sendRecordCorrectedEmail(record.respondent.email, {
      user: {
        id: record.respondent.id,
        name: record.respondent.name || "Residente",
        email: record.respondent.email,
      },
      record: {
        id: record.id,
        title: record.surgery.name,
        teacherName: record.reviewer.name || "Profesor",
        teacherEmail: record.reviewer.email,
        correctedAt: new Date().toISOString(),
        comments: record.feedback || "",
      },
    });
  } catch (error) {
    console.error("Error sending record corrected email:", error);
    // Don't throw the error, as the record was updated successfully
  }

  return record.id;
}
