# API de Gestión de Pólizas de Salud

API REST desarrollada con Node.js, TypeScript, Express y SQLite para la gestión de pólizas de salud.

---

## 🔧 Requisitos Previos

- **Node.js** >= 16.x
- **npm** >= 8.x

Verifica tu versión:
```bash
node --version
npm --version
```

---

## 📦 Instalación

### 1. Clonar o extraer el proyecto

```bash
# Clonar el repositorio
git clone <repository-url>
cd polizas-api
```

### 2. Instalar dependencias

```bash
npm install
```

Esto instalará todas las dependencias necesarias incluyendo:
- Express, TypeScript, SQLite
- Dependencias de desarrollo (Jest, ts-node, nodemon)

---

## 🚀 Ejecución del Proyecto

### Modo Desarrollo (recomendado)

```bash
npm run dev
```

El servidor se iniciará en `http://localhost:3000` con hot-reload automático.

### Modo Producción

```bash
# 1. Compilar TypeScript a JavaScript
npm run build

# 2. Ejecutar el servidor
npm start
```

### Verificar que funciona

```bash
# Abrir en el navegador
http://localhost:3000

```

---

## 🧪 Pruebas Unitarias

### Ejecutar todos los tests

```bash
npm test
```

Resultado esperado:
```
Test Suites: 3 passed, 3 total
Tests:       82 passed, 82 total
Coverage:    91.91%
Time:        ~4-7 segundos
```

### Tests por tipo

```bash
# Solo tests unitarios (validaciones y repositorio)
npm run test:unit

# Solo tests de integración (endpoints API)
npm run test:integration

# Tests con reporte de cobertura
npm run test:coverage

# Tests en modo watch
npm run test:watch
```

### Estructura de tests

```
tests/
├── unit/
│   ├── validation.test.ts        (38 tests - validaciones)
│   └── PolicyRepository.test.ts  (22 tests - repositorio)
└── integration/
    └── api.test.ts               (22 tests - endpoints)
```

### Cobertura de código

| Módulo | Cobertura |
|--------|-----------|
| repositories | 100% |
| routes | 100% |
| controllers | 92.85% |
| utils | 90% |
| middlewares | 88.23% |
| **TOTAL** | **91.91%** |

---

## 📝 Uso de la API

### Endpoints disponibles

#### 1. Crear póliza
```bash
POST /api/policies
Content-Type: application/json

{
  "rutTitular": "11.111.111-1",
  "fechaEmision": "2025-10-22",
  "planSalud": "FONASA",
  "prima": 50000
}
```

#### 2. Listar pólizas
```bash
# Todas las pólizas
GET /api/policies

# Filtrar por estado
GET /api/policies?estado=activa

# Filtrar por fecha
GET /api/policies?fechaEmision=2025-10-22

# Filtrar por rango de fechas
GET /api/policies?fechaDesde=2025-10-01&fechaHasta=2025-10-31
```

#### 3. Consultar póliza por ID
```bash
GET /api/policies/{id}
```

#### 4. Actualizar estado de póliza
```bash
PUT /api/policies/{id}/status
Content-Type: application/json

{
  "estado": "activa"
}
```

### Transiciones de estado válidas

```
emitida → activa    ✅
emitida → anulada   ✅
activa  → anulada   ✅
activa  → emitida   ❌
anulada → cualquier ❌
```

---

## 🎓 Decisiones Técnicas

### 1. Base de Datos: SQLite con sql.js

**Decisión:** Usar `sql.js` (SQLite compilado a WebAssembly)

**Razones:**
- ✅ **Sin compilación nativa**: Evita problemas con node-gyp
- ✅ **Portabilidad**: Funciona en cualquier sistema operativo
- ✅ **Simplicidad**: Ideal para el alcance del proyecto
- ✅ **Persistencia**: Base de datos en archivo físico
- ✅ **Cero configuración**: No requiere servidor de BD

**Alternativas consideradas:**
- `better-sqlite3`: Requiere compilación nativa
- `sqlite3`: Problemas con node-gyp en algunos sistemas
- PostgreSQL/MySQL: Sobrecarga para este proyecto

