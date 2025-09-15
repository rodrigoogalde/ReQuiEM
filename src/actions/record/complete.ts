"use server";


import { emailService } from "@/src/lib/email/email.service";
import prisma from "@/src/lib/prisma";
import { RecordStatus } from "@/src/generated/prisma";

export async function completeRecord(formData: FormData) {
  const recordId = formData.get("recordId");
  const respondentJudgment = formData.get("respondentJudgment");
  const respondentComment = formData.get("respondentComment");

  const stepsIdxs = new Set<number>();
  for (const key of formData.keys()) {
    const m = key.match(/^steps\.(\d+)\./);
    if (m) stepsIdxs.add(Number(m[1]));
  }

  const steps = Array.from(stepsIdxs)
    .sort((a, b) => a - b)
    .map((i) => ({
      name: String(formData.get(`steps.${i}.name`) ?? ""),
      residentDone: Boolean(formData.get(`steps.${i}.residentDone`) === "true"),
    }));


  const record = await prisma.record.update({
    where: { id: String(recordId) },
    data: {
      respondentJudgment: Number(respondentJudgment),
      respondentComment: String(respondentComment),
      steps,
      status: RecordStatus.PENDING,
    },
    include: { surgery: true, respondent: true, reviewer: true },
  });

  // Send email notification to reviewer
  try {
    const reviewer = record.reviewer;
    const respondent = record.respondent;
    const surgery = record.surgery;

    await emailService.sendRecordPendingReviewEmail(reviewer.email, {
      user: {
        id: reviewer.id,
        name: reviewer.name || "Revisor",
        email: reviewer.email,
      },
      record: {
        id: record.id,
        title: surgery.name,
        studentName: respondent.name || "Residente",
        studentEmail: respondent.email,
        createdAt: record.date.toISOString(),
      },
    });
  } catch (error) {
    console.error("Error sending record pending review email:", error);
    // Don't throw the error, as the record was updated successfully
  }

  return JSON.parse(JSON.stringify(record));
}
