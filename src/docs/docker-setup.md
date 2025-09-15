# Docker Setup - ReQuiEM Application

## Descripción General

Este documento describe cómo configurar y ejecutar la aplicación ReQuiEM usando Docker y Docker Compose. La configuración incluye:

- **Aplicación Next.js** (puerto 3000)
- **Base de datos PostgreSQL** (puerto 5432)
- **Migración automática de Prisma**
- **Configuración de red interna**

## Prerrequisitos

### 1. Docker Desktop
- **Windows/Mac**: Instalar [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- **Linux**: Instalar Docker Engine y Docker Compose

### 2. WSL2 (Solo Windows)
Si estás en Windows con WSL2, asegúrate de:
1. Tener Docker Desktop instalado
2. Habilitar la integración WSL2 en Docker Desktop:
   - Abrir Docker Desktop
   - Ir a Settings → Resources → WSL Integration
   - Habilitar integración con tu distribución WSL2

### 3. Verificar Instalación
```bash
# Verificar Docker
docker --version

# Verificar Docker Compose
docker-compose --version
# O en versiones más nuevas:
docker compose version
```

## Estructura de Archivos

```
ReQuiEM/
├── Dockerfile                 # Configuración del contenedor de la app
├── docker-compose.yml         # Orquestación de servicios
├── .env.docker               # Variables de entorno para Docker
├── start-docker.sh           # Script de inicio automatizado
└── src/docs/                 # Documentación
```

## Configuración Inicial

### 1. Variables de Entorno

El archivo `.env.docker` contiene la configuración necesaria:

```env
# Base de datos
DATABASE_URL=postgresql://postgres:postgres123@db:5432/requiem

# Autenticación
AUTH_SECRET=your-super-secret-auth-key-change-this-in-production
NEXTAUTH_URL=http://localhost:3000

# Servicios opcionales (completar si es necesario)
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
AUTH_MICROSOFT_ENTRA_ID_ID=
AUTH_MICROSOFT_ENTRA_ID_SECRET=
SENDGRID_API_KEY=
```

### 2. Personalización

Para personalizar la configuración:

1. **Cambiar credenciales de base de datos**:
   ```yaml
   # En docker-compose.yml
   environment:
     POSTGRES_DB: tu_nombre_db
     POSTGRES_USER: tu_usuario
     POSTGRES_PASSWORD: tu_password_segura
   ```

2. **Cambiar puertos**:
   ```yaml
   # En docker-compose.yml
   ports:
     - "8080:3000"  # Cambiar puerto externo
   ```

## Comandos de Uso

### Inicio Rápido
```bash
# Opción 1: Script automatizado (recomendado)
./start-docker.sh

# Opción 2: Docker Compose directo
docker-compose up --build
```

### Comandos Útiles

```bash
# Iniciar servicios en background
docker-compose up -d

# Ver logs en tiempo real
docker-compose logs -f

# Ver logs de un servicio específico
docker-compose logs -f app
docker-compose logs -f db

# Parar servicios
docker-compose down

# Parar y eliminar volúmenes (⚠️ elimina datos)
docker-compose down -v

# Reconstruir sin cache
docker-compose build --no-cache

# Ejecutar comandos en el contenedor
docker-compose exec app sh
docker-compose exec db psql -U postgres -d requiem
```

### Gestión de Base de Datos

```bash
# Ejecutar migraciones manualmente
docker-compose exec app npx prisma migrate deploy

# Generar cliente Prisma
docker-compose exec app npx prisma generate

# Abrir Prisma Studio
docker-compose exec app npx prisma studio

# Acceder a PostgreSQL directamente
docker-compose exec db psql -U postgres -d requiem
```

## Arquitectura de Contenedores

### Servicio `app` (Aplicación Next.js)
- **Puerto**: 3000
- **Dependencias**: Base de datos PostgreSQL
- **Volúmenes**: `./prisma:/app/prisma` (para migraciones)
- **Comando**: Ejecuta migraciones y luego inicia la aplicación

### Servicio `db` (PostgreSQL)
- **Puerto**: 5432
- **Volumen persistente**: `postgres_data`
- **Healthcheck**: Verifica disponibilidad cada 10s
- **Credenciales por defecto**:
  - Usuario: `postgres`
  - Password: `postgres123`
  - Base de datos: `requiem`

### Red `app-network`
- Permite comunicación entre contenedores
- Aislamiento de la red del host

## Solución de Problemas

### Error: "docker-compose command not found"
```bash
# En sistemas más nuevos, usar:
docker compose up --build

# O instalar docker-compose:
sudo apt-get install docker-compose
```

### Error: "Permission denied"
```bash
# Dar permisos al script
chmod +x start-docker.sh

# O ejecutar con bash
bash start-docker.sh
```

### Error: "Port already in use"
```bash
# Verificar qué proceso usa el puerto
sudo lsof -i :3000
sudo lsof -i :5432

# Cambiar puertos en docker-compose.yml o parar el proceso
```

### Error: "Database connection failed"
1. Verificar que el contenedor de DB esté ejecutándose:
   ```bash
   docker-compose ps
   ```

2. Verificar logs de la base de datos:
   ```bash
   docker-compose logs db
   ```

3. Verificar variables de entorno en `.env.docker`

### Error: "Build failed"
```bash
# Limpiar cache de Docker
docker system prune -a

# Reconstruir desde cero
docker-compose build --no-cache
```

## Desarrollo vs Producción

### Desarrollo Local
- Usar `docker-compose.yml` tal como está
- Variables de entorno en `.env.docker`
- Volúmenes montados para desarrollo

### Producción
1. **Cambiar credenciales**:
   - Generar `AUTH_SECRET` seguro
   - Usar credenciales de DB fuertes
   - Configurar variables de entorno del proveedor

2. **Configurar HTTPS**:
   ```yaml
   # Agregar proxy reverso (nginx/traefik)
   # Configurar certificados SSL
   ```

3. **Optimizaciones**:
   - Usar imágenes específicas por versión
   - Configurar límites de recursos
   - Implementar backups automáticos

## Monitoreo y Logs

### Logs de Aplicación
```bash
# Ver todos los logs
docker-compose logs

# Seguir logs en tiempo real
docker-compose logs -f

# Filtrar por servicio
docker-compose logs app | grep ERROR
```

### Métricas de Contenedores
```bash
# Ver uso de recursos
docker stats

# Información detallada
docker-compose top
```

## Backup y Restauración

### Backup de Base de Datos
```bash
# Crear backup
docker-compose exec db pg_dump -U postgres requiem > backup.sql

# Con timestamp
docker-compose exec db pg_dump -U postgres requiem > "backup_$(date +%Y%m%d_%H%M%S).sql"
```

### Restaurar Base de Datos
```bash
# Restaurar desde backup
docker-compose exec -T db psql -U postgres requiem < backup.sql
```

## Comandos de Mantenimiento

```bash
# Limpiar recursos no utilizados
docker system prune

# Ver espacio usado por Docker
docker system df

# Actualizar imágenes
docker-compose pull
docker-compose up --build
```

## Contacto y Soporte

Para problemas o preguntas sobre la configuración Docker:
1. Revisar logs: `docker-compose logs`
2. Verificar configuración en `.env.docker`
3. Consultar documentación oficial de Docker
4. Revisar issues en el repositorio del proyecto
