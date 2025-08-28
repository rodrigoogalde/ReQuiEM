import { Teacher } from "@/models/Teacher";
import { User, IUser } from "@/models/User";
import { Area, IArea } from "@/models/Area";
import mongoose from "mongoose";

describe("Modelo Teacher", () => {
  let testUser: IUser & mongoose.Document;
  let testArea: IArea & mongoose.Document;

  beforeEach(async () => {
    testUser = await User.create({
      name: "Dr. González",
      email: "dr.gonzalez@hospital.com",
      rut: "12345678-9",
      admin: false
    });
    
    testArea = await Area.create({
      name: "Cirugía Cardiovascular",
      description: "Área de cirugías del corazón"
    });
  });

  describe("Creación de profesores", () => {
    it("debería crear y guardar un profesor exitosamente", async () => {
      const teacher = new Teacher({ 
        user: testUser._id,
        area: testArea._id
      });
      const savedTeacher = await teacher.save();

      expect(savedTeacher._id).toBeDefined();
      expect(savedTeacher.user.toString()).toBe(testUser._id.toString());
      expect(savedTeacher.area.toString()).toBe(testArea._id.toString());
      expect(savedTeacher.deleted).toBe(false);
      expect(savedTeacher.createdAt).toBeDefined();
      expect(savedTeacher.updatedAt).toBeDefined();
    });

    it("debería crear un profesor con referencias válidas", async () => {
      const teacher = new Teacher({
        user: testUser._id,
        area: testArea._id
      });
      const savedTeacher = await teacher.save();

      expect(mongoose.Types.ObjectId.isValid(savedTeacher.user)).toBe(true);
      expect(mongoose.Types.ObjectId.isValid(savedTeacher.area)).toBe(true);
    });
  });

  describe("Validaciones de campos requeridos", () => {
    it("debería fallar cuando falta el usuario", async () => {
      const teacher = new Teacher({ area: testArea._id });
      
      await expect(teacher.save()).rejects.toThrow();
    });

    it("debería fallar cuando falta el área", async () => {
      const teacher = new Teacher({ user: testUser._id });
      
      await expect(teacher.save()).rejects.toThrow();
    });

    it("debería fallar cuando faltan ambos campos requeridos", async () => {
      const teacher = new Teacher({});
      
      await expect(teacher.save()).rejects.toThrow();
    });

    it("debería fallar con ObjectId inválido para usuario", async () => {
      const teacher = new Teacher({
        user: "invalid-object-id",
        area: testArea._id
      });
      
      await expect(teacher.save()).rejects.toThrow();
    });

    it("debería fallar con ObjectId inválido para área", async () => {
      const teacher = new Teacher({
        user: testUser._id,
        area: "invalid-object-id"
      });
      
      await expect(teacher.save()).rejects.toThrow();
    });
  });

  describe("Relaciones con otros modelos", () => {
    it("debería poder poblar la información del usuario", async () => {
      const teacher = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });

      const populatedTeacher = await Teacher.findById(teacher._id).populate('user');
      
      expect(populatedTeacher?.user).toBeDefined();
      expect(populatedTeacher?.user.name).toBe("Dr. González");
      expect(populatedTeacher?.user.email).toBe("dr.gonzalez@hospital.com");
    });

    it("debería poder poblar la información del área", async () => {
      const teacher = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });

      const populatedTeacher = await Teacher.findById(teacher._id).populate('area');
      
      expect(populatedTeacher?.area).toBeDefined();
      expect(populatedTeacher?.area.name).toBe("Cirugía Cardiovascular");
      expect(populatedTeacher?.area.description).toBe("Área de cirugías del corazón");
    });

    it("debería poder poblar ambas relaciones", async () => {
      const teacher = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });

      const populatedTeacher = await Teacher.findById(teacher._id)
        .populate('user')
        .populate('area');
      
      expect(populatedTeacher?.user).toBeDefined();
      expect(populatedTeacher?.area).toBeDefined();
      expect(populatedTeacher?.user.name).toBe("Dr. González");
      expect(populatedTeacher?.area.name).toBe("Cirugía Cardiovascular");
    });
  });

  describe("Actualización de profesores", () => {
    it("debería actualizar el timestamp updatedAt al modificar", async () => {
      const teacher = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });
      const originalUpdatedAt = teacher.updatedAt;

      await new Promise(resolve => setTimeout(resolve, 10));

      const newArea = await Area.create({
        name: "Neurología",
        description: "Área de neurología"
      });

      teacher.area = newArea._id;
      const updatedTeacher = await teacher.save();

      expect(updatedTeacher.area.toString()).toBe(newArea._id.toString());
      expect(updatedTeacher.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });

    it("debería poder cambiar el usuario asociado", async () => {
      const teacher = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });

      const newUser = await User.create({
        name: "Dr. Nuevo",
        email: "nuevo@hospital.com"
      });

      teacher.user = newUser._id;
      const updatedTeacher = await teacher.save();

      expect(updatedTeacher.user.toString()).toBe(newUser._id.toString());
    });

    it("debería poder marcar un profesor como eliminado", async () => {
      const teacher = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });

      teacher.deleted = true;
      const deletedTeacher = await teacher.save();

      expect(deletedTeacher.deleted).toBe(true);
    });
  });

  describe("Búsqueda de profesores", () => {
    let user2: mongoose.Document;
    let area2: mongoose.Document;

    beforeEach(async () => {
      user2 = await User.create({
        name: "Dra. Martínez",
        email: "dra.martinez@hospital.com"
      });

      area2 = await Area.create({
        name: "Traumatología"
      });

      await Teacher.create([
        { user: testUser._id, area: testArea._id, deleted: false },
        { user: user2._id, area: testArea._id, deleted: false },
        { user: testUser._id, area: area2._id, deleted: true }
      ]);
    });

    it("debería encontrar todos los profesores activos", async () => {
      const activeTeachers = await Teacher.find({ deleted: { $ne: true } });
      
      expect(activeTeachers).toHaveLength(2);
    });

    it("debería encontrar profesores por área", async () => {
      const teachersInArea = await Teacher.find({ 
        area: testArea._id,
        deleted: { $ne: true }
      });
      
      expect(teachersInArea).toHaveLength(2);
    });

    it("debería encontrar profesor por usuario", async () => {
      const teacherByUser = await Teacher.findOne({ 
        user: testUser._id,
        deleted: { $ne: true }
      });
      
      expect(teacherByUser).toBeDefined();
      expect(teacherByUser?.user.toString()).toBe(testUser._id.toString());
    });

    it("debería contar profesores por área", async () => {
      const count = await Teacher.countDocuments({ 
        area: testArea._id,
        deleted: { $ne: true }
      });
      
      expect(count).toBe(2);
    });

    it("debería buscar profesores con información poblada", async () => {
      const teachers = await Teacher.find({ deleted: { $ne: true } })
        .populate('user', 'name email')
        .populate('area', 'name');

      expect(teachers).toHaveLength(2);
      teachers.forEach(teacher => {
        expect(teacher.user).toBeDefined();
        expect(teacher.area).toBeDefined();
        expect(teacher.user.name).toBeDefined();
        expect(teacher.area.name).toBeDefined();
      });
    });
  });

  describe("Validaciones de ObjectId", () => {
    it("debería generar un ObjectId válido", async () => {
      const teacher = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });

      expect(mongoose.Types.ObjectId.isValid(teacher._id)).toBe(true);
      expect(teacher._id).toBeInstanceOf(mongoose.Types.ObjectId);
    });

    it("debería validar que las referencias sean ObjectIds válidos", async () => {
      const teacher = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });

      expect(mongoose.Types.ObjectId.isValid(teacher.user)).toBe(true);
      expect(mongoose.Types.ObjectId.isValid(teacher.area)).toBe(true);
    });
  });

  describe("Campos por defecto", () => {
    it("debería tener valores por defecto correctos", async () => {
      const teacher = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });

      expect(teacher.deleted).toBe(false);
    });

    it("debería permitir sobrescribir valores por defecto", async () => {
      const teacher = await Teacher.create({
        user: testUser._id,
        area: testArea._id,
        deleted: true
      });

      expect(teacher.deleted).toBe(true);
    });
  });

  describe("Relación con diferentes tipos de usuarios", () => {
    it("debería permitir crear profesor con usuario administrador", async () => {
      const adminUser = await User.create({
        name: "Dr. Admin",
        email: "admin@hospital.com",
        admin: true
      });

      const teacher = await Teacher.create({
        user: adminUser._id,
        area: testArea._id
      });

      expect(teacher._id).toBeDefined();
      expect(teacher.user.toString()).toBe(adminUser._id.toString());
    });

    it("debería permitir crear profesor con usuario normal", async () => {
      const normalUser = await User.create({
        name: "Dr. Normal",
        email: "normal@hospital.com",
        admin: false
      });

      const teacher = await Teacher.create({
        user: normalUser._id,
        area: testArea._id
      });

      expect(teacher._id).toBeDefined();
      expect(teacher.user.toString()).toBe(normalUser._id.toString());
    });
  });

  describe("Unicidad de combinaciones", () => {
    it("debería permitir mismo usuario en diferentes áreas", async () => {
      const area2 = await Area.create({
        name: "Área Diferente"
      });

      const teacher1 = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });

      const teacher2 = await Teacher.create({
        user: testUser._id,
        area: area2._id
      });

      expect(teacher1._id).toBeDefined();
      expect(teacher2._id).toBeDefined();
      expect(teacher1._id.toString()).not.toBe(teacher2._id.toString());
    });

    it("debería permitir diferentes usuarios en la misma área", async () => {
      const user2 = await User.create({
        name: "Otro Profesor",
        email: "otro@hospital.com"
      });

      const teacher1 = await Teacher.create({
        user: testUser._id,
        area: testArea._id
      });

      const teacher2 = await Teacher.create({
        user: user2._id,
        area: testArea._id
      });

      expect(teacher1._id).toBeDefined();
      expect(teacher2._id).toBeDefined();
      expect(teacher1._id.toString()).not.toBe(teacher2._id.toString());
    });
  });
});
