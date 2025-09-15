import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
  } from "@/src/components/ui/card";
import { RecordPopulated } from "@/src/types/record";
import { format } from "date-fns";

export default function RecordCard({ record } : { record: RecordPopulated}) {

    return (
        <Card className="relative py-4 sm:py-6">
            <CardHeader className="relative px-2 sm:px-6">
                    <CardTitle className="w-5/6">{record.surgery.name || "Sin cirugía"}</CardTitle>
                    <div className="absolute right-0 top-0 text-right pr-2 sm:pr-4 pt-2 sm:pt-0">
                        <CardDescription>{format(new Date(record.date), "dd/MM/yy")}</CardDescription>
                        <CardDescription>{format(new Date(record.date), "HH:mm")}</CardDescription>
                    </div>
            </CardHeader>
            <CardContent>
                <span className="font-medium">Profesor</span>: {record.reviewer.name}
                <span className="font-medium">Residente</span>: {record.respondent.name}
            </CardContent>
        </Card>
  );
}
