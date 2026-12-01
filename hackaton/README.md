# Taller Automotriz - Frontend

Frontend en Angular 19 con arquitectura clásica de `NgModule`. Administra clientes, vehículos, repuestos y servicios, órdenes de mantenimiento, historial por vehículo e importación/exportación.

## Desarrollo local

Requiere Node.js 22 y npm. Instala dependencias e inicia el servidor:

```bash
npm ci
npm start
```

La aplicación consume la API en `http://localhost:8080/api/v1`; la URL se configura en `src/environments/`. Swagger de desarrollo: `http://localhost:8080/swagger-ui.html`.

## Importar archivos

Se admiten archivos `.csv` y `.xlsx`; los encabezados de `status` son opcionales:

- Clientes: `documentNumber,firstName,lastName,phone,email,address`
- Vehículos: `plate,brand,model,year,color,customerId`
- Repuestos y servicios: `code,name,description,type,unitCost,stock,minStock`

Los valores de tipo de catálogo son `REPUESTO` o `SERVICIO`. Los reportes de órdenes e historiales se pueden exportar como PDF o Excel.

## Build y despliegue

```bash
npm run build
```

El build del navegador queda en `dist/hackaton/browser`. Para crear una imagen de producción:

```bash
docker build -t hackaton-frontend .
docker run --rm -p 80:80 hackaton-frontend
```

Nginx sirve los recursos estáticos y redirige rutas de cliente a `index.html` para soportar navegación SPA.

## Docker Compose

Desde la raíz del repositorio:

```bash
docker compose -f docker-compose/docker-composeFE.yml up -d --build
```

La interfaz queda disponible en `http://localhost:4200`. Para apuntar el contenedor a un backend en la nube, define `BACKEND_URL` con el protocolo, IP pública o dominio y puerto, sin añadir `/api`:

```bash
# En un archivo .env en la raíz del proyecto:
BACKEND_URL=http://<IP-PUBLICA>:8080

docker compose -f docker-compose/docker-composeFE.yml up -d --build
```

Compose configura Nginx para enviar `/api/...` al backend; Angular usa `/api/v1` en producción, por lo que las llamadas del navegador son del mismo origen y no requieren CORS entre frontend y backend.
