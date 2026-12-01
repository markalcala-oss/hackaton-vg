package pe.edu.vallegrande.vg_ms_base.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CategoryRequestDto(
        @NotBlank @Size(max = 20) String code,
        @NotBlank @Size(max = 100) String name,
        @Size(max = 255) String description,
        @Pattern(regexp = "[AI]", message = "El estado debe ser 'A' o 'I'.") String status
) {
}
