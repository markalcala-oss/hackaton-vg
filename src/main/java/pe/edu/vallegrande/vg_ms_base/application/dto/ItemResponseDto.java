package pe.edu.vallegrande.vg_ms_base.application.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ItemResponseDto(
        Long id,
        String code,
        String name,
        String description,
        BigDecimal amount,
        Integer quantity,
        Long categoryId,
        String categoryName,
        String status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
