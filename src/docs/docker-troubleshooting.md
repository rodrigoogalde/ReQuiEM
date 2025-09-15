# Docker Troubleshooting Guide - ReQuiEM

## Problemas Comunes y Soluciones

### 1. Docker Desktop no configurado en WSL2

**Error:**
```
The command 'docker-compose' could not be found in this WSL 2 distro.
We recommend to activate the WSL integration in Docker Desktop settings.
```

**Solución:**
1. **Instalar Docker Desktop** (si no está instalado):
   - Descargar desde: https://www.docker.com/products/docker-desktop/
   - Instalar siguiendo las instrucciones

2. **Configurar integración WSL2**:
   - Abrir Docker Desktop
   - Ir a `Settings` → `Resources` → `WSL Integration`
   - Habilitar "Enable integration with my default WSL distro"
   - Seleccionar tu distribución WSL específica (Ubuntu, etc.)
   - Hacer clic en "Apply & Restart"

3. **Verificar en WSL2**:
   ```bash
   # Reiniciar terminal WSL2
   # Verificar instalación
   docker --version
   docker-compose --version
   ```

### 2. Alternativa: Docker Compose Plugin

Si tienes Docker instalado pero no `docker-compose`:

```bash
# Usar el plugin de compose (más moderno)
docker compose up --build

# O instalar docker-compose standalone
sudo curl -L "https://github.com/docker/compose/releases/download/v2.21.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 3. Problemas de Permisos

**Error:** `Permission denied`

**Solución:**
```bash
# Agregar usuario al grupo docker
sudo usermod -aG docker $USER

# Reiniciar sesión o ejecutar:
newgrp docker

# Dar permisos al script
chmod +x start-docker.sh
```

### 4. Puertos en Uso

**Error:** `Port 3000 is already in use`

**Solución:**
```bash
# Encontrar proceso usando el puerto
sudo lsof -i :3000
sudo lsof -i :5432

# Matar proceso específico
kill -9 <PID>

# O cambiar puerto en docker-compose.yml
ports:
  - "8080:3000"  # Usar puerto 8080 en lugar de 3000
```

### 5. Problemas de Construcción

**Error:** Build failures o dependencias

**Solución:**
```bash
# Limpiar cache de Docker
docker system prune -a

# Reconstruir sin cache
docker-compose build --no-cache

# Verificar espacio en disco
docker system df
```

### 6. Base de Datos no Conecta

**Síntomas:**
- Error de conexión a PostgreSQL
- Migraciones fallan

**Solución:**
```bash
# Verificar estado de contenedores
docker-compose ps

# Ver logs de base de datos
docker-compose logs db

# Verificar variables de entorno
cat .env.docker

# Reiniciar solo la base de datos
docker-compose restart db
```

### 7. Migraciones de Prisma Fallan

**Error:** `Migration failed`

**Solución:**
```bash
# Ejecutar migraciones manualmente
docker-compose exec app npx prisma migrate deploy

# Reset de base de datos (⚠️ elimina datos)
docker-compose exec app npx prisma migrate reset

# Generar cliente Prisma
docker-compose exec app npx prisma generate
```

## Comandos de Diagnóstico

### Verificar Estado del Sistema
```bash
# Estado de Docker
docker info

# Contenedores ejecutándose
docker ps

# Todos los contenedores
docker ps -a

# Imágenes disponibles
docker images

# Uso de recursos
docker stats
```

### Logs Detallados
```bash
# Logs de todos los servicios
docker-compose logs

# Logs con timestamps
docker-compose logs -t

# Seguir logs en tiempo real
docker-compose logs -f

# Logs de servicio específico
docker-compose logs app
docker-compose logs db
```

### Acceso a Contenedores
```bash
# Shell en contenedor de aplicación
docker-compose exec app sh

# Shell en contenedor de base de datos
docker-compose exec db bash

# Ejecutar comando específico
docker-compose exec app npm run build
```

## Configuración de Desarrollo

### Variables de Entorno
Crear archivo `.env.local` para desarrollo local:
```env
# Copia de .env.docker con ajustes locales
DATABASE_URL=postgresql://postgres:postgres123@localhost:5432/requiem
NEXTAUTH_URL=http://localhost:3000
AUTH_SECRET=tu-clave-secreta-local
```

### Hot Reload en Desarrollo
Para desarrollo con hot reload, modificar `docker-compose.yml`:
```yaml
app:
  # ... otras configuraciones
  volumes:
    - .:/app
    - /app/node_modules
    - /app/.next
  command: npm run dev
```

## Limpieza y Mantenimiento

### Limpiar Recursos
```bash
# Parar todos los contenedores
docker-compose down

# Eliminar volúmenes (⚠️ elimina datos)
docker-compose down -v

# Limpiar sistema Docker
docker system prune -a

# Limpiar solo imágenes no utilizadas
docker image prune
```

### Actualizar Dependencias
```bash
# Actualizar imágenes base
docker-compose pull

# Reconstruir con nuevas dependencias
docker-compose build --no-cache

# Actualizar dependencias npm
docker-compose exec app npm update
```

## Configuración de Producción

### Seguridad
1. **Cambiar credenciales por defecto**
2. **Usar secretos de Docker**
3. **Configurar firewall**
4. **Habilitar HTTPS**

### Ejemplo de docker-compose.prod.yml
```yaml
version: '3.8'
services:
  app:
    build: .
    environment:
      - NODE_ENV=production
    restart: always
    
  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_PASSWORD_FILE=/run/secrets/db_password
    secrets:
      - db_password
    restart: always

secrets:
  db_password:
    file: ./secrets/db_password.txt
```

## Contacto y Recursos

### Documentación Oficial
- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose](https://docs.docker.com/compose/)
- [Next.js Docker](https://nextjs.org/docs/deployment#docker-image)

### Comandos de Emergencia
```bash
# Parar todo Docker
docker stop $(docker ps -aq)

# Eliminar todos los contenedores
docker rm $(docker ps -aq)

# Reset completo (⚠️ elimina todo)
docker system prune -a --volumes
```
