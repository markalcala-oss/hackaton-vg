# VG MS Base

Plantilla de microservicio con Java 25, Spring Boot y SQL Server. La estructura separa el dominio, las reglas de aplicación y la infraestructura para facilitar adaptar entidades y funciones.

## Mapa del proyecto

| Ruta | Responsabilidad |
|---|---|
| `domain/model` | Entidades JPA `Category` e `Item`, sus relaciones y timestamps. |
| `domain/enums` | Estados compartidos: `A` activo y `I` inactivo. |
| `domain/exception` | Excepciones del dominio y respuestas JSON uniformes para errores. |
| `application/dto` y `application/mapper` | Contratos de entrada/salida y conversión entre DTOs y entidades; la API no expone entidades. |
| `application/service` | Interfaces de CRUD, importación y exportación. |
| `application/service/impl` | Implementaciones: CRUD independiente de archivos; importación valida cada fila y reporta errores sin detener las demás. |
| `application/config` | CORS configurable y metadatos de OpenAPI/Swagger. |
| `infrastructure/repository` | Acceso a datos con Spring Data JPA y consultas derivadas. |
| `infrastructure/rest` | Controladores REST; `ItemFileController` mantiene las operaciones con archivos fuera del CRUD. |
| `infrastructure/client` | Reservado para futuros clientes externos; vacío por ahora. |

## Endpoints

| Recurso | Operaciones |
|---|---|
| `/api/v1/categories` | CRUD, filtro `?status=A` o `?status=I`, eliminación lógica y `PATCH /{id}/restore`. |
| `/api/v1/items` | CRUD, filtros opcionales `status` y `categoryId`, eliminación lógica y restauración. |
| `/api/v1/items/files/import` | `POST` multipart con campo `file`; acepta CSV y XLSX. |
| `/api/v1/items/files/export/excel` | `GET` genera XLSX; acepta filtro opcional `status`. |
| `/api/v1/items/files/export/pdf` | `GET` genera PDF; acepta filtro opcional `status`. |

En los listados, omitir `status` incluye todos los estados. El borrado cambia el estado a `I`, no elimina la fila; restaurar lo cambia a `A`. Swagger UI está en `/swagger-ui.html`.

### Formato de importación

La primera fila debe contener, en este orden:

```text
code,name,description,amount,quantity,categoryId,status
```

`status` puede omitirse; por defecto se usa `A`. Cada fila se valida y el resultado incluye total procesado, exitosos y errores con número de fila.

## Base de datos y configuración

- `sql/init_database.sql`: crea la base, tablas, restricciones, vista `vw_items_detail` y datos de ejemplo. Puede ejecutarse nuevamente sin borrar los registros existentes.
- `src/main/resources/application.yaml`: configura SQL Server, JPA, puerto, carga de archivos y CORS mediante variables de entorno.
- `.env.example`: ejemplo de `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `SERVER_PORT` y `CORS_ALLOWED_ORIGINS`.
- `Dockerfile`: compilación Maven en una etapa y ejecución con JRE 25 en la segunda.

## Ejecutar

1. Configure las variables de entorno y ejecute `sql/init_database.sql` en SQL Server.
2. Compile: `mvn clean package -DskipTests`.
3. Inicie: `java -jar target/vg-ms-base-0.0.1-SNAPSHOT.jar`.

Por defecto, la API usa el puerto `8080` y CORS permite `http://localhost:4200`. Para más detalles de inicio, consulte [HELP.md](HELP.md).

## Ejecutar con Docker Compose (Windows / PowerShell)

1. Abra Docker Desktop y espere hasta que indique que el motor está en ejecución.
2. Revise `.env`: `DB_PASSWORD` debe ser una contraseña segura aceptada por SQL Server y `DB_NAME` debe ser `vg_ms_base`. El Compose acepta `DB_USERNAME` o `DB_USER` para el usuario; el valor predeterminado es `sa`.
3. Desde la raíz del proyecto, inicie la base de datos:

   ```powershell
   docker compose --env-file .env -f .\docker-compose\docker-composeBD.yml up -d
   ```

4. Espere hasta que `docker compose --env-file .env -f .\docker-compose\docker-composeBD.yml ps` muestre SQL Server como `healthy`.
5. Copie y ejecute el script inicial. `sqlcmd` solicitará la contraseña de `sa` si no se proporciona en el comando:

   ```powershell
   docker cp .\sql\init_database.sql vg-ms-base-db:/tmp/init_database.sql
   docker exec -it vg-ms-base-db /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C -i /tmp/init_database.sql
   ```

6. Construya e inicie el backend:

   ```powershell
   docker compose --env-file .env -f .\docker-compose\docker-composeBD.yml -f .\docker-compose\docker-composeBE.yml up -d --build
   ```

7. Pruebe `http://localhost:8080/swagger-ui.html`. Revise los registros con `docker compose --env-file .env -f .\docker-compose\docker-composeBD.yml -f .\docker-compose\docker-composeBE.yml logs -f`.

Para detener los servicios use el mismo comando de Compose con `down`. Los datos persisten en el volumen `sqlserver_data`; no agregue `--volumes` si desea conservarlos. La base de datos se publica en el puerto definido por `DB_PORT` (predeterminado `1433`) y la API en `PORT` o `SERVER_PORT` (predeterminado `8080`).
