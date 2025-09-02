import { Record} from "@/models/Record";
import { User, IUser } from "@/models/User";
import { Area, IArea } from "@/models/Area";
import { Resident, IResident } from "@/models/Resident";
import { Teacher, ITeacher } from "@/models/Teacher";
import { Surgery, ISurgery } from "@/models/Surgery";
import mongoose from "mongoose";

describe("Modelo Record", () => {
let testUser: IUser & mongoose.Document;
let testArea: IArea & mongoose.Document;
let testResident: IResident & mongoose.Document;
let testTeacher: ITeacher & mongoose.Document;
let testSurgery: ISurgery & mongoose.Document;

  beforeEach(async () => {
    testUser = await User.create({
      name: "Estudiante Test",
      email: "test@hospital.com",
      rut: "12345678-9"
    });

    testArea = await Area.create({
      name: "Cirugía General",
      description: "Área de cirugía general"
    });

    testResident = await Resident.create({
      user: testUser._id,
      area: testArea._id
    });

    const teacherUser = await User.create({
      name: "Dr. Profesor",
      email: "profesor@hospital.com",
      rut: "98765432-1"
    });

    testTeacher = await Teacher.create({
      user: teacherUser._id,
      area: testArea._id
    });

    testSurgery = await Surgery.create({
      name: "Apendicectomía",
      area: testArea._id,
      steps: ["Incisión", "Disección", "Ligadura"],
      osats: [
        {
          item: "Técnica quirúrgica",
          scale: [
            { punctuation: "1", description: "Deficiente" },
            { punctuation: "5", description: "Excelente" }
          ]
        }
      ]
    });
  });

  describe("Creación de registros", () => {
    it("debería crear y guardar un registro exitosamente", async () => {
      const record = new Record({
        patientId: "11111111-1",
        date: new Date("2024-03-15"),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 3,
        steps: [
          {
            name: "Incisión",
            residentDone: true,
            teacherDone: true,
            score: "a"
          },
          {
            name: "Disección",
            residentDone: false,
            teacherDone: true,
            score: "b"
          }
        ],
        osats: [
          {
            item: "Técnica quirúrgica",
            scale: [
              { punctuation: 1, description: "Deficiente" },
              { punctuation: 5, description: "Excelente" }
            ],
            obtained: 4
          }
        ],
        residentJudgment: 4,
        teacherJudgment: 5,
        summaryScale: "A",
        residentComment: "Cirugía realizada sin complicaciones",
        feedback: "Excelente desempeño del residente"
      });
      const savedRecord = await record.save();

      expect(savedRecord._id).toBeDefined();
      expect(savedRecord.patientId).toBe("11111111-1");
      expect(savedRecord.resident.toString()).toBe(testResident._id.toString());
      expect(savedRecord.teacher.toString()).toBe(testTeacher._id.toString());
      expect(savedRecord.surgery.toString()).toBe(testSurgery._id.toString());
      expect(savedRecord.residentsYear).toBe(3);
      expect(savedRecord.status).toBe("uncompleted");
      expect(savedRecord.steps).toHaveLength(2);
      expect(savedRecord.osats).toHaveLength(1);
      expect(savedRecord.deleted).toBe(false);
      expect(savedRecord.createdAt).toBeDefined();
      expect(savedRecord.updatedAt).toBeDefined();
    });

    it("debería crear un registro con campos mínimos", async () => {
      const record = new Record({
        patientId: "22222222-2",
        date: new Date("2024-03-16"),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 2,
        steps: [],
        osats: []
      });
      const savedRecord = await record.save();

      expect(savedRecord._id).toBeDefined();
      expect(savedRecord.patientId).toBe("22222222-2");
      expect(savedRecord.status).toBe("uncompleted");
      expect(savedRecord.residentJudgment).toBe(0);
      expect(savedRecord.teacherJudgment).toBe(0);
      expect(savedRecord.summaryScale).toBe("A");
    });

    it("debería crear un registro con diferentes estados", async () => {
      const statuses = ["pending", "corrected", "reviewed", "canceled"] as const;
      
      for (const status of statuses) {
        const record = new Record({
          patientId: `${status}-patient`,
          date: new Date(),
          resident: testResident._id,
          teacher: testTeacher._id,
          surgery: testSurgery._id,
          residentsYear: 1,
          status: status,
          steps: [],
          osats: []
        });
        const savedRecord = await record.save();

        expect(savedRecord.status).toBe(status);
      }
    });
  });

  describe("Validaciones de campos requeridos", () => {
    it("debería fallar cuando falta el ID del paciente", async () => {
      const record = new Record({
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        steps: [],
        osats: []
      });
      
      await expect(record.save()).rejects.toThrow();
    });

    it("debería fallar cuando falta la fecha", async () => {
      const record = new Record({
        patientId: "33333333-3",
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        steps: [],
        osats: []
      });
      
      await expect(record.save()).rejects.toThrow();
    });

    it("debería fallar cuando falta el residente", async () => {
      const record = new Record({
        patientId: "44444444-4",
        date: new Date(),
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        steps: [],
        osats: []
      });
      
      await expect(record.save()).rejects.toThrow();
    });

    it("debería fallar cuando falta el profesor", async () => {
      const record = new Record({
        patientId: "55555555-5",
        date: new Date(),
        resident: testResident._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        steps: [],
        osats: []
      });
      
      await expect(record.save()).rejects.toThrow();
    });

    it("debería fallar cuando falta la cirugía", async () => {
      const record = new Record({
        patientId: "66666666-6",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        residentsYear: 1,
        steps: [],
        osats: []
      });
      
      await expect(record.save()).rejects.toThrow();
    });

    it("debería fallar cuando falta el año de residencia", async () => {
      const record = new Record({
        patientId: "77777777-7",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        steps: [],
        osats: []
      });
      
      await expect(record.save()).rejects.toThrow();
    });
  });

  describe("Validaciones de enums", () => {
    it("debería validar valores de status", async () => {
      const record = new Record({
        patientId: "88888888-8",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        status: "invalid-status",
        steps: [],
        osats: []
      });
      
      await expect(record.save()).rejects.toThrow();
    });

    it("debería validar valores de score en steps", async () => {
      const record = new Record({
        patientId: "99999999-9",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        steps: [
          {
            name: "Paso inválido",
            residentDone: false,
            teacherDone: false,
            score: "invalid"
          }
        ],
        osats: []
      });
      
      await expect(record.save()).rejects.toThrow();
    });

    it("debería validar valores de summaryScale", async () => {
      const record = new Record({
        patientId: "00000000-0",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        summaryScale: "Z",
        steps: [],
        osats: []
      });
      
      await expect(record.save()).rejects.toThrow();
    });
  });

  describe("Validaciones de trim", () => {
    it("debería recortar espacios en blanco de campos de texto", async () => {
      const record = new Record({
        patientId: "  12345678-9  ",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        residentComment: "  Comentario del residente  ",
        feedback: "  Retroalimentación del profesor  ",
        steps: [
          {
            name: "  Paso con espacios  ",
            residentDone: false,
            teacherDone: false,
            score: "a"
          }
        ],
        osats: [
          {
            item: "  Item con espacios  ",
            scale: [
              { punctuation: 1, description: "  Descripción con espacios  " }
            ],
            obtained: 1
          }
        ]
      });
      const savedRecord = await record.save();

      expect(savedRecord.patientId).toBe("12345678-9");
      expect(savedRecord.residentComment).toBe("Comentario del residente");
      expect(savedRecord.feedback).toBe("Retroalimentación del profesor");
      expect(savedRecord.steps[0].name).toBe("Paso con espacios");
      expect(savedRecord.osats[0].item).toBe("Item con espacios");
      expect(savedRecord.osats[0].scale[0].description).toBe("Descripción con espacios");
    });
  });

  describe("Manejo de arrays complejos", () => {
    it("debería manejar múltiples pasos correctamente", async () => {
      const record = new Record({
        patientId: "steps-test",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 2,
        steps: [
          { name: "Paso 1", residentDone: true, teacherDone: true, score: "a" },
          { name: "Paso 2", residentDone: false, teacherDone: true, score: "b" },
          { name: "Paso 3", residentDone: true, teacherDone: false, score: "c" },
          { name: "Paso 4", residentDone: false, teacherDone: false, score: "n/a" }
        ],
        osats: []
      });
      const savedRecord = await record.save();

      expect(savedRecord.steps).toHaveLength(4);
      expect(savedRecord.steps[0].score).toBe("a");
      expect(savedRecord.steps[1].score).toBe("b");
      expect(savedRecord.steps[2].score).toBe("c");
      expect(savedRecord.steps[3].score).toBe("n/a");
    });

    it("debería manejar múltiples OSATs correctamente", async () => {
      const record = new Record({
        patientId: "osats-test",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 3,
        steps: [],
        osats: [
          {
            item: "Conocimiento anatómico",
            scale: [
              { punctuation: 1, description: "Deficiente" },
              { punctuation: 3, description: "Regular" },
              { punctuation: 5, description: "Excelente" }
            ],
            obtained: 4
          },
          {
            item: "Destreza técnica",
            scale: [
              { punctuation: 1 },
              { punctuation: 2 },
              { punctuation: 3 }
            ],
            obtained: 2
          }
        ]
      });
      const savedRecord = await record.save();

      expect(savedRecord.osats).toHaveLength(2);
      expect(savedRecord.osats[0].obtained).toBe(4);
      expect(savedRecord.osats[1].obtained).toBe(2);
      expect(savedRecord.osats[0].scale).toHaveLength(3);
      expect(savedRecord.osats[1].scale).toHaveLength(3);
    });
  });

  describe("Relaciones con otros modelos", () => {
    it("debería poder poblar todas las relaciones", async () => {
      const record = await Record.create({
        patientId: "populate-test",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        steps: [],
        osats: []
      });

      const populatedRecord = await Record.findById(record._id)
        .populate('resident')
        .populate('teacher')
        .populate('surgery');

      expect(populatedRecord?.resident).toBeDefined();
      expect(populatedRecord?.teacher).toBeDefined();
      expect(populatedRecord?.surgery).toBeDefined();
    });

    it("debería poder poblar relaciones anidadas", async () => {
      const record = await Record.create({
        patientId: "nested-populate-test",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        steps: [],
        osats: []
      });

      const populatedRecord = await Record.findById(record._id)
        .populate({
          path: 'resident',
          populate: { path: 'user' }
        })
        .populate({
          path: 'teacher',
          populate: { path: 'user' }
        })
        .populate('surgery');

      expect(populatedRecord?.resident).toBeDefined();
      expect(populatedRecord?.resident.user).toBeDefined();
      expect(populatedRecord?.teacher).toBeDefined();
      expect(populatedRecord?.teacher.user).toBeDefined();
    });
  });

  describe("Actualización de registros", () => {
    it("debería actualizar el timestamp updatedAt al modificar", async () => {
      const record = await Record.create({
        patientId: "update-test",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        status: "pending",
        steps: [],
        osats: []
      });
      const originalUpdatedAt = record.updatedAt;

      await new Promise(resolve => setTimeout(resolve, 10));

      record.status = "reviewed";
      record.teacherJudgment = 5;
      const updatedRecord = await record.save();

      expect(updatedRecord.status).toBe("reviewed");
      expect(updatedRecord.teacherJudgment).toBe(5);
      expect(updatedRecord.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });

    it("debería poder modificar pasos dinámicamente", async () => {
      const record = await Record.create({
        patientId: "modify-steps",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        steps: [
          { name: "Paso inicial", residentDone: false, teacherDone: false, score: "a" }
        ],
        osats: []
      });

      record.steps.push({
        name: "Nuevo paso",
        residentDone: true,
        teacherDone: true,
        score: "b"
      });
      record.steps[0].residentDone = true;
      const updatedRecord = await record.save();

      expect(updatedRecord.steps).toHaveLength(2);
      expect(updatedRecord.steps[0].residentDone).toBe(true);
      expect(updatedRecord.steps[1].name).toBe("Nuevo paso");
    });

    it("debería poder marcar un registro como eliminado", async () => {
      const record = await Record.create({
        patientId: "delete-test",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        steps: [],
        osats: []
      });

      record.deleted = true;
      const deletedRecord = await record.save();

      expect(deletedRecord.deleted).toBe(true);
    });
  });

  describe("Búsqueda de registros", () => {
    beforeEach(async () => {
      await Record.create([
        {
          patientId: "search-1",
          date: new Date("2024-01-15"),
          resident: testResident._id,
          teacher: testTeacher._id,
          surgery: testSurgery._id,
          residentsYear: 1,
          status: "pending",
          steps: [],
          osats: [],
          deleted: false
        },
        {
          patientId: "search-2",
          date: new Date("2024-02-15"),
          resident: testResident._id,
          teacher: testTeacher._id,
          surgery: testSurgery._id,
          residentsYear: 2,
          status: "reviewed",
          steps: [],
          osats: [],
          deleted: false
        },
        {
          patientId: "search-3",
          date: new Date("2024-03-15"),
          resident: testResident._id,
          teacher: testTeacher._id,
          surgery: testSurgery._id,
          residentsYear: 1,
          status: "canceled",
          steps: [],
          osats: [],
          deleted: true
        }
      ]);
    });

    it("debería encontrar todos los registros activos", async () => {
      const activeRecords = await Record.find({ deleted: { $ne: true } });
      
      expect(activeRecords).toHaveLength(2);
    });

    it("debería encontrar registros por estado", async () => {
      const pendingRecords = await Record.find({ 
        status: "pending",
        deleted: { $ne: true }
      });
      
      expect(pendingRecords).toHaveLength(1);
      expect(pendingRecords[0].patientId).toBe("search-1");
    });

    it("debería encontrar registros por residente", async () => {
      const residentRecords = await Record.find({ 
        resident: testResident._id,
        deleted: { $ne: true }
      });
      
      expect(residentRecords).toHaveLength(2);
    });

    it("debería encontrar registros por año de residencia", async () => {
      const firstYearRecords = await Record.find({ 
        residentsYear: 1,
        deleted: { $ne: true }
      });
      
      expect(firstYearRecords).toHaveLength(1);
      expect(firstYearRecords[0].patientId).toBe("search-1");
    });

    it("debería buscar registros por rango de fechas", async () => {
      const startDate = new Date("2024-01-01");
      const endDate = new Date("2024-02-28");
      
      const recordsInRange = await Record.find({ 
        date: { $gte: startDate, $lte: endDate },
        deleted: { $ne: true }
      });
      
      expect(recordsInRange).toHaveLength(2);
    });
  });

  describe("Validaciones de ObjectId", () => {
    it("debería generar un ObjectId válido", async () => {
      const record = await Record.create({
        patientId: "objectid-test",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        steps: [],
        osats: []
      });

      expect(mongoose.Types.ObjectId.isValid(record._id)).toBe(true);
      expect(record._id).toBeInstanceOf(mongoose.Types.ObjectId);
    });

    it("debería validar que todas las referencias sean ObjectIds válidos", async () => {
      const record = await Record.create({
        patientId: "references-test",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        steps: [],
        osats: []
      });

      expect(mongoose.Types.ObjectId.isValid(record.resident)).toBe(true);
      expect(mongoose.Types.ObjectId.isValid(record.teacher)).toBe(true);
      expect(mongoose.Types.ObjectId.isValid(record.surgery)).toBe(true);
    });
  });

  describe("Campos por defecto", () => {
    it("debería tener valores por defecto correctos", async () => {
      const record = await Record.create({
        patientId: "defaults-test",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        steps: [],
        osats: []
      });

      expect(record.status).toBe("uncompleted");
      expect(record.residentJudgment).toBe(0);
      expect(record.teacherJudgment).toBe(0);
      expect(record.summaryScale).toBe("A");
      expect(record.deleted).toBe(false);
    });

    it("debería permitir sobrescribir valores por defecto", async () => {
      const record = await Record.create({
        patientId: "override-test",
        date: new Date(),
        resident: testResident._id,
        teacher: testTeacher._id,
        surgery: testSurgery._id,
        residentsYear: 1,
        status: "reviewed",
        residentJudgment: 4,
        teacherJudgment: 5,
        summaryScale: "B",
        deleted: true,
        steps: [],
        osats: []
      });

      expect(record.status).toBe("reviewed");
      expect(record.residentJudgment).toBe(4);
      expect(record.teacherJudgment).toBe(5);
      expect(record.summaryScale).toBe("B");
      expect(record.deleted).toBe(true);
    });
  });
});
