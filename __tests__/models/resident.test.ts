import { Resident } from "@/models/Resident";
import { User, IUser } from "@/models/User";
import { Area, IArea } from "@/models/Area";
import mongoose from "mongoose";

describe("Modelo Resident", () => {
  let testUser: IUser & mongoose.Document;
  let testArea: IArea & mongoose.Document;

  beforeEach(async () => {
    testUser = await User.create({
      name: "Juan Residente",
      email: "juan.residente@hospital.com",
      rut: "12345678-9"
    });
    
    testArea = await Area.create({
      name: "Cirugía General",
      description: "Área de cirugía general"
    });
  });

  describe("Creación de residentes", () => {
    it("debería crear y guardar un residente exitosamente", async () => {
      const resident = new Resident({ 
        user: testUser._id,
        area: testArea._id
      });
      const savedResident = await resident.save();

      expect(savedResident._id).toBeDefined();
      expect(savedResident.user.toString()).toBe(testUser._id.toString());
      expect(savedResident.area.toString()).toBe(testArea._id.toString());
      expect(savedResident.deleted).toBe(false);
      expect(savedResident.createdAt).toBeDefined();
      expect(savedResident.updatedAt).toBeDefined();
    });

    it("debería crear un residente con referencias válidas", async () => {
      const resident = new Resident({
        user: testUser._id,
        area: testArea._id
      });
      const savedResident = await resident.save();

      expect(mongoose.Types.ObjectId.isValid(savedResident.user)).toBe(true);
      expect(mongoose.Types.ObjectId.isValid(savedResident.area)).toBe(true);
    });
  });

  describe("Validaciones de campos requeridos", () => {
    it("debería fallar cuando falta el usuario", async () => {
      const resident = new Resident({ area: testArea._id });
      
      await expect(resident.save()).rejects.toThrow();
    });

    it("debería fallar cuando falta el área", async () => {
      const resident = new Resident({ user: testUser._id });
      
      await expect(resident.save()).rejects.toThrow();
    });

    it("debería fallar cuando faltan ambos campos requeridos", async () => {
      const resident = new Resident({});
      
      await expect(resident.save()).rejects.toThrow();
    });

    it("debería fallar con ObjectId inválido para usuario", async () => {
      const resident = new Resident({
        user: "invalid-object-id",
        area: testArea._id
      });
      
      await expect(resident.save()).rejects.toThrow();
    });

    it("debería fallar con ObjectId inválido para área", async () => {
      const resident = new Resident({
        user: testUser._id,
        area: "invalid-object-id"
      });
      
      await expect(resident.save()).rejects.toThrow();
    });
  });

  describe("Relaciones con otros modelos", () => {
    it("debería poder poblar la información del usuario", async () => {
      const resident = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });

      const populatedResident = await Resident.findById(resident._id).populate('user');
      
      expect(populatedResident?.user).toBeDefined();
      expect(populatedResident?.user.name).toBe("Juan Residente");
      expect(populatedResident?.user.email).toBe("juan.residente@hospital.com");
    });

    it("debería poder poblar la información del área", async () => {
      const resident = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });

      const populatedResident = await Resident.findById(resident._id).populate('area');
      
      expect(populatedResident?.area).toBeDefined();
      expect(populatedResident?.area.name).toBe("Cirugía General");
      expect(populatedResident?.area.description).toBe("Área de cirugía general");
    });

    it("debería poder poblar ambas relaciones", async () => {
      const resident = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });

      const populatedResident = await Resident.findById(resident._id)
        .populate('user')
        .populate('area');
      
      expect(populatedResident?.user).toBeDefined();
      expect(populatedResident?.area).toBeDefined();
      expect(populatedResident?.user.name).toBe("Juan Residente");
      expect(populatedResident?.area.name).toBe("Cirugía General");
    });
  });

  describe("Actualización de residentes", () => {
    it("debería actualizar el timestamp updatedAt al modificar", async () => {
      const resident = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });
      const originalUpdatedAt = resident.updatedAt;

      await new Promise(resolve => setTimeout(resolve, 10));

      const newArea = await Area.create({
        name: "Nueva Área",
        description: "Área actualizada"
      });

      resident.area = newArea._id;
      const updatedResident = await resident.save();

      expect(updatedResident.area.toString()).toBe(newArea._id.toString());
      expect(updatedResident.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });

    it("debería poder cambiar el usuario asociado", async () => {
      const resident = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });

      const newUser = await User.create({
        name: "Nuevo Residente",
        email: "nuevo@hospital.com"
      });

      resident.user = newUser._id;
      const updatedResident = await resident.save();

      expect(updatedResident.user.toString()).toBe(newUser._id.toString());
    });

    it("debería poder marcar un residente como eliminado", async () => {
      const resident = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });

      resident.deleted = true;
      const deletedResident = await resident.save();

      expect(deletedResident.deleted).toBe(true);
    });
  });

  describe("Búsqueda de residentes", () => {
    let user2: mongoose.Document;
    let area2: mongoose.Document;

    beforeEach(async () => {
      user2 = await User.create({
        name: "María Residente",
        email: "maria@hospital.com"
      });

      area2 = await Area.create({
        name: "Cardiología"
      });

      await Resident.create([
        { user: testUser._id, area: testArea._id, deleted: false },
        { user: user2._id, area: testArea._id, deleted: false },
        { user: testUser._id, area: area2._id, deleted: true }
      ]);
    });

    it("debería encontrar todos los residentes activos", async () => {
      const activeResidents = await Resident.find({ deleted: { $ne: true } });
      
      expect(activeResidents).toHaveLength(2);
    });

    it("debería encontrar residentes por área", async () => {
      const residentsInArea = await Resident.find({ 
        area: testArea._id,
        deleted: { $ne: true }
      });
      
      expect(residentsInArea).toHaveLength(2);
    });

    it("debería encontrar residente por usuario", async () => {
      const residentByUser = await Resident.findOne({ 
        user: testUser._id,
        deleted: { $ne: true }
      });
      
      expect(residentByUser).toBeDefined();
      expect(residentByUser?.user.toString()).toBe(testUser._id.toString());
    });

    it("debería contar residentes por área", async () => {
      const count = await Resident.countDocuments({ 
        area: testArea._id,
        deleted: { $ne: true }
      });
      
      expect(count).toBe(2);
    });
  });

  describe("Validaciones de ObjectId", () => {
    it("debería generar un ObjectId válido", async () => {
      const resident = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });

      expect(mongoose.Types.ObjectId.isValid(resident._id)).toBe(true);
      expect(resident._id).toBeInstanceOf(mongoose.Types.ObjectId);
    });

    it("debería validar que las referencias sean ObjectIds válidos", async () => {
      const resident = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });

      expect(mongoose.Types.ObjectId.isValid(resident.user)).toBe(true);
      expect(mongoose.Types.ObjectId.isValid(resident.area)).toBe(true);
    });
  });

  describe("Campos por defecto", () => {
    it("debería tener valores por defecto correctos", async () => {
      const resident = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });

      expect(resident.deleted).toBe(false);
    });

    it("debería permitir sobrescribir valores por defecto", async () => {
      const resident = await Resident.create({
        user: testUser._id,
        area: testArea._id,
        deleted: true
      });

      expect(resident.deleted).toBe(true);
    });
  });

  describe("Unicidad de combinaciones", () => {
    it("debería permitir mismo usuario en diferentes áreas", async () => {
      const area2 = await Area.create({
        name: "Área Diferente"
      });

      const resident1 = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });

      const resident2 = await Resident.create({
        user: testUser._id,
        area: area2._id
      });

      expect(resident1._id).toBeDefined();
      expect(resident2._id).toBeDefined();
      expect(resident1._id.toString()).not.toBe(resident2._id.toString());
    });

    it("debería permitir diferentes usuarios en la misma área", async () => {
      const user2 = await User.create({
        name: "Otro Residente",
        email: "otro@hospital.com"
      });

      const resident1 = await Resident.create({
        user: testUser._id,
        area: testArea._id
      });

      const resident2 = await Resident.create({
        user: user2._id,
        area: testArea._id
      });

      expect(resident1._id).toBeDefined();
      expect(resident2._id).toBeDefined();
      expect(resident1._id.toString()).not.toBe(resident2._id.toString());
    });
  });
});
