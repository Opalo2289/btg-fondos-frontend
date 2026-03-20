# BTG Pactual — Gestión de Fondos FPV/FIC

Aplicación web interactiva para la gestión de fondos de inversión (FPV/FIC) de clientes BTG Pactual, desarrollada con Angular 19.

## Tecnologías

- **Angular 19** — Framework frontend con componentes standalone
- **TypeScript 5.7** — Lenguaje tipado estrictamente
- **Angular Signals** — Gestión de estado reactivo sin librerías externas
- **SCSS** — Estilos personalizados siguiendo el design system BTG
- **Jest 29** — Pruebas unitarias con cobertura mínima del 70%

## Funcionalidades

### RF1 — Listado de fondos disponibles
Muestra los 5 fondos BTG con nombre, categoría (FPV/FIC) y monto mínimo de inversión.

### RF2 — Suscripción a un fondo
El usuario puede suscribirse si su saldo es suficiente. Se selecciona el método de notificación (email o SMS). El monto se deduce automáticamente del saldo.

### RF3 — Cancelación de suscripción
Permite cancelar la participación en un fondo activo. El monto se reintegra al saldo disponible.

### RF4 — Historial de transacciones
Registro completo de suscripciones y cancelaciones con fecha, monto y método de notificación.

### RF5 — Manejo de errores
Mensajes de error claros cuando el saldo es insuficiente. Feedback visual inmediato en cada acción.

## Fondos disponibles

| ID | Nombre | Monto mínimo | Categoría |
|----|--------|-------------|-----------|
| 1 | FPV_BTG_PACTUAL_RECAUDADORA | COP $75.000 | FPV |
| 2 | FPV_BTG_PACTUAL_ECOPETROL | COP $125.000 | FPV |
| 3 | DEUDAPRIVADA | COP $50.000 | FIC |
| 4 | FDO-ACCIONES | COP $250.000 | FIC |
| 5 | FPV_BTG_PACTUAL_DINAMICA | COP $100.000 | FPV |

> Saldo inicial del usuario: **COP $500.000**

## Requisitos previos

- Node.js 18.x o superior
- npm 9.x o superior

## Instalación y ejecución

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm start
# → http://localhost:4200
```

## Pruebas

```bash
# Ejecutar todas las pruebas
npm test

# Modo watch
npm run test:watch

# Con reporte de cobertura
npm run test:coverage
```

## Estructura del proyecto

```
src/
├── app/
│   ├── core/
│   │   └── services/
│   │       └── funds.service.ts       ← Estado global con Angular Signals
│   ├── shared/
│   │   └── components/
│   │       ├── header/                ← Navegación principal
│   │       ├── confirm-modal/         ← Modal de confirmación reutilizable
│   │       ├── skeleton-loader/       ← Loader animado
│   │       └── subscribe-modal/       ← Modal de suscripción con selección de notificación
│   └── features/
│       └── funds/
│           ├── models/                ← Fund, Transaction, tipos
│           └── pages/
│               ├── funds-list/        ← Vista principal
│               └── transaction-history/ ← Historial
└── styles/
    ├── _variables.scss                ← Design tokens BTG
    ├── _mixins.scss
    └── _base.scss
```

## Arquitectura y patrones

- **Standalone Components** — Sin NgModule, componentes autónomos con lazy loading
- **Angular Signals** — `signal()`, `computed()`, `.asReadonly()` para estado inmutable
- **Feature-based structure** — Organización por dominio de negocio
- **Reactive state** — `FundsService` centraliza saldo, suscripciones y transacciones sin backend

---

## Despliegue en AWS (S3 + CloudFront)

La aplicación es 100% estática (SPA), lo que permite un despliegue simple y económico en AWS S3 + CloudFront.

### Arquitectura de despliegue

```
ng build → dist/ → S3 Bucket → CloudFront CDN → Usuario
```

### Paso 1 — Build de producción

```bash
npm run build
# Genera: dist/btg-fondos/browser/
```

### Paso 2 — Crear bucket S3

```bash
aws s3 mb s3://btg-fondos-app --region us-east-1
```

Habilitar el hosting de sitio estático:

```bash
aws s3 website s3://btg-fondos-app \
  --index-document index.html \
  --error-document index.html
```

### Paso 3 — Configurar acceso público

Aplicar la siguiente política al bucket (via consola AWS o CLI):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::btg-fondos-app/*"
    }
  ]
}
```

```bash
aws s3api put-bucket-policy \
  --bucket btg-fondos-app \
  --policy file://bucket-policy.json
```

### Paso 4 — Subir archivos al bucket

```bash
aws s3 sync dist/btg-fondos/browser/ s3://btg-fondos-app --delete
```

### Paso 5 — Crear distribución CloudFront

```bash
aws cloudfront create-distribution \
  --origin-domain-name btg-fondos-app.s3-website-us-east-1.amazonaws.com \
  --default-root-object index.html
```

> Anotar el `DomainName` devuelto (ej: `d1234abcd.cloudfront.net`).

### Paso 6 — Configurar SPA routing en CloudFront

En la consola de CloudFront, ir a **Error Pages** y agregar:

| HTTP Error Code | Response Page Path | HTTP Response Code |
|-----------------|-------------------|-------------------|
| 403 | /index.html | 200 |
| 404 | /index.html | 200 |

Esto permite que rutas como `/fondos` e `/historial` funcionen al refrescar la página.

### Paso 7 — Invalidar caché (en cada nuevo deploy)

```bash
aws cloudfront create-invalidation \
  --distribution-id EXXXXXXXXXXXXX \
  --paths "/*"
```

### Flujo completo de re-deploy

```bash
npm run build
aws s3 sync dist/btg-fondos/browser/ s3://btg-fondos-app --delete
aws cloudfront create-invalidation --distribution-id EXXXXXXXXXXXXX --paths "/*"
```

### Costos estimados

- **S3**: prácticamente $0 para archivos estáticos de demo (~257 kB)
- **CloudFront**: free tier cubre 1 TB de transferencia y 10M solicitudes/mes
- **Total estimado**: < $1 USD/mes para tráfico de demostración

---

## Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `npm start` | Servidor de desarrollo en localhost:4200 |
| `npm run build` | Build de producción en dist/ |
| `npm test` | Pruebas unitarias con Jest |
| `npm run test:watch` | Pruebas en modo watch |
| `npm run test:coverage` | Pruebas con reporte de cobertura |
