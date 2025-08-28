import { Surgery } from "@/models/Surgery";
import { Area, IArea } from "@/models/Area";
import mongoose from "mongoose";

describe("Modelo Surgery", () => {
  let testArea: IArea & mongoose.Document;

  beforeEach(async () => {
    testArea = await Area.create({
      name: "Cirugía General",
      description: "Área de cirugía general y laparoscópica"
    });
  });

  describe("Creación de cirugías", () => {
    it("debería crear y guardar una cirugía exitosamente", async () => {
      const surgery = new Surgery({
        name: "Apendicectomía",
        description: "Extirpación del apéndice",
        area: testArea._id,
        steps: ["Incisión", "Disección", "Ligadura", "Extirpación", "Cierre"],
        osats: [
          {
            item: "Técnica quirúrgica",
            scale: [
              { punctuation: "1", description: "Deficiente" },
              { punctuation: "2", description: "Regular" },
              { punctuation: "3", description: "Bueno" },
              { punctuation: "4", description: "Muy bueno" },
              { punctuation: "5", description: "Excelente" }
            ]
          }
        ]
      });
      const savedSurgery = await surgery.save();

      expect(savedSurgery._id).toBeDefined();
      expect(savedSurgery.name).toBe("Apendicectomía");
      expect(savedSurgery.description).toBe("Extirpación del apéndice");
      expect(savedSurgery.area.toString()).toBe(testArea._id.toString());
      expect(savedSurgery.steps).toHaveLength(5);
      expect(savedSurgery.osats).toHaveLength(1);
      expect(savedSurgery.deleted).toBe(false);
      expect(savedSurgery.createdAt).toBeDefined();
      expect(savedSurgery.updatedAt).toBeDefined();
    });

    it("debería crear una cirugía con campos mínimos", async () => {
      const surgery = new Surgery({
        name: "Colecistectomía",
        area: testArea._id,
        steps: ["Preparación", "Cirugía", "Cierre"],
        osats: []
      });
      const savedSurgery = await surgery.save();

      expect(savedSurgery._id).toBeDefined();
      expect(savedSurgery.name).toBe("Colecistectomía");
      expect(savedSurgery.description).toBeUndefined();
      expect(savedSurgery.steps).toHaveLength(3);
      expect(savedSurgery.osats).toHaveLength(0);
    });

    it("debería crear una cirugía con múltiples OSATs", async () => {
      const surgery = new Surgery({
        name: "Hernioplastía",
        area: testArea._id,
        steps: ["Incisión", "Reparación", "Cierre"],
        osats: [
          {
            item: "Técnica quirúrgica",
            scale: [
              { punctuation: "1", description: "Deficiente" },
              { punctuation: "5", description: "Excelente" }
            ]
          },
          {
            item: "Manejo de instrumental",
            scale: [
              { punctuation: "1" },
              { punctuation: "3" },
              { punctuation: "5" }
            ]
          }
        ]
      });
      const savedSurgery = await surgery.save();

      expect(savedSurgery.osats).toHaveLength(2);
      expect(savedSurgery.osats[0].item).toBe("Técnica quirúrgica");
      expect(savedSurgery.osats[1].item).toBe("Manejo de instrumental");
      expect(savedSurgery.osats[0].scale).toHaveLength(2);
      expect(savedSurgery.osats[1].scale).toHaveLength(3);
    });
  });

  describe("Validaciones de campos requeridos", () => {
    it("debería fallar cuando falta el nombre", async () => {
      const surgery = new Surgery({
        area: testArea._id,
        steps: ["Paso 1"],
        osats: []
      });
      
      await expect(surgery.save()).rejects.toThrow();
    });

    it("debería fallar cuando falta el área", async () => {
      const surgery = new Surgery({
        name: "Cirugía sin área",
        steps: ["Paso 1"],
        osats: []
      });
      
      await expect(surgery.save()).rejects.toThrow();
    });

    it("debería fallar con ObjectId inválido para área", async () => {
      const surgery = new Surgery({
        name: "Cirugía con área inválida",
        area: "invalid-object-id",
        steps: ["Paso 1"],
        osats: []
      });
      
      await expect(surgery.save()).rejects.toThrow();
    });
  });

  describe("Validaciones de campos con trim", () => {
    it("debería recortar espacios en blanco del nombre y descripción", async () => {
      const surgery = new Surgery({
        name: "  Laparoscopía  ",
        description: "  Cirugía mínimamente invasiva  ",
        area: testArea._id,
        steps: ["  Preparación  ", "  Cirugía  "],
        osats: [
          {
            item: "  Técnica  ",
            scale: [
              { punctuation: "1", description: "  Malo  " },
              { punctuation: "5", description: "  Excelente  " }
            ]
          }
        ]
      });
      const savedSurgery = await surgery.save();

      expect(savedSurgery.name).toBe("Laparoscopía");
      expect(savedSurgery.description).toBe("Cirugía mínimamente invasiva");
      expect(savedSurgery.steps[0]).toBe("Preparación");
      expect(savedSurgery.steps[1]).toBe("Cirugía");
      expect(savedSurgery.osats[0].item).toBe("Técnica");
      expect(savedSurgery.osats[0].scale[0].description).toBe("Malo");
      expect(savedSurgery.osats[0].scale[1].description).toBe("Excelente");
    });

    it("debería fallar cuando el nombre queda vacío después del trim", async () => {
      const surgery = new Surgery({
        name: "   ",
        area: testArea._id,
        steps: ["Paso 1"],
        osats: []
      });
      
      await expect(surgery.save()).rejects.toThrow();
    });
  });

  describe("Validaciones de arrays", () => {
    it("debería validar que los pasos no estén vacíos", async () => {
      const surgery = new Surgery({
        name: "Cirugía con paso vacío",
        area: testArea._id,
        steps: ["", "Paso válido"],
        osats: []
      });
      
      await expect(surgery.save()).rejects.toThrow();
    });

    it("debería validar estructura de OSATs", async () => {
      const surgery = new Surgery({
        name: "Cirugía con OSAT inválido",
        area: testArea._id,
        steps: ["Paso 1"],
        osats: [
          {
            item: "",  // Item vacío debería fallar
            scale: [{ punctuation: "1" }]
          }
        ]
      });
      
      await expect(surgery.save()).rejects.toThrow();
    });

    it("debería validar que la escala de OSATs tenga puntuación", async () => {
      const surgery = new Surgery({
        name: "Cirugía con escala inválida",
        area: testArea._id,
        steps: ["Paso 1"],
        osats: [
          {
            item: "Técnica",
            scale: [
              { punctuation: "" }  // Puntuación vacía debería fallar
            ]
          }
        ]
      });
      
      await expect(surgery.save()).rejects.toThrow();
    });
  });

  describe("Relaciones con otros modelos", () => {
    it("debería poder poblar la información del área", async () => {
      const surgery = await Surgery.create({
        name: "Cirugía de prueba",
        area: testArea._id,
        steps: ["Paso 1"],
        osats: []
      });

      const populatedSurgery = await Surgery.findById(surgery._id).populate('area');
      
      expect(populatedSurgery?.area).toBeDefined();
      expect(populatedSurgery?.area.name).toBe("Cirugía General");
      expect(populatedSurgery?.area.description).toBe("Área de cirugía general y laparoscópica");
    });

    it("debería mantener la referencia correcta al área", async () => {
      const surgery = await Surgery.create({
        name: "Cirugía de prueba",
        area: testArea._id,
        steps: ["Paso 1"],
        osats: []
      });

      expect(surgery.area.toString()).toBe(testArea._id.toString());
      expect(mongoose.Types.ObjectId.isValid(surgery.area)).toBe(true);
    });
  });

  describe("Actualización de cirugías", () => {
    it("debería actualizar el timestamp updatedAt al modificar", async () => {
      const surgery = await Surgery.create({
        name: "Cirugía original",
        area: testArea._id,
        steps: ["Paso original"],
        osats: []
      });
      const originalUpdatedAt = surgery.updatedAt;

      await new Promise(resolve => setTimeout(resolve, 10));

      surgery.name = "Cirugía actualizada";
      surgery.steps.push("Nuevo paso");
      const updatedSurgery = await surgery.save();

      expect(updatedSurgery.name).toBe("Cirugía actualizada");
      expect(updatedSurgery.steps).toHaveLength(2);
      expect(updatedSurgery.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });

    it("debería poder agregar y modificar pasos", async () => {
      const surgery = await Surgery.create({
        name: "Cirugía para modificar",
        area: testArea._id,
        steps: ["Paso 1", "Paso 2"],
        osats: []
      });

      surgery.steps.push("Paso 3");
      surgery.steps[0] = "Paso 1 modificado";
      const updatedSurgery = await surgery.save();

      expect(updatedSurgery.steps).toHaveLength(3);
      expect(updatedSurgery.steps[0]).toBe("Paso 1 modificado");
      expect(updatedSurgery.steps[2]).toBe("Paso 3");
    });

    it("debería poder modificar OSATs", async () => {
      const surgery = await Surgery.create({
        name: "Cirugía con OSATs",
        area: testArea._id,
        steps: ["Paso 1"],
        osats: [
          {
            item: "Técnica original",
            scale: [{ punctuation: "1" }]
          }
        ]
      });

      surgery.osats[0].item = "Técnica modificada";
      surgery.osats[0].scale.push({ punctuation: "5", description: "Excelente" });
      const updatedSurgery = await surgery.save();

      expect(updatedSurgery.osats[0].item).toBe("Técnica modificada");
      expect(updatedSurgery.osats[0].scale).toHaveLength(2);
      expect(updatedSurgery.osats[0].scale[1].description).toBe("Excelente");
    });

    it("debería poder marcar una cirugía como eliminada", async () => {
      const surgery = await Surgery.create({
        name: "Cirugía a eliminar",
        area: testArea._id,
        steps: ["Paso 1"],
        osats: []
      });

      surgery.deleted = true;
      const deletedSurgery = await surgery.save();

      expect(deletedSurgery.deleted).toBe(true);
    });
  });

  describe("Búsqueda de cirugías", () => {
    let area2: mongoose.Document;

    beforeEach(async () => {
      area2 = await Area.create({
        name: "Traumatología",
        description: "Área de traumatología"
      });

      await Surgery.create([
        {
          name: "Apendicectomía",
          area: testArea._id,
          steps: ["Paso 1"],
          osats: [],
          deleted: false
        },
        {
          name: "Colecistectomía",
          area: testArea._id,
          steps: ["Paso 1"],
          osats: [],
          deleted: false
        },
        {
          name: "Osteosíntesis",
          area: area2._id,
          steps: ["Paso 1"],
          osats: [],
          deleted: true
        }
      ]);
    });

    it("debería encontrar todas las cirugías activas", async () => {
      const activeSurgeries = await Surgery.find({ deleted: { $ne: true } });
      
      expect(activeSurgeries).toHaveLength(2);
      expect(activeSurgeries.map(s => s.name)).toEqual(
        expect.arrayContaining(["Apendicectomía", "Colecistectomía"])
      );
    });

    it("debería encontrar cirugías por área", async () => {
      const surgeriesInArea = await Surgery.find({ 
        area: testArea._id,
        deleted: { $ne: true }
      });
      
      expect(surgeriesInArea).toHaveLength(2);
    });

    it("debería encontrar cirugía por nombre", async () => {
      const surgery = await Surgery.findOne({ name: "Apendicectomía" });
      
      expect(surgery).toBeDefined();
      expect(surgery?.name).toBe("Apendicectomía");
    });

    it("debería buscar cirugías con población del área", async () => {
      const surgeries = await Surgery.find({ deleted: { $ne: true } })
        .populate('area', 'name description');

      expect(surgeries).toHaveLength(2);
      surgeries.forEach(surgery => {
        expect(surgery.area).toBeDefined();
        expect(surgery.area.name).toBeDefined();
      });
    });

    it("debería contar cirugías por área", async () => {
      const count = await Surgery.countDocuments({ 
        area: testArea._id,
        deleted: { $ne: true }
      });
      
      expect(count).toBe(2);
    });
  });

  describe("Validaciones de ObjectId", () => {
    it("debería generar un ObjectId válido", async () => {
      const surgery = await Surgery.create({
        name: "Test ObjectId",
        area: testArea._id,
        steps: ["Paso 1"],
        osats: []
      });

      expect(mongoose.Types.ObjectId.isValid(surgery._id)).toBe(true);
      expect(surgery._id).toBeInstanceOf(mongoose.Types.ObjectId);
    });

    it("debería validar que la referencia al área sea un ObjectId válido", async () => {
      const surgery = await Surgery.create({
        name: "Test Referencias",
        area: testArea._id,
        steps: ["Paso 1"],
        osats: []
      });

      expect(mongoose.Types.ObjectId.isValid(surgery.area)).toBe(true);
    });
  });

  describe("Campos por defecto", () => {
    it("debería tener valores por defecto correctos", async () => {
      const surgery = await Surgery.create({
        name: "Test Defaults",
        area: testArea._id,
        steps: ["Paso 1"],
        osats: []
      });

      expect(surgery.deleted).toBe(false);
    });

    it("debería permitir sobrescribir valores por defecto", async () => {
      const surgery = await Surgery.create({
        name: "Test Override",
        area: testArea._id,
        steps: ["Paso 1"],
        osats: [],
        deleted: true
      });

      expect(surgery.deleted).toBe(true);
    });
  });

  describe("Casos de uso específicos", () => {
    it("debería poder crear cirugía con escala OSAT compleja", async () => {
      const surgery = await Surgery.create({
        name: "Cirugía compleja",
        area: testArea._id,
        steps: ["Preparación", "Incisión", "Procedimiento", "Cierre"],
        osats: [
          {
            item: "Conocimiento de anatomía",
            scale: [
              { punctuation: "1", description: "No demuestra conocimiento" },
              { punctuation: "2", description: "Conocimiento limitado" },
              { punctuation: "3", description: "Conocimiento adecuado" },
              { punctuation: "4", description: "Buen conocimiento" },
              { punctuation: "5", description: "Conocimiento excelente" }
            ]
          },
          {
            item: "Destreza técnica",
            scale: [
              { punctuation: "1", description: "Requiere ayuda constante" },
              { punctuation: "3", description: "Requiere ayuda ocasional" },
              { punctuation: "5", description: "Independiente" }
            ]
          }
        ]
      });

      expect(surgery.osats).toHaveLength(2);
      expect(surgery.osats[0].scale).toHaveLength(5);
      expect(surgery.osats[1].scale).toHaveLength(3);
      expect(surgery.steps).toHaveLength(4);
    });
  });
});