---

### 2. Arquitectura: MVC + Repository Pattern

**Decisión:** Separar el Repository Pattern en su propia capa

**Estructura:**
```
src/
├── models/          # Interfaces y tipos (dominio)
├── repositories/    # Acceso a datos (persistencia)
├── controllers/     # Lógica de negocio
├── routes/          # Definición de endpoints
└── middlewares/     # Validación y errores
```

**Razones:**
- ✅ **Separación de responsabilidades**: Cada capa tiene un propósito único
- ✅ **Testeable**: Fácil hacer mocks del repositorio
- ✅ **Mantenible**: Cambios en BD no afectan el dominio
- ✅ **Escalable**: Patrón usado en frameworks profesionales
- ✅ **Clean Architecture**: Sigue principios SOLID

**Inspiración:** Spring Boot, NestJS, Laravel, Django

---

### 3. Validaciones en Capas

**Decisión:** Validaciones distribuidas en dos niveles

**Nivel 1 - Middleware:**
- Valida formato y estructura de datos
- RUT chileno con algoritmo Módulo 11
- Fechas en formato ISO
- Tipos de datos correctos

**Nivel 2 - Repository:**
- Valida reglas de negocio
- Transiciones de estado válidas
- Integridad de datos

**Razones:**
- ✅ **Seguridad**: Validación temprana previene errores
- ✅ **Claridad**: Separación entre formato y lógica de negocio
- ✅ **Reutilizable**: Validaciones compartidas
- ✅ **Mensajes claros**: Errores específicos y útiles

---

### 4. Manejo Centralizado de Errores

**Decisión:** Middleware único para todos los errores

```typescript
app.use(errorHandler);
```

**Razones:**
- ✅ **DRY**: Sin duplicación de código
- ✅ **Consistencia**: Formato uniforme de errores
- ✅ **Mantenible**: Cambios en un solo lugar
- ✅ **Logging**: Fácil agregar monitoreo

**Tipos de errores manejados:**
- 400 Bad Request (validación)
- 404 Not Found (recurso no existe)
- 500 Internal Server Error (errores inesperados)

---

### 5. TypeScript Estricto

**Decisión:** TypeScript sin usar `any`

**Configuración:**
```json
{
  "strict": true,
  "noImplicitAny": true,
  "strictNullChecks": true
}
```

**Razones:**
- ✅ **Type safety**: Previene errores en tiempo de compilación
- ✅ **IntelliSense**: Mejor experiencia de desarrollo
- ✅ **Documentación implícita**: Tipos autodocumentan el código
- ✅ **Refactoring seguro**: IDE detecta problemas

---

### 6. UUID con crypto nativo

**Decisión:** Usar `crypto.randomUUID()` en lugar de librería `uuid`

```typescript
import { randomUUID } from 'crypto';
const id = randomUUID();
```

**Razones:**
- ✅ **Sin dependencias**: Función nativa de Node.js 14.17+
- ✅ **Más rápido**: No requiere paquete externo
- ✅ **Estándar**: UUID v4 RFC 4122
- ✅ **Cero configuración**: Funciona inmediatamente

**Alternativa:** `uuid` v9 si necesitas Node.js < 14.17

---

### 7. Testing: Jest + Supertest

**Decisión:** Suite completa de tests con 91.91% cobertura

**Tests implementados:**
- 38 tests unitarios (validaciones)
- 22 tests unitarios (repositorio)
- 22 tests de integración (API)

**Razones:**
- ✅ **Confiabilidad**: Detecta errores antes de producción
- ✅ **Documentación viva**: Tests muestran cómo usar el código
- ✅ **Refactoring seguro**: Cambios sin romper funcionalidad
- ✅ **Calidad**: Cobertura >90% es estándar de la industria

---

### 8. Máquina de Estados para Transiciones

**Decisión:** Validación estricta de cambios de estado

```typescript
const validTransitions = {
  'emitida': ['activa', 'anulada'],
  'activa': ['anulada'],
  'anulada': []
};
```

