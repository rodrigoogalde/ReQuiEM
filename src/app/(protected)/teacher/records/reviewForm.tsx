"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useFieldArray } from "react-hook-form"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/src/components/ui/button"
import { Checkbox } from "@/src/components/ui/checkbox"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/src/components/ui/form"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger } from "@/src/components/ui/select"
import { Label } from "@radix-ui/react-label"
import { RadioGroup, RadioGroupItem } from "@/src/components/ui/radio-group"
import { Slider } from "@/src/components/ui/slider"
import { Textarea } from "@/src/components/ui/textarea"
import { reviewRecord } from "@/src/actions/record/review"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { RecordPopulated } from "@/src/types/record"

const reviewRecordSchema = z.object({
  steps: z.array(
    z.object({
      name: z.string(),
      teacherDone: z.boolean(),
      score: z.enum(['a', 'b', 'c', 'n/a']).optional()
    })
  ),
  osats: z.array(
    z.object({
      item: z.string(),
      obtained: z.number().min(0),
    })
  ),
  reviewerJudgment: z.number(),
  summaryScale: z.string(),
  feedback: z.string(),
});

export const sumaryScalesList = [
  { value: 'A', label: 'Competente para asistir adecuadamente' },
  { value: 'B', label: 'Competente para desarrollar la operación bajo estricta supervision' },
  { value: 'C', label: 'Competente para desarrollar la operación bajo supervision limitada' },
  { value: 'D', label: 'Competente para desarrollar la operación sin supeervision' },
  { value: 'E', label: 'Competente para supervisar y enseñar operación' },
];

export const scoreList = {
  'a': 'No realizado',
  'b': 'Realizado parcialmente, requiere corrección',
  'c': 'Realizado completo de forma independiente',
  'n/a': 'No aplica'
}

