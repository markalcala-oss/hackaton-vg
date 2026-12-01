package pe.edu.vallegrande.vg_ms_base.application.dto;

import java.time.LocalDateTime;

public record CategoryResponseDto(
        Long id,
        String code,
        String name,
        String description,
        String status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