**Razones:**
- ✅ **Integridad**: Previene estados inválidos
- ✅ **Auditable**: Transiciones claras y trazables
- ✅ **Lógica de negocio**: Refleja reglas del dominio
- ✅ **Predecible**: Comportamiento determinístico

---

### 9. Prepared Statements (SQL)

**Decisión:** Siempre usar prepared statements para queries

```typescript
const stmt = db.prepare('SELECT * FROM policies WHERE id = ?');
stmt.bind([id]);
```

**Razones:**
- ✅ **Seguridad**: Previene SQL injection
- ✅ **Performance**: Queries precompiladas
- ✅ **Correctitud**: Escapa valores automáticamente

---

### 10. Índices en Base de Datos

**Decisión:** Índices en campos frecuentemente consultados

```sql
CREATE INDEX idx_policies_estado ON policies(estado);
CREATE INDEX idx_policies_fechaEmision ON policies(fechaEmision);
```

**Razones:**
- ✅ **Performance**: Búsquedas más rápidas
- ✅ **Escalabilidad**: Mejora con volumen de datos
- ✅ **Filtros**: Optimiza queries con WHERE

---

## 📁 Estructura del Proyecto

```
polizas-api/
├── src/
│   ├── models/              # Interfaces y tipos de datos
│   │   └── Policy.ts
│   ├── repositories/        # Capa de acceso a datos
│   │   └── PolicyRepository.ts
│   ├── controllers/         # Lógica de negocio
│   │   └── policy.controller.ts
│   ├── routes/              # Definición de endpoints
│   │   └── policy.routes.ts
│   ├── middlewares/         # Validaciones y errores
│   │   ├── validation.middleware.ts
│   │   └── error.middleware.ts
│   ├── database/            # Configuración de BD
│   │   └── db.ts
│   ├── utils/               # Utilidades
│   │   └── validation.ts
│   └── index.ts             # Punto de entrada
├── tests/
│   ├── unit/                # Tests unitarios
│   │   ├── validation.test.ts
│   │   └── PolicyRepository.test.ts
│   └── integration/         # Tests de integración
│       └── api.test.ts
├── package.json             # Dependencias y scripts
├── tsconfig.json            # Configuración TypeScript
├── jest.config.js           # Configuración Jest
├── README.md                # Este archivo
└── TESTING.md               # Documentación de tests
```

---

## 🛠️ Scripts Disponibles

```bash
npm run dev          # Desarrollo con hot-reload
npm run build        # Compilar TypeScript
npm start            # Ejecutar en producción
npm test             # Ejecutar todos los tests
npm run test:unit    # Tests unitarios
npm run test:integration  # Tests de integración
npm run test:coverage     # Tests con cobertura
npm run test:watch   # Tests en modo watch
```

---

## 📊 Características Técnicas

- ✅ **Arquitectura limpia** con separación de responsabilidades
- ✅ **Repository Pattern** en capa dedicada
- ✅ **Validación de RUT chileno** con algoritmo Módulo 11
- ✅ **Máquina de estados** para transiciones
- ✅ **TypeScript estricto** sin `any`
- ✅ **Manejo centralizado** de errores
- ✅ **Prepared statements** para prevenir SQL injection
- ✅ **Tests completos** con 91.91% cobertura
- ✅ **Sin dependencias** problemáticas (crypto nativo)
- ✅ **Documentación exhaustiva**

---

## 📝 Notas Adicionales

### Variables de Entorno

Crea un archivo `.env` (opcional):
```env
PORT=3000
NODE_ENV=development
```

### Base de Datos

La base de datos SQLite se crea automáticamente en:
```
data/policies.sqlite
```

Si quieres reiniciar la BD, simplemente elimina este archivo.

### Formato de RUT

El RUT chileno debe tener dígito verificador válido. Ejemplos:
- `11.111.111-1` ✅
- `1.000.005-K` ✅
- `11111111-1` ✅

---

## ✨ Conclusión

Este proyecto implementa una API REST profesional con:
- Arquitectura escalable y mantenible
- Validaciones robustas
- Tests completos (91.91% cobertura)
- Decisiones técnicas bien fundamentadas
- Documentación exhaustiva

**¡Listo para producción con mejoras adicionales según necesidad!** 🚀