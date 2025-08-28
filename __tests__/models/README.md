# Guía de Testing para Modelos

## Descripción

Esta guía explica cómo ejecutar las pruebas para los modelos de Mongoose en el proyecto ReQuiEM. Las pruebas están escritas en español y cubren todos los aspectos importantes de cada modelo.

## Modelos Cubiertos

### ✅ User (Usuario)

- **Archivo**: `__tests__/models/user.test.ts`
- **Cobertura**: Creación, validaciones, campos por defecto, búsquedas, actualizaciones

### ✅ Area (Área)

- **Archivo**: `__tests__/models/area.test.ts`  
- **Cobertura**: Creación, relaciones con residentes/profesores, validaciones, búsquedas

### ✅ Resident (Residente)

- **Archivo**: `__tests__/models/resident.test.ts`
- **Cobertura**: Relaciones con usuarios y áreas, validaciones, población de datos

### ✅ Teacher (Profesor)

- **Archivo**: `__tests__/models/teacher.test.ts`
- **Cobertura**: Relaciones con usuarios y áreas, validaciones, tipos de usuarios

### ✅ Surgery (Cirugía)

- **Archivo**: `__tests__/models/surgery.test.ts`
- **Cobertura**: Pasos quirúrgicos, escalas OSAT, validaciones complejas, arrays anidados

### ✅ Record (Registro)

- **Archivo**: `__tests__/models/record.test.ts`
- **Cobertura**: Estructura compleja, estados, relaciones múltiples, arrays complejos

## Comandos para Ejecutar Pruebas

### Ejecutar todas las pruebas de modelos

```bash
npm run test:models
```

### Ejecutar pruebas de modelos en modo watch

```bash
npm run test:models:watch
```

### Ejecutar un modelo específico

```bash
# Modelo de Usuario
npm test -- __tests__/models/user.test.ts

# Modelo de Área
npm test -- __tests__/models/area.test.ts

# Modelo de Residente
npm test -- __tests__/models/resident.test.ts

# Modelo de Profesor
npm test -- __tests__/models/teacher.test.ts

# Modelo de Cirugía
npm test -- __tests__/models/surgery.test.ts

# Modelo de Registro
npm test -- __tests__/models/record.test.ts
```

### Ejecutar con cobertura

```bash
npm run test:coverage -- --testPathPattern=__tests__/models/.*
```

## Configuración de Base de Datos

Las pruebas utilizan **MongoDB Memory Server** para crear una base de datos en memoria completamente aislada. Esto significa que:

- ✅ No necesitas MongoDB instalado
- ✅ Las pruebas son rápidas
- ✅ No interfieren con tu base de datos de desarrollo
- ✅ Se limpian automáticamente después de cada prueba

## Estructura de las Pruebas

Cada archivo de prueba sigue esta estructura consistente:

### 1. **Creación de registros**

```typescript
describe("Creación de [modelo]", () => {
  it("debería crear y guardar un [modelo] exitosamente", async () => {
    // Prueba creación básica
  });
  
  it("debería crear un [modelo] con campos mínimos", async () => {
    // Prueba con solo campos requeridos
  });
});
```

### 2. **Validaciones de campos**

```typescript
describe("Validaciones de campos", () => {
  it("debería fallar cuando falta [campo requerido]", async () => {
    // Prueba validaciones requeridas
  });
  
  it("debería recortar espacios en blanco", async () => {
    // Prueba trim en campos de texto
  });
});
```

### 3. **Relaciones con otros modelos**

```typescript
describe("Relaciones con otros modelos", () => {
  it("debería poder poblar la información del [modelo relacionado]", async () => {
    // Prueba populate de Mongoose
  });
});
```

### 4. **Actualizaciones**

```typescript
describe("Actualización de [modelos]", () => {
  it("debería actualizar el timestamp updatedAt al modificar", async () => {
    // Prueba timestamps automáticos
  });
});
```

### 5. **Búsquedas**

```typescript
describe("Búsqueda de [modelos]", () => {
  it("debería encontrar [modelos] por [criterio]", async () => {
    // Prueba consultas específicas
  });
});
```

## Casos de Prueba Específicos

### User Model

- ✅ Validación de email único y requerido
- ✅ Campos opcionales (name, rut, phone, birthdate)
- ✅ Usuarios administradores vs normales
- ✅ Soft delete con campo `deleted`

### Area Model  

- ✅ Arrays de residentes y profesores
- ✅ Relaciones bidireccionales
- ✅ Validaciones de nombre requerido

### Resident/Teacher Models

- ✅ Referencias a User y Area
- ✅ Validaciones de ObjectId
- ✅ Población de datos relacionados
- ✅ Combinaciones únicas permitidas

### Surgery Model

- ✅ Arrays complejos (steps, osats)
- ✅ Estructuras anidadas en OSAT scales
- ✅ Validaciones de arrays requeridos
- ✅ Trim en múltiples niveles

### Record Model (Más Complejo)

- ✅ Estados del workflow (pending, corrected, reviewed, canceled)
- ✅ Arrays complejos de steps con múltiples campos
- ✅ Arrays complejos de osats con escalas anidadas
- ✅ Múltiples referencias a otros modelos
- ✅ Validaciones de enums estrictas
- ✅ Campos numéricos con valores por defecto

## Tips para Desarrollo

### Debugging

```bash
# Ejecutar una sola prueba
npm test -- --testNamePattern="debería crear y guardar un usuario exitosamente"

# Ejecutar con verbose para ver todos los detalles
npm test -- --verbose __tests__/models/user.test.ts
```

### Añadir Nuevas Pruebas

1. Sigue la estructura existente
2. Usa describe/it en español
3. Incluye setup/teardown con beforeEach/afterEach si es necesario
4. Prueba tanto casos exitosos como casos de error

### Mejores Prácticas

- ✅ Cada test debe ser independiente
- ✅ Usa datos de prueba realistas pero únicos
- ✅ Verifica tanto el happy path como los casos de error  
- ✅ Prueba las validaciones de Mongoose
- ✅ Verifica las relaciones y población de datos

## Troubleshooting

### Error: MongoDB Connection

Si ves errores de conexión a MongoDB:

```bash
# Limpiar cache de Jest
npm run test:clear

# Asegúrate de que mongodb-memory-server esté instalado
npm install --save-dev mongodb-memory-server
```

### Error: Timeout en Pruebas

Si las pruebas tardan mucho:

```bash
# Ejecutar con mayor timeout
npm test -- --testTimeout=10000
```

### Error: Puerto en Uso

```bash
# Limpiar procesos si es necesario
pkill -f "mongod"
```

## Resultados Esperados

Al ejecutar todas las pruebas de modelos deberías ver algo como:

```T
 PASS  __tests__/models/user.test.ts
 PASS  __tests__/models/area.test.ts  
 PASS  __tests__/models/resident.test.ts
 PASS  __tests__/models/teacher.test.ts
 PASS  __tests__/models/surgery.test.ts
 PASS  __tests__/models/record.test.ts

Test Suites: 6 passed, 6 total
Tests:       150+ passed, 150+ total
Snapshots:   0 total
Time:        XX.XXXs
```

¡Las pruebas están listas para usar! 🚀
