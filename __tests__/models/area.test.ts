import { Area, IArea } from "@/models/Area";
import { IUser, User } from "@/models/User";
import { Resident } from "@/models/Resident";
import { Teacher } from "@/models/Teacher";
import mongoose from "mongoose";

describe("Modelo Area", () => {
  describe("Creación de áreas", () => {
    it("debería crear y guardar un área exitosamente", async () => {
      const area = new Area({ 
        name: "Cirugía General", 
        description: "Área de cirugía general y laparoscópica"
      });
      const savedArea = await area.save();

      expect(savedArea._id).toBeDefined();
      expect(savedArea.name).toBe("Cirugía General");
      expect(savedArea.description).toBe("Área de cirugía general y laparoscópica");
      expect(savedArea.residents).toEqual([]);
      expect(savedArea.teachers).toEqual([]);
      expect(savedArea.deleted).toBe(false);
      expect(savedArea.createdAt).toBeDefined();
      expect(savedArea.updatedAt).toBeDefined();
    });

    it("debería crear un área con solo nombre (campos mínimos)", async () => {
      const area = new Area({ name: "Cardiología" });
      const savedArea = await area.save();

      expect(savedArea._id).toBeDefined();
      expect(savedArea.name).toBe("Cardiología");
      expect(savedArea.description).toBeUndefined();
      expect(savedArea.residents).toEqual([]);
      expect(savedArea.teachers).toEqual([]);
    });

    it("debería crear un área con arrays vacíos por defecto", async () => {
      const area = new Area({ name: "Neurología" });
      const savedArea = await area.save();

      expect(Array.isArray(savedArea.residents)).toBe(true);
      expect(Array.isArray(savedArea.teachers)).toBe(true);
      expect(savedArea.residents.length).toBe(0);
      expect(savedArea.teachers.length).toBe(0);
    });
  });

  describe("Validaciones de campos", () => {
    it("debería fallar cuando falta el nombre", async () => {
      const area = new Area({ description: "Sin nombre" });
      
      await expect(area.save()).rejects.toThrow();
    });

    it("debería recortar espacios en blanco del nombre y descripción", async () => {
      const area = new Area({ 
        name: "  Traumatología  ",
        description: "  Área de traumatología y ortopedia  "
      });
      const savedArea = await area.save();

      expect(savedArea.name).toBe("Traumatología");
      expect(savedArea.description).toBe("Área de traumatología y ortopedia");
    });

    it("debería permitir nombre vacío después del trim", async () => {
      const area = new Area({ name: "   " });
      
      await expect(area.save()).rejects.toThrow();
    });
  });

  describe("Relaciones con residentes y profesores", () => {
    let testUser: IUser & mongoose.Document;
    let testArea: IArea & mongoose.Document;

    beforeEach(async () => {
      testUser = await User.create({
        name: "Dr. Test",
        email: "test@hospital.com"
      });
      
      testArea = await Area.create({
        name: "Área de Pruebas"
      });
    });

    it("debería poder agregar residentes al área", async () => {
      const resident = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });

      testArea.residents.push(resident._id);
      const updatedArea = await testArea.save();

      expect(updatedArea.residents).toHaveLength(1);
      expect(updatedArea.residents[0].toString()).toBe(resident._id.toString());
    });

    it("debería poder agregar profesores al área", async () => {
      const teacher = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });

      testArea.teachers.push(teacher._id);
      const updatedArea = await testArea.save();

      expect(updatedArea.teachers).toHaveLength(1);
      expect(updatedArea.teachers[0].toString()).toBe(teacher._id.toString());
    });

    it("debería poder tener múltiples residentes y profesores", async () => {
      const user2 = await User.create({
        name: "Dr. Test 2",
        email: "test2@hospital.com"
      });

      const resident1 = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });

      const resident2 = await Resident.create({
        user: user2._id,
        area: testArea._id
      });

      const teacher = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });

      testArea.residents.push(resident1._id, resident2._id);
      testArea.teachers.push(teacher._id);
      const updatedArea = await testArea.save();

      expect(updatedArea.residents).toHaveLength(2);
      expect(updatedArea.teachers).toHaveLength(1);
    });
  });

  describe("Actualización de áreas", () => {
    it("debería actualizar el timestamp updatedAt al modificar", async () => {
      const area = new Area({ name: "Área Original" });
      const savedArea = await area.save();
      const originalUpdatedAt = savedArea.updatedAt;

      await new Promise(resolve => setTimeout(resolve, 10));

      savedArea.name = "Área Actualizada";
      const updatedArea = await savedArea.save();

      expect(updatedArea.name).toBe("Área Actualizada");
      expect(updatedArea.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });

    it("debería poder marcar un área como eliminada", async () => {
      const area = new Area({ name: "Área a eliminar" });
      const savedArea = await area.save();

      savedArea.deleted = true;
      const deletedArea = await savedArea.save();

      expect(deletedArea.deleted).toBe(true);
    });
  });

  describe("Búsqueda de áreas", () => {
    beforeEach(async () => {
      await Area.create([
        { name: "Cirugía Cardiovascular", description: "Cirugías del corazón", deleted: false },
        { name: "Cirugía Plástica", description: "Cirugías estéticas", deleted: false },
        { name: "Cirugía Oncológica", description: "Cirugías de cáncer", deleted: true }
      ]);
    });

    it("debería encontrar todas las áreas activas", async () => {
      const activeAreas = await Area.find({ deleted: { $ne: true } });
      
      expect(activeAreas).toHaveLength(2);
      expect(activeAreas.map(a => a.name)).toEqual(
        expect.arrayContaining(["Cirugía Cardiovascular", "Cirugía Plástica"])
      );
    });

    it("debería encontrar área por nombre", async () => {
      const area = await Area.findOne({ name: "Cirugía Cardiovascular" });
      
      expect(area).toBeDefined();
      expect(area?.description).toBe("Cirugías del corazón");
    });

    it("debería buscar áreas por descripción parcial", async () => {
      const areas = await Area.find({ 
        description: { $regex: "Cirugías", $options: "i" },
        deleted: { $ne: true }
      });

      expect(areas).toHaveLength(2);
    });
  });

  describe("Validaciones de ObjectId", () => {
    it("debería generar un ObjectId válido", async () => {
      const area = new Area({ name: "Test ObjectId" });
      const savedArea = await area.save();

      expect(mongoose.Types.ObjectId.isValid(savedArea._id)).toBe(true);
      expect(savedArea._id).toBeInstanceOf(mongoose.Types.ObjectId);
    });

    it("debería validar ObjectIds en arrays de residentes y profesores", async () => {
      const validObjectId = new mongoose.Types.ObjectId();
      const area = new Area({ 
        name: "Test Referencias",
        residents: [validObjectId],
        teachers: [validObjectId]
      });

      const savedArea = await area.save();

      expect(savedArea.residents[0]).toBeInstanceOf(mongoose.Types.ObjectId);
      expect(savedArea.teachers[0]).toBeInstanceOf(mongoose.Types.ObjectId);
    });
  });

  describe("Campos por defecto", () => {
    it("debería tener valores por defecto correctos", async () => {
      const area = new Area({ name: "Test Defaults" });
      const savedArea = await area.save();

      expect(savedArea.deleted).toBe(false);
      expect(savedArea.residents).toEqual([]);
      expect(savedArea.teachers).toEqual([]);
    });

    it("debería permitir sobrescribir valores por defecto", async () => {
      const testObjectId = new mongoose.Types.ObjectId();
      const area = new Area({ 
        name: "Test Override",
        deleted: true,
        residents: [testObjectId],
        teachers: [testObjectId]
      });
      const savedArea = await area.save();

      expect(savedArea.deleted).toBe(true);
      expect(savedArea.residents).toHaveLength(1);
      expect(savedArea.teachers).toHaveLength(1);
    });
  });
});
