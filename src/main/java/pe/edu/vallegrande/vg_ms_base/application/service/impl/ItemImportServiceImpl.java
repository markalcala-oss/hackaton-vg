package pe.edu.vallegrande.vg_ms_base.application.service.impl;

import com.opencsv.CSVReader;
import com.opencsv.exceptions.CsvValidationException;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import pe.edu.vallegrande.vg_ms_base.application.dto.ImportResultDto;
import pe.edu.vallegrande.vg_ms_base.application.dto.ItemRequestDto;
import pe.edu.vallegrande.vg_ms_base.application.mapper.ItemMapper;
import pe.edu.vallegrande.vg_ms_base.application.service.ItemImportService;
import pe.edu.vallegrande.vg_ms_base.domain.enums.RecordStatus;
import pe.edu.vallegrande.vg_ms_base.domain.exception.BusinessException;
import pe.edu.vallegrande.vg_ms_base.domain.model.Category;
import pe.edu.vallegrande.vg_ms_base.infrastructure.repository.CategoryRepository;
import pe.edu.vallegrande.vg_ms_base.infrastructure.repository.ItemRepository;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class ItemImportServiceImpl implements ItemImportService {

    private static final List<String> REQUIRED_HEADERS =
            List.of("code", "name", "description", "amount", "quantity", "categoryid");

    private final ItemRepository itemRepository;
    private final CategoryRepository categoryRepository;
    private final Validator validator;

    public ItemImportServiceImpl(ItemRepository itemRepository, CategoryRepository categoryRepository,
                                 Validator validator) {
        this.itemRepository = itemRepository;
        this.categoryRepository = categoryRepository;
        this.validator = validator;
    }

    @Override
    public ImportResultDto importItems(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Debe adjuntar un archivo CSV o XLSX no vacío.");
        }

        String filename = file.getOriginalFilename();
        if (filename == null) {
            throw new BusinessException("El archivo debe tener una extensión .csv o .xlsx.");
        }

        ImportAccumulator result = new ImportAccumulator();
        String extension = filename.substring(filename.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        try {
            switch (extension) {
                case "csv" -> importCsv(file, result);
                case "xlsx" -> importExcel(file, result);
                default -> throw new BusinessException("Formato no soportado. Use archivos .csv o .xlsx.");
            }
        } catch (IOException | CsvValidationException exception) {
            throw new BusinessException("No se pudo leer el archivo de importación.", exception);
        }
        return result.toDto();
    }

    private void importCsv(MultipartFile file, ImportAccumulator result)
            throws IOException, CsvValidationException {
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8));
             CSVReader csv = new CSVReader(reader)) {
            String[] headers = csv.readNext();
            validateHeaders(headers);
            String[] row;
            int rowNumber = 1;
            while ((row = csv.readNext()) != null) {
                rowNumber++;
                if (!isBlank(row)) {
                    processRow(rowNumber, row, result);
                }
            }
        }
    }

    private void importExcel(MultipartFile file, ImportAccumulator result) throws IOException {
        try (XSSFWorkbook workbook = new XSSFWorkbook(file.getInputStream())) {
            if (workbook.getNumberOfSheets() == 0) {
                throw new BusinessException("El archivo XLSX no contiene hojas.");
            }
            var sheet = workbook.getSheetAt(0);
            Row header = sheet.getRow(0);
            validateHeaders(toCells(header, new DataFormatter()));
            DataFormatter formatter = new DataFormatter();
            for (int index = 1; index <= sheet.getLastRowNum(); index++) {
                Row row = sheet.getRow(index);
                String[] values = toCells(row, formatter);
                if (!isBlank(values)) {
                    processRow(index + 1, values, result);
                }
            }
        }
    }

    private void validateHeaders(String[] headers) {
        if (headers == null || headers.length < REQUIRED_HEADERS.size()) {
            throw new BusinessException("El encabezado debe incluir: code,name,description,amount,quantity,categoryId.");
        }
        for (int index = 0; index < REQUIRED_HEADERS.size(); index++) {
            String actual = headers[index] == null ? "" : headers[index].trim().toLowerCase(Locale.ROOT);
            if (index == 0) {
                actual = actual.replace("\uFEFF", "");
            }
            if (!REQUIRED_HEADERS.get(index).equals(actual)) {
                throw new BusinessException("Encabezado inválido: se esperaba code,name,description,amount,quantity,categoryId,status.");
            }
        }
        if (headers.length > REQUIRED_HEADERS.size()
                && (headers[REQUIRED_HEADERS.size()] == null
                || !"status".equalsIgnoreCase(headers[REQUIRED_HEADERS.size()].trim()))) {
            throw new BusinessException("La séptima columna, si se incluye, debe llamarse status.");
        }
    }

    private String[] toCells(Row row, DataFormatter formatter) {
        if (row == null) {
            return new String[0];
        }
        int size = Math.max(row.getLastCellNum(), 0);
        String[] values = new String[size];
        for (int index = 0; index < size; index++) {
            values[index] = formatter.formatCellValue(row.getCell(index)).trim();
        }
        return values;
    }

    private void processRow(int rowNumber, String[] values, ImportAccumulator result) {
        result.totalProcessed++;
        try {
            if (values.length < REQUIRED_HEADERS.size()) {
                throw new IllegalArgumentException("La fila debe tener al menos 6 columnas.");
            }
            String status = values.length > 6 && !values[6].isBlank()
                    ? RecordStatus.fromCode(values[6].trim().toUpperCase(Locale.ROOT)).getCode()
                    : RecordStatus.ACTIVE.getCode();
            ItemRequestDto request = new ItemRequestDto(
                    value(values, 0), value(values, 1), value(values, 2),
                    new BigDecimal(value(values, 3)), Integer.valueOf(value(values, 4)),
                    Long.valueOf(value(values, 5)), status);
            Set<ConstraintViolation<ItemRequestDto>> violations = validator.validate(request);
            if (!violations.isEmpty()) {
                String detail = violations.stream()
                        .map(violation -> violation.getPropertyPath() + ": " + violation.getMessage())
                        .sorted()
                        .reduce((first, next) -> first + "; " + next)
                        .orElse("Datos inválidos.");
                throw new IllegalArgumentException(detail);
            }
            if (itemRepository.findByCode(request.code().trim()).isPresent()) {
                throw new IllegalArgumentException("Ya existe un artículo con el código " + request.code() + ".");
            }
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new IllegalArgumentException(
                            "No existe la categoría con id " + request.categoryId() + "."));
            itemRepository.save(ItemMapper.toEntity(request, category));
            result.successful++;
        } catch (NumberFormatException exception) {
            result.addError(rowNumber, "El importe, la cantidad o el categoryId tiene un formato inválido.");
        } catch (IllegalArgumentException exception) {
            result.addError(rowNumber, exception.getMessage());
        } catch (DataIntegrityViolationException exception) {
            result.addError(rowNumber, "El registro viola una restricción de integridad (por ejemplo, código duplicado).");
        }
    }

    private String value(String[] row, int index) {
        return row[index] == null ? "" : row[index].trim();
    }

    private boolean isBlank(String[] row) {
        for (String value : row) {
            if (value != null && !value.isBlank()) {
                return false;
            }
        }
        return true;
    }

    private static class ImportAccumulator {
        private int totalProcessed;
        private int successful;
        private final List<ImportResultDto.RowImportError> errors = new ArrayList<>();

        private void addError(int row, String detail) {
            errors.add(new ImportResultDto.RowImportError(row, detail));
        }

        private ImportResultDto toDto() {
            return new ImportResultDto(totalProcessed, successful, errors.size(), List.copyOf(errors));
        }
    }
}
