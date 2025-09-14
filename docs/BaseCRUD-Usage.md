# BaseCRUD - Guía de Uso

## Descripción

La clase `BaseCRUD` es una implementación genérica en TypeScript que proporciona operaciones CRUD básicas para modelos de Prisma. Esta clase migra la funcionalidad de tu implementación en Python a TypeScript, manteniendo las mismas capacidades de filtrado y manejo de errores.

## Características Principales

- **Operaciones CRUD completas**: `getOne`, `getAll`, `create`, `update`, `delete`
- **Sistema de filtrado avanzado**: Soporte para operadores como `lt`, `gt`, `contains`, etc.
- **Soft delete**: Eliminación lógica con flag `deleted`
- **Manejo de errores robusto**: Errores específicos para diferentes escenarios
- **Paginación**: Soporte para `skip` y `take`
- **Relaciones**: Soporte para `include` y `select` de Prisma
- **Type safety**: Completamente tipado con TypeScript

## Instalación y Configuración

La clase base está ubicada en `/actions/base.ts` y puede ser extendida por cualquier modelo.

```typescript
import { BaseCRUD } from '../base'
```

## Uso Básico

### 1. Crear una clase CRUD para tu modelo

```typescript
import { User, Prisma } from '@/generated/prisma'
import prisma from '@/lib/prisma'
import { BaseCRUD } from '../base'

type UserCreateInput = Prisma.UserCreateInput
type UserUpdateInput = Prisma.UserUpdateInput
type UserWhereInput = Prisma.UserWhereInput

export class UserCRUD extends BaseCRUD<User, UserCreateInput, UserUpdateInput, UserWhereInput> {
  constructor() {
    super('User', prisma.user)
  }
}

export const userCRUD = new UserCRUD()
```

### 2. Operaciones CRUD Básicas

#### Obtener un registro
```typescript
// Por ID
const user = await userCRUD.getOne({ id: 'user-id' })

// Por email
const user = await userCRUD.getOne({ email: 'user@example.com' })

// Con relaciones
const user = await userCRUD.getOne({ id: 'user-id' }, {
  include: {
    profiles: true,
    accounts: true
  }
})
```

#### Obtener múltiples registros
```typescript
// Todos los usuarios
const users = await userCRUD.getAll()

// Con paginación
const users = await userCRUD.getAll({}, {
  skip: 0,
  take: 10,
  orderBy: { name: 'asc' }
})

// Con filtros
const activeUsers = await userCRUD.getAll({ deleted: false })
```

#### Crear un registro
```typescript
const newUser = await userCRUD.create({
  name: 'Juan Pérez',
  email: 'juan@example.com',
  admin: false
})
```

#### Actualizar un registro
```typescript
const updatedUser = await userCRUD.update('user-id', {
  name: 'Juan Carlos Pérez',
  admin: true
})
```

#### Eliminar un registro
```typescript
// Eliminación física
const deletedUser = await userCRUD.delete('user-id', false)

// Eliminación lógica (soft delete)
const softDeletedUser = await userCRUD.delete('user-id', true)
```

## Sistema de Filtrado Avanzado

### Operadores Soportados

El sistema de filtrado soporta los siguientes operadores usando la sintaxis `campo__operador`:

- `lt`: Menor que
- `lte`: Menor o igual que
- `gt`: Mayor que
- `gte`: Mayor o igual que
- `contains`: Contiene (para strings)
- `startsWith`: Comienza con
- `endsWith`: Termina con
- `in`: Está en la lista
- `notIn`: No está en la lista
- `not`: No es igual

### Ejemplos de Filtrado

```typescript
// Usuarios creados después de una fecha
const recentUsers = await userCRUD.getAll({
  createdAt__gte: new Date('2024-01-01')
})

// Usuarios cuyo nombre contiene "Juan"
const juanUsers = await userCRUD.getAll({
  name__contains: 'Juan'
})

// Usuarios con emails específicos
const specificUsers = await userCRUD.getAll({
  email__in: ['user1@example.com', 'user2@example.com']
})

// Combinando filtros
const filteredUsers = await userCRUD.getAll({
  deleted: false,
  admin: true,
  createdAt__gte: new Date('2024-01-01'),
  name__contains: 'Admin'
})
```

## Métodos Adicionales

### Contar registros
```typescript
const totalUsers = await userCRUD.count()
const activeUsers = await userCRUD.count({ deleted: false })
```

### Verificar existencia
```typescript
const exists = await userCRUD.exists({ email: 'user@example.com' })
```

## Manejo de Errores

La clase proporciona errores específicos para diferentes escenarios:

```typescript
import { CRUDError, NotFoundError, UniqueConstraintError } from '../base'

try {
  const user = await userCRUD.getOne({ id: 'non-existent-id' })
} catch (error) {
  if (error instanceof NotFoundError) {
    console.log('Usuario no encontrado')
  } else if (error instanceof UniqueConstraintError) {
    console.log('Violación de restricción única')
  } else if (error instanceof CRUDError) {
    console.log(`Error CRUD: ${error.message}`)
  }
}
```

## Ejemplo Completo: ProfileCRUD

```typescript
export class ProfileCRUD extends BaseCRUD<Profile, ProfileCreateInput, ProfileUpdateInput, ProfileWhereInput> {
  constructor() {
    super('Profile', prisma.profile)
  }

  // Método personalizado para obtener perfiles por área
  async getByArea(areaId: string, includeDeleted: boolean = false) {
    const filters = {
      areaId,
      ...(includeDeleted ? {} : { deleted: false })
    }
    
    return this.getAll(filters, {
      include: {
        area: true,
        users: true
      },
      orderBy: { name: 'asc' }
    })
  }

  // Método personalizado para búsqueda por nombre
  async searchByName(searchTerm: string) {
    return this.getAll({
      name__contains: searchTerm,
      deleted: false
    }, {
      include: { area: true },
      orderBy: { name: 'asc' }
    })
  }
}
```

## Migración desde Python

### Principales Diferencias

1. **Tipos**: TypeScript requiere definir tipos explícitos para `CreateInput`, `UpdateInput`, y `WhereInput`
2. **Async/Await**: Todas las operaciones son asíncronas
3. **Prisma Delegates**: Se usa el delegate específico del modelo en lugar de la sesión de SQLAlchemy
4. **Error Handling**: Se usan clases de error personalizadas en lugar de HTTPException
5. **Filtrado**: Similar sintaxis pero adaptada a Prisma

### Equivalencias

| Python | TypeScript |
|--------|------------|
| `get_one(db, id=user_id)` | `getOne({ id: userId })` |
| `get_all(db, skip=0, limit=100)` | `getAll({}, { skip: 0, take: 100 })` |
| `create(db, obj_create)` | `create(createData)` |
| `update(db, obj_id, obj_update)` | `update(id, updateData)` |
| `delete(db, id, is_soft=True)` | `delete(id, true)` |

## Mejores Prácticas

1. **Crear interfaces de filtro específicas** para cada modelo
2. **Usar métodos personalizados** para lógica de negocio específica
3. **Manejar errores apropiadamente** usando las clases de error proporcionadas
4. **Usar paginación** para consultas que pueden devolver muchos resultados
5. **Incluir relaciones** solo cuando sea necesario para optimizar rendimiento