export function ReviewRecordForm({record} : {record: RecordPopulated}) {
  const router = useRouter()
  const [scores, setScores] = useState<string[]>(Array(record.steps.length).fill('a'))
  
  const form = useForm<z.infer<typeof reviewRecordSchema>>({
    resolver: zodResolver(reviewRecordSchema),
    defaultValues: {
      steps: record.steps.map((s) => ({
        // @ts-expect-error Se van a resolver los pasos
        name: s.name,
        // @ts-expect-error Se van a resolver los pasos
        teacherDone: s.teacherDone,
        score: 'a',
      })),
      osats: record.osats.map((o) => ({
        // @ts-expect-error Se van a resolver los pasos
        item: o.item,
        // @ts-expect-error Se van a resolver los pasos
        obtained: o.obtained || 1,
      })),
      reviewerJudgment: record.reviewerJudgment || 5,
      summaryScale: record.summaryScale || 'A',
      feedback: record.feedback || '',
    },
  })

  const { fields: stepFields } = useFieldArray({
    control: form.control,
    name: "steps",
  });

  const { fields: osatFields } = useFieldArray({
    control: form.control,
    name: "osats",
  });

  const handleValueChange = (value: string, index: number) => {
    setScores((prev) => {
      const newScores = [...prev];
      newScores[index] = value;
      return newScores;
    });
  }

  async function onSubmit(data: z.infer<typeof reviewRecordSchema>) {
    const formData = new FormData()
    
    formData.append('recordId', record.id)
    
    data.steps.forEach((step, index) => {
      formData.append(`steps.${index}.name`, step.name)
      formData.append(`steps.${index}.teacherDone`, String(step.teacherDone))
      formData.append(`steps.${index}.score`, scores[index])
    })

    data.osats.forEach((osat, index) => {
      formData.append(`osats.${index}.item`, osat.item)
      formData.append(`osats.${index}.obtained`, String(osat.obtained))
    })

    formData.append('reviewerJudgment', String(data.reviewerJudgment))
    formData.append('summaryScale', data.summaryScale)
    formData.append('feedback', data.feedback)

    try {

      await reviewRecord(formData);
      toast.success("Registro completado correctamente")
      router.push(`/teacher/records/${record.id}`)
    } catch (error) {
      console.log("Error al completar el registro:", error)
      toast.error("Error al completar el registro")
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 py-8 flex flex-col">
        <div className="flex flex-row mt-4">
          <div className="mr-4 font-semibold flex flex-col">
            <Label>Cirugía:</Label>
            <Label>Residente:</Label>
            <Label>Paciente:</Label>
            <Label>Fecha:</Label>
          </div>
          <div className="flex flex-col">
            <Label>{record.surgery.name}</Label>
            <Label>{record.respondent.name}</Label>
            <Label>{record.patientId}</Label>
            <Label>{format(record.date, "d '/' MMM '/' yyyy ' a las ' HH:mm", { locale: es })}</Label>
          </div>
        </div>

        <FormLabel className="text-lg font-semibold mt-4">Pasos Realizados por el Residente</FormLabel>
        <div className="flex flex-col space-y-6 relative mt-0">
          <div className="h-23/24 w-px border border-primary bg-primary absolute ml-[5px] top-31/64 -translate-y-1/2 z-0"></div>
          {stepFields.map((field, index) => (
            <FormField
              key={field.id}
              control={form.control}
              name={`steps.${index}.teacherDone`}
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-2 space-y-0 rounded-md">

                  <FormControl>
                    {/* <div className="border h-3  p-0"> */}
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={value => {
                          field.onChange(value);
                          if (value === true) handleValueChange("c", index)
                          else if (value === false) handleValueChange("a", index)
                        }}
                        className="min-w-3 w-3 h-3 rounded-lg bg-background border border-primary-foreground outline-2 outline-primary z-10"
                        check={false}
                      />
                    {/* </div> */}
                  </FormControl>
                  <Select onValueChange={value => handleValueChange(value, index)} disabled={!field.value}>
                    <SelectTrigger className="min-w-[30px] max-h-[30px] p-0 -mt-2 flex justify-center items-center" arrow={false}>
                      <span>{scores[index] || "a"}</span>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="a" disabled={field.value}>a <div className="w-px h-5 bg-gray-300"/>{scoreList['a']}</SelectItem>
                        <SelectItem value="b">b <div className="w-px h-5 bg-gray-300"/>{scoreList['b']}</SelectItem>
                        <SelectItem value="c">c <div className="w-px h-5 bg-gray-300"/>{scoreList['c']}</SelectItem>
                        <SelectItem value="n/a">n/a<div className="w-px h-5 bg-gray-300"/>{scoreList['n/a']}</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {/* @ts-expect-error Se van a resolver los pasos */}
                  <FormLabel>{record.steps[index].name}</FormLabel>
                  <FormMessage className="text-xs"/>
                </FormItem>
              )}
            />
          ))}
        </div>

        <FormLabel className="text-lg font-semibold mt-4">OSATS</FormLabel>
        <div className="flex flex-col space-y-6 relative mt-0">
          {osatFields.map((field, index) => (
            <FormField
              key={field.id}
              control={form.control}
              name={`osats.${index}.obtained`}
              render={({ field }) => (
              <FormItem className="flex flex-col items-start space-x-3 space-y-0 rounded-md">
                {/* @ts-expect-error Se van a resolver los pasos */}
                <FormLabel className="text-sm mb-2">{record.osats[index].item}</FormLabel>
                <FormControl>
                  <Slider
                    // @ts-expect-error Se van a resolver los pasos
                    max={Math.max(...record.osats[index].scale.map(s => s.punctuation))}
                    // @ts-expect-error Se van a resolver los pasos
                    min={Math.min(...record.osats[index].scale.map(s => s.punctuation))}
                    step={1}
                    // @ts-expect-error Se van a resolver los pasos
                    labels={record.osats[index].scale.map(s => s.description?.toString() || '')}
                    defaultValue={[field.value]}
                    onValueChange={(vals) => {
                      field.onChange(vals[0]);
                    }}
                      
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
              )}
            />
          ))}
        </div>

        <FormField
          control={form.control}
          name="reviewerJudgment"
          render={({ field }) => (
          <FormItem className="flex flex-col items-start space-x-3 space-y-0 rounded-md">
            <FormLabel className="text-lg font-semibold mb-2 mt-4">Juicio Global</FormLabel>
            <FormDescription className="mb-2">Califica cómo crees que fue el desempeño del residente considerando su año de residencia y conocimientos actuales</FormDescription>
            <FormControl>
              <Slider
                max={10}
                min={4}
                step={1}
                labels={[
                  "Bajo espectativas",
                  "Acuerdo a espectativas",
                  "Sobre espectativas"
                ]}
                defaultValue={[field.value]}
                onValueChange={(vals) => {
                  field.onChange(vals[0]);
                }}
                  
              />
            </FormControl>
            <FormMessage />
          </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="summaryScale"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel className="text-lg font-semibold mb-2 mt-4">Escala Resumen</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col space-y-1"
                >
                  {sumaryScalesList.map((scale) => (
                    <FormItem key={scale.value} className="flex items-start space-x-3 space-y-0">
                      <FormControl>
                        <RadioGroupItem value={scale.value} className="border-primary/70" />
                      </FormControl>
                      <FormLabel className="font-normal flex items-start">
                        <p className="font-bold mr-1">{scale.value}</p>
                        <p className="">{scale.label}</p>  
                      </FormLabel>
                    </FormItem>
                  ))}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="feedback"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-lg font-semibold mb-2 mt-4">Feedback</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Escribe un comentario..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <Button type="submit" className="ml-auto w-1/2" isLoading={form.formState.isSubmitting}>Guardar Corrección</Button>
      </form>
    </Form>
  )
}