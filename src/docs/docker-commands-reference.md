# Docker Commands Reference - ReQuiEM

## Comandos Básicos

### Inicio y Parada
```bash
# Iniciar todos los servicios
docker-compose up

# Iniciar en background
docker-compose up -d

# Iniciar con rebuild
docker-compose up --build

# Parar servicios
docker-compose down

# Parar y eliminar volúmenes
docker-compose down -v
```

### Construcción
```bash
# Construir imágenes
docker-compose build

# Construir sin cache
docker-compose build --no-cache

# Construir servicio específico
docker-compose build app
```

## Gestión de Servicios

### Estado y Monitoreo
```bash
# Ver servicios ejecutándose
docker-compose ps

# Ver logs
docker-compose logs

# Seguir logs en tiempo real
docker-compose logs -f

# Logs de servicio específico
docker-compose logs app
docker-compose logs db

# Ver uso de recursos
docker stats
```

### Ejecutar Comandos
```bash
# Shell en contenedor
docker-compose exec app sh
docker-compose exec db bash

# Comando específico
docker-compose exec app npm run build
docker-compose exec app npx prisma studio

# Comando en contenedor parado
docker-compose run app npm install
```

## Base de Datos

### Prisma
```bash
# Migrar base de datos
docker-compose exec app npx prisma migrate deploy

# Generar cliente
docker-compose exec app npx prisma generate

# Reset de base de datos (⚠️ elimina datos)
docker-compose exec app npx prisma migrate reset

# Abrir Prisma Studio
docker-compose exec app npx prisma studio
```

### PostgreSQL Directo
```bash
# Conectar a PostgreSQL
docker-compose exec db psql -U postgres -d requiem

# Backup
docker-compose exec db pg_dump -U postgres requiem > backup.sql

# Restaurar
docker-compose exec -T db psql -U postgres requiem < backup.sql

# Ver tablas
docker-compose exec db psql -U postgres -d requiem -c "\dt"
```

## Desarrollo

### Hot Reload
```bash
# Modo desarrollo (si está configurado)
docker-compose -f docker-compose.dev.yml up

# Instalar dependencias
docker-compose exec app npm install

# Ejecutar tests
docker-compose exec app npm test
```

### Debugging
```bash
# Inspeccionar contenedor
docker-compose exec app ls -la
docker-compose exec app cat package.json

# Variables de entorno
docker-compose exec app env

# Procesos en contenedor
docker-compose exec app ps aux
```

## Mantenimiento

### Limpieza
```bash
# Limpiar contenedores parados
docker container prune

# Limpiar imágenes no utilizadas
docker image prune

# Limpiar volúmenes no utilizados
docker volume prune

# Limpiar todo el sistema
docker system prune -a
```

### Actualización
```bash
# Actualizar imágenes base
docker-compose pull

# Recrear contenedores
docker-compose up --force-recreate

# Actualizar y reconstruir
docker-compose pull && docker-compose up --build
```

## Resolución de Problemas

### Diagnóstico
```bash
# Información del sistema Docker
docker info

# Versiones
docker --version
docker-compose --version

# Espacio usado
docker system df

# Procesos y puertos
docker-compose top
sudo lsof -i :3000
sudo lsof -i :5432
```

### Recovery
```bash
# Reiniciar servicio específico
docker-compose restart app
docker-compose restart db

# Forzar recreación
docker-compose up --force-recreate app

# Eliminar y recrear volúmenes
docker-compose down -v
docker-compose up --build
```

## Comandos de Producción

### Deploy
```bash
# Producción con archivo específico
docker-compose -f docker-compose.prod.yml up -d

# Actualización sin downtime
docker-compose -f docker-compose.prod.yml up -d --no-deps app

# Verificar salud de servicios
docker-compose -f docker-compose.prod.yml ps
```

### Backup Automatizado
```bash
# Script de backup diario
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T db pg_dump -U postgres requiem > "backup_$DATE.sql"
```

### Monitoreo
```bash
# Logs con rotación
docker-compose logs --tail=100 -f

# Métricas de recursos
docker stats --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}"

# Healthcheck manual
docker-compose exec db pg_isready -U postgres
```

## Variables de Entorno

### Configuración
```bash
# Ver variables actuales
docker-compose exec app env | grep DATABASE

# Cambiar variables temporalmente
docker-compose exec -e NODE_ENV=development app npm run dev

# Usar archivo de entorno específico
docker-compose --env-file .env.production up
```

## Redes y Volúmenes

### Gestión de Redes
```bash
# Listar redes
docker network ls

# Inspeccionar red
docker network inspect requiem_app-network

# Conectar contenedor a red
docker network connect requiem_app-network container_name
```

### Gestión de Volúmenes
```bash
# Listar volúmenes
docker volume ls

# Inspeccionar volumen
docker volume inspect requiem_postgres_data

# Backup de volumen
docker run --rm -v requiem_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_backup.tar.gz /data
```

## Shortcuts Útiles

### Aliases Recomendados
```bash
# Agregar a ~/.bashrc o ~/.zshrc
alias dcu='docker-compose up'
alias dcd='docker-compose down'
alias dcb='docker-compose build'
alias dcl='docker-compose logs -f'
alias dce='docker-compose exec'
alias dcp='docker-compose ps'
```

### Scripts Personalizados
```bash
# Reinicio completo
#!/bin/bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d

# Backup rápido
#!/bin/bash
docker-compose exec -T db pg_dump -U postgres requiem > "backup_$(date +%Y%m%d).sql"
echo "Backup creado: backup_$(date +%Y%m%d).sql"
```
