package pe.edu.vallegrande.vg_ms_base.application.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ItemRequestDto(
        @NotBlank @Size(max = 30) String code,
        @NotBlank @Size(max = 150) String name,
        @Size(max = 500) String description,
        @NotNull @DecimalMin(value = "0.00") BigDecimal amount,
        @NotNull @PositiveOrZero Integer quantity,
        @NotNull Long categoryId,
        @Pattern(regexp = "[AI]", message = "El estado debe ser 'A' o 'I'.") String status
) {
}
