"use client";

import { Card, CardContent, CardDescription, CardHeader } from "@/src/components/ui/card";
import { ScrollArea, ScrollBar } from "../ui/scroll-area";
import { Table, TableBody, TableCell, TableHeader, TableHead, TableRow } from "@/src/components/ui/table";
import { Head } from "../head/Head";
import { Badge } from "@/src/components/ui/badge";
import { sumaryScalesList } from "@/src/app/(protected)/teacher/records/reviewForm";
import React from "react";
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Tooltip, TooltipTrigger, TooltipContent } from "../ui/tooltip";
import { scoreList } from "@/src/app/(protected)/teacher/records/reviewForm";
import { Button } from "@/src/components/ui/button";
import { NotebookPen } from "lucide-react";
import Link from "next/link";
import { Delete } from "../tables/Delete";
import { deleteRecord } from "@/src/actions/record/delete";
import type { RecordPopulated } from "@/src/types/record";
import { RECORD_STATUS_LABELS } from "@/src/types/record";
import { RecordStatus } from "@/src/generated/prisma";
import type { User } from "@/src/generated/prisma";



export default function PastRecord({ record, currentUser }: { record: RecordPopulated, currentUser: User }) {
  
  const getBadgeVariant = (status: RecordStatus) => {
        switch (status) {
            case RecordStatus.UNCOMPLETED:
                return "destructive";
            case RecordStatus.PENDING:
                return "yellow";
            case RecordStatus.CORRECTED:
                return "success";
            case RecordStatus.REVIEWED:
                return "success";
            case RecordStatus.CANCELED:
                return "destructive";
            case RecordStatus.COMPLETED:
                return "success";
            default:
                return "secondary";
        }
  };

  // Function to get step background color based on completion status
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getStepBgColor = (step: any, recordStatus: RecordStatus) => {
    if (recordStatus === RecordStatus.PENDING && step.completed) {
      return "bg-primary";
    }
    
    // Assuming you have these properties in your step object
    const residentDone = step.residentCompleted || step.completed;
    const teacherDone = step.teacherCompleted || step.reviewed;
    
    if (teacherDone && residentDone) return "bg-blue-800";
    if (teacherDone && !residentDone) return "bg-green-600";
    if (!teacherDone && residentDone) return "bg-red-600";
    return "bg-background";
  };

  return (
      <div className="flex flex-col min-h-screen w-full justify-center mx-auto p-0 sm:p-4 sm:max-w-xl md:max-w-3xl lg:max-w-5xl xl:max-w-6xl">
  
        <Card className="relative">
          <CardHeader className="px-3 sm:px-6">
            <Head
              title={record.surgery?.name || "Cirugía no especificada"}
              description={`Registro de cirugía realizada por ${record.respondent.name}`}
              components={
                   [
                    <div key={"1"} className="w-full flex justify-center space-x-2">
                      {record.status === RecordStatus.PENDING && currentUser.id === record.respondent.id && (
                        <Delete
                          itemId={record.id}
                          deleteAction={deleteRecord}
                          title="Eliminar registro"
                          description="¿Estás seguro de que deseas eliminar este registro? Esta acción no se puede deshacer."
                          redirectUrl="/resident/records"
                        />
                      )}
                      {record.status === RecordStatus.PENDING && currentUser.id === record.reviewer.id && (
                        <Link href={`/teacher/records/${record.id}/review`} className="w-full sm:w-40">
                          <Button className="w-full">
                            <NotebookPen />
                            Dar Feedback
                          </Button>
                        </Link>
                      )}
                    </div>
                  ]
              }
            />
          </CardHeader>
          <CardContent className="px-3 sm:px-6">
    
            <hr className="my-4 mb-4" />
            <div className="flex flex-row justify-between items-start mb-4 sm:mr-10">
              <div className="flex flex-row justify-center sm:justify-start">
                <div className="text-sm leading-none space-y-2 font-semibold mr-2 sm:mr-6 text-right sm:text-left">
                  <p>Residente:</p>
                  <p>Profesor:</p>
                  <p>Fecha:</p>
                  <p>ID del paciente:</p>
                  <p>Año del residente:</p>
                </div>

                <div className="text-sm font-normal leading-none space-y-2">
                  <p>{record.respondent.name || "No disponible"}</p>
                  <p>{record.reviewer.name || "No disponible"}</p>
                  <p>{format(record.date, "d '/' MMM '/' yyyy ' a las ' HH:mm", { locale: es })}</p>
                  <p>{record.patientId || "No disponible"}</p>
                  <p>{record.respondentYear || "No disponible"}º año</p>
                </div>
              </div>


              <Badge variant={getBadgeVariant(record.status)} className="absolute md:static capitalize top-5 sm:top-2 right-5 sm:right-25">
                {RECORD_STATUS_LABELS[record.status] || "Estado desconocido"}
              </Badge>
              

            </div>
            
            <hr className="my-4" />
            <h2 className="font-semibold mb-4 text-lg mt-2">Pasos de la cirugía</h2>
  
            <div className="flex flex-col space-y-6 relative mt-0">
              {record.steps && record.steps.length > 0 ? (
                <>
                  <div className="h-23/24 w-px border border-primary bg-primary absolute ml-[5px] top-31/64 -translate-y-1/2 z-0"></div>
                  {record.steps.map((step, index) => (
                    <div key={index} className="flex flex-row items-start space-x-3 space-y-0" >
                      <div className={`mt-1 min-w-3 w-3 h-3 rounded-xl border-1 border-primary-foreground outline-2 outline-primary z-10
                  
                        ${getStepBgColor(step, record.status)}`}
                      />
                      {record.status === RecordStatus.REVIEWED && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge variant="secondary">{// @ts-expect-error Esto se va a cambiar en el futuro
                            step.score}</Badge>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{// @ts-expect-error Esto se va a cambiar en el futuro
                            scoreList[step.score]}</p>
                          </TooltipContent>
                        </Tooltip>
                      )}
                      <p className="text-sm font-normal">{// @ts-expect-error Esto se va a cambiar en el futuro
                      step.name}</p>
                    </div>
                  ))}
                </>
              ) : (
                <p>No hay pasos registrados</p>
              )}
            </div>

            {record.status !== RecordStatus.PENDING && (
              <div className="flex flex-col sm:flex-row my-8 sm:space-x-6 space-y-6 sm:space-y-0">
                <div className="flex flex-col justify-center space-y-2">
                  <div className="flex flex-row items-center space-x-3">
                    <div className="mt-1 min-w-3 w-3 h-3 rounded-xl border-1 border-primary-foreground outline-2 outline-primary z-10 bg-blue-800 "/>
                    <p className="text-muted-foreground pt-1">el profesor y el residente marcaron que el residente realizó este paso</p>
                  </div>
                  <div className="flex flex-row items-center space-x-3">
                    <div className="mt-1 min-w-3 w-3 h-3 rounded-xl border-1 border-primary-foreground outline-2 outline-primary z-10 bg-red-600"/>
                    <p className="text-muted-foreground pt-1">sólo el residente marcó que realizó este paso</p>
                  </div>
                  <div className="flex flex-row items-center space-x-3">
                    <div className="mt-1 min-w-3 w-3 h-3 rounded-xl border-1 border-primary-foreground outline-2 outline-primary z-10 bg-green-600"/>
                    <p className="text-muted-foreground pt-1">sólo el profesor marcó que el residente realizó este paso</p>
                  </div>
                  <div className="flex flex-row items-center space-x-3">
                    <div className="mt-1 min-w-3 w-3 h-3 rounded-xl border-1 border-primary-foreground outline-2 outline-primary z-10 bg-background"/>
                    <p className="text-muted-foreground pt-1">ninguno marcó que el resident realizó este paso</p>
                  </div>
                </div>
                <div className="flex flex-col justify-center space-y-2">
                  <div className="flex flex-row items-center space-x-3">
                    <Badge variant="secondary">a</Badge>
                    <p className="text-muted-foreground pt-1">{scoreList['a']}</p>
                  </div>
                  <div className="flex flex-row items-center space-x-3">
                    <Badge variant="secondary">b</Badge>
                    <p className="text-muted-foreground pt-1">{scoreList['b']}</p>
                  </div>
                  <div className="flex flex-row items-center space-x-3">
                    <Badge variant="secondary">c</Badge>
                    <p className="text-muted-foreground pt-1">{scoreList['c']}</p>
                  </div>
                  <div className="flex flex-row items-center space-x-3">
                    <Badge variant="secondary">n/a</Badge>
                    <p className="text-muted-foreground pt-1">{scoreList['n/a']}</p>
                  </div>
                </div>
              </div>
            )}
  
            <hr className="my-4" />
            <h2 className="font-semibold mb-4 text-lg mt-2">Criterios OSATs</h2>
            
            <div className="grid sm:grid-cols-[2fr_8fr] grid-cols-[1fr_250px]">
              {record.osats.map((osat, index) => (
                <React.Fragment key={index}>
                  <div className="border-t-1 border-r-1 p-2 font-semibold">{
                    // @ts-expect-error Esto se va a cambiar en el futuro
                  osat.item}</div>
                  <ScrollArea className="w-[250px] sm:w-full" scrollToLabelId="focus">
                    <div className="border-t-1 overflow-x-auto mb-2">
                      <div className="flex flex-row justify-between px-1">

                        { // @ts-expect-error Esto se va a cambiar en el futuro
                        osat.scale.map((scaleItem, idx) => (
                          <div key={idx} className={`flex flex-col items-center w-full my-1
                            ${ // @ts-expect-error Esto se va a cambiar en el futuro
                              scaleItem.punctuation === osat.obtained.toString() && (record.status !== RecordStatus.PENDING) ? "bg-secondary border-foreground/10 border rounded-lg" : ""}`}
                            id={ // @ts-expect-error Esto se va a cambiar en el futuro
                              scaleItem.punctuation === osat.obtained.toString() && record.status !== RecordStatus.PENDING ? "focus" : ""}>
                            <p>{scaleItem.punctuation}</p>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-row justify-between space-x-2 sm:space-x-20 px-2">
                        { // @ts-expect-error Esto se va a cambiar en el futuro
                        osat.scale.map((scaleItem, idx) => 
                          scaleItem.description && (
                              <div key={idx} className="flex-1 items-center min-w-[170px]">
                                <CardDescription className="text-center">{scaleItem.description}</CardDescription> 
                              </div>
                          )
                        )}
                      </div>
                    </div>
                    <ScrollBar orientation="horizontal" />
                  </ScrollArea>
                </React.Fragment>
              ))}
            </div>

            
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[120px] sm:w-[200px]"></TableHead>
                  <TableHead className=""></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                  <TableRow>
                    <TableCell wrap={true} className="font-semibold">Comentario del residente</TableCell>
                    <TableCell wrap={true}>{record.respondentComment || <p className="text-muted-foreground">Sin comentarios</p>}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell wrap={true} className="font-semibold">Feedback</TableCell>
                    <TableCell wrap={true}>{record.feedback ? record.feedback : <p className="text-muted-foreground">Sin Feedback</p>}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell wrap={true} className="font-semibold">Juicio global residente</TableCell>
                    <TableCell wrap={true}>{record.respondentJudgment}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell wrap={true} className="font-semibold">Juicio global profesor</TableCell>
                    <TableCell wrap={true}>{record.status === RecordStatus.CORRECTED ? record.reviewerJudgment : ""}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell wrap={true} className="font-semibold">Escala resumen</TableCell>
                    <TableCell wrap={true} className="flex flex-row items-start">
                      {record.status === RecordStatus.CORRECTED ?
                        <div className="font-semibold mr-4 flex">{record.summaryScale}
                        <p className="text-muted-foreground font-normal ml-2">({sumaryScalesList.find(item => item.value === record.summaryScale)?.label})</p>
                        </div>: ""
                      }
                    </TableCell>
                  </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    );
  }