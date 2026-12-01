package pe.edu.vallegrande.vg_ms_base.application.dto;

import java.util.List;

public record ImportResultDto(
        int totalProcessed,
        int successful,
        int failed,
        List<RowImportError> errors
) {
    public record RowImportError(int row, String detail) {
    }
}
