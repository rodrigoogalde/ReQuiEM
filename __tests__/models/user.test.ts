import { User } from "@/models/User";
import mongoose from "mongoose";

describe("Modelo Usuario", () => {
  describe("Creación de usuarios", () => {
    it("debería crear y guardar un usuario exitosamente", async () => {
      const user = new User({ 
        name: "Matías González", 
        email: "matias@test.com",
        rut: "12345678-9",
        phone: "+56912345678"
      });
      const savedUser = await user.save();

      expect(savedUser._id).toBeDefined();
      expect(savedUser.name).toBe("Matías González");
      expect(savedUser.email).toBe("matias@test.com");
      expect(savedUser.rut).toBe("12345678-9");
      expect(savedUser.phone).toBe("+56912345678");
      expect(savedUser.admin).toBe(false);
      expect(savedUser.deleted).toBe(false);
      expect(savedUser.createdAt).toBeDefined();
      expect(savedUser.updatedAt).toBeDefined();
    });

    it("debería crear un usuario con solo email (campos mínimos)", async () => {
      const user = new User({ email: "solo@email.com" });
      const savedUser = await user.save();

      expect(savedUser._id).toBeDefined();
      expect(savedUser.email).toBe("solo@email.com");
      expect(savedUser.name).toBeUndefined();
      expect(savedUser.admin).toBe(false);
    });

    it("debería crear un usuario administrador", async () => {
      const user = new User({ 
        name: "Admin User",
        email: "admin@test.com",
        admin: true 
      });
      const savedUser = await user.save();

      expect(savedUser.admin).toBe(true);
      expect(savedUser.name).toBe("Admin User");
      expect(savedUser.email).toBe("admin@test.com");
    });
  });

  describe("Validaciones de campos", () => {
    it("debería fallar cuando falta el email", async () => {
      const user = new User({ name: "Sin Email" });
      
      await expect(user.save()).rejects.toThrow();
    });

    it("debería fallar cuando el email no es único", async () => {
      const user1 = new User({ name: "Usuario A", email: "duplicado@test.com" });
      const user2 = new User({ name: "Usuario B", email: "duplicado@test.com" });

      await user1.save();

      await expect(user2.save()).rejects.toThrow();
    });

    it("debería recortar espacios en blanco del email", async () => {
      const user = new User({ 
        email: "  espacios@test.com  ",
        name: "  Usuario con espacios  " 
      });
      const savedUser = await user.save();

      expect(savedUser.email).toBe("espacios@test.com");
      expect(savedUser.name).toBe("Usuario con espacios");
    });

    it("debería recortar espacios en blanco del RUT y teléfono", async () => {
      const user = new User({ 
        email: "rut@test.com",
        rut: "  12345678-9  ",
        phone: "  +56912345678  "
      });
      const savedUser = await user.save();

      expect(savedUser.rut).toBe("12345678-9");
      expect(savedUser.phone).toBe("+56912345678");
    });
  });

  describe("Campos de fecha", () => {
    it("debería guardar correctamente la fecha de nacimiento", async () => {
      const birthdate = new Date("1990-05-15");
      const user = new User({ 
        email: "fecha@test.com",
        birthdate: birthdate
      });
      const savedUser = await user.save();

      expect(savedUser.birthdate).toEqual(birthdate);
    });

    it("debería tener campos de timestamp automáticos", async () => {
      const beforeSave = new Date();
      const user = new User({ email: "timestamp@test.com" });
      const savedUser = await user.save();
      const afterSave = new Date();

      expect(savedUser.createdAt).toBeDefined();
      expect(savedUser.updatedAt).toBeDefined();
      expect(savedUser.createdAt.getTime()).toBeGreaterThanOrEqual(beforeSave.getTime());
      expect(savedUser.createdAt.getTime()).toBeLessThanOrEqual(afterSave.getTime());
    });
  });

  describe("Actualización de usuarios", () => {
    it("debería actualizar el timestamp updatedAt al modificar", async () => {
      const user = new User({ email: "actualizar@test.com", name: "Nombre Original" });
      const savedUser = await user.save();
      const originalUpdatedAt = savedUser.updatedAt;

      // Esperar un momento para asegurar diferencia en timestamp
      await new Promise(resolve => setTimeout(resolve, 10));

      savedUser.name = "Nombre Actualizado";
      const updatedUser = await savedUser.save();

      expect(updatedUser.name).toBe("Nombre Actualizado");
      expect(updatedUser.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });

    it("debería poder marcar un usuario como eliminado", async () => {
      const user = new User({ email: "eliminar@test.com" });
      const savedUser = await user.save();

      savedUser.deleted = true;
      const deletedUser = await savedUser.save();

      expect(deletedUser.deleted).toBe(true);
    });
  });

  describe("Búsqueda de usuarios", () => {
    beforeEach(async () => {
      // Crear usuarios de prueba
      await User.create([
        { name: "Juan Pérez", email: "juan@test.com", admin: false, deleted: false },
        { name: "María González", email: "maria@test.com", admin: true, deleted: false },
        { name: "Pedro López", email: "pedro@test.com", admin: false, deleted: true }
      ]);
    });

    it("debería encontrar todos los usuarios activos", async () => {
      const activeUsers = await User.find({ deleted: { $ne: true } });
      
      expect(activeUsers).toHaveLength(2);
      expect(activeUsers.map(u => u.name)).toEqual(
        expect.arrayContaining(["Juan Pérez", "María González"])
      );
    });

    it("debería encontrar solo usuarios administradores", async () => {
      const adminUsers = await User.find({ admin: true });
      
      expect(adminUsers).toHaveLength(1);
      expect(adminUsers[0].name).toBe("María González");
    });

    it("debería encontrar usuario por email", async () => {
      const user = await User.findOne({ email: "juan@test.com" });
      
      expect(user).toBeDefined();
      expect(user?.name).toBe("Juan Pérez");
    });

    it("debería encontrar usuarios no eliminados que no sean admin", async () => {
      const regularUsers = await User.find({ 
        admin: false, 
        deleted: { $ne: true } 
      });
      
      expect(regularUsers).toHaveLength(1);
      expect(regularUsers[0].name).toBe("Juan Pérez");
    });
  });

  describe("Validaciones de ObjectId", () => {
    it("debería generar un ObjectId válido", async () => {
      const user = new User({ email: "objectid@test.com" });
      const savedUser = await user.save();

      expect(savedUser._id).toBeDefined();
      expect(mongoose.Types.ObjectId.isValid(savedUser._id)).toBe(true);
    });
  });

  describe("Campos por defecto", () => {
    it("debería tener valores por defecto correctos", async () => {
      const user = new User({ email: "defaults@test.com" });
      const savedUser = await user.save();

      expect(savedUser.admin).toBe(false);
      expect(savedUser.deleted).toBe(false);
      expect(savedUser.image).toBe("gary");
      expect(savedUser.emailVerified).toBeNull();
    });

    it("debería poder sobrescribir valores por defecto", async () => {
      const user = new User({ 
        email: "custom@test.com",
        image: "blue",
        admin: true,
        deleted: true
      });
      const savedUser = await user.save();

      expect(savedUser.image).toBe("blue");
      expect(savedUser.admin).toBe(true);
      expect(savedUser.deleted).toBe(true);
    });
  });
});
