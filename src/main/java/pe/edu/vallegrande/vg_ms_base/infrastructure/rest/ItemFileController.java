package pe.edu.vallegrande.vg_ms_base.infrastructure.rest;

import pe.edu.vallegrande.vg_ms_base.application.dto.ImportResultDto;
import pe.edu.vallegrande.vg_ms_base.application.service.ItemExportService;
import pe.edu.vallegrande.vg_ms_base.application.service.ItemImportService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/items/files")
public class ItemFileController {

    private static final MediaType XLSX_MEDIA_TYPE =
            MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");

    private final ItemImportService itemImportService;
    private final ItemExportService itemExportService;

    public ItemFileController(ItemImportService itemImportService, ItemExportService itemExportService) {
        this.itemImportService = itemImportService;
        this.itemExportService = itemExportService;
    }

    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ImportResultDto importItems(@RequestParam("file") MultipartFile file) {
        return itemImportService.importItems(file);
    }

    @GetMapping("/export/excel")
    public ResponseEntity<byte[]> exportExcel(@RequestParam(required = false) String status) {
        byte[] file = itemExportService.exportExcel(status);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=items.xlsx")
                .contentType(XLSX_MEDIA_TYPE)
                .body(file);
    }

    @GetMapping("/export/pdf")
    public ResponseEntity<byte[]> exportPdf(@RequestParam(required = false) String status) {
        byte[] file = itemExportService.exportPdf(status);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=items.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(file);
    }
}
