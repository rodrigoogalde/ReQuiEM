"use server";

import prisma from "@/src/lib/prisma";



export async function createRecord(formData: FormData) {
  const respondentId = formData.get("respondentId");
  const reviewerId = formData.get("reviewerId");
  const patientId = formData.get("patientId");
  const date = formData.get("date");
  const surgeryId = formData.get("surgery");
  const residentsYear = formData.get("residentsYear");

  if (!surgeryId || typeof surgeryId !== "string") {
    throw new Error("Surgery is required");
  }
  const surgery = await prisma.surgery.findUnique({
    where: { id: surgeryId },
  });

  if (!surgery) {
    throw new Error("Surgery not found");
  }


  const dateObj = new Date(date as string);

  const osats = surgery.osats.map(
    // @ts-expect-error Vamos a cambiar la estructura de los OSATS
    (osat: {
      item: string;
      scale: { punctuation: number; description?: string }[];
    }) => ({
      item: osat.item,
      scale: osat.scale.map((scaleItem) => ({
        punctuation: scaleItem.punctuation,
        description: scaleItem.description,
      })),
      obtained: osat.scale[0].punctuation,
    })
  );

  const record = await prisma.record.create({
    data: {
      respondent: {
        connect: { id: respondentId as string },
      },
      reviewer: {
        connect: { id: reviewerId as string },
      },
      surgery: {
        connect: { id: surgeryId },
      },
      patientId: patientId as string,
      date: dateObj,
      respondentYear: parseInt(residentsYear as string),
      respondentJudgment: 0, // Default value
      reviewerJudgment: 0, // Default value
      summaryScale: "", // Default value
      status: "UNCOMPLETED", // Default status
      osats: osats,
      steps: surgery.steps.map(step => ({
        step: step,
        completed: false
      }))
    }
  });

  return record.id;
}
