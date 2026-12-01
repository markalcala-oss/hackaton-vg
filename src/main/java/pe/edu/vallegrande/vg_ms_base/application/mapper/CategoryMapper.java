package pe.edu.vallegrande.vg_ms_base.application.mapper;

import pe.edu.vallegrande.vg_ms_base.application.dto.CategoryRequestDto;
import pe.edu.vallegrande.vg_ms_base.application.dto.CategoryResponseDto;
import pe.edu.vallegrande.vg_ms_base.domain.model.Category;

public final class CategoryMapper {

    private CategoryMapper() {
    }

    public static Category toEntity(CategoryRequestDto request) {
        Category category = new Category();
        updateEntity(category, request);
        return category;
    }

    public static void updateEntity(Category category, CategoryRequestDto request) {
        category.setCode(request.code().trim());
        category.setName(request.name().trim());
        category.setDescription(request.description());
        if (request.status() != null) {
            category.setStatus(request.status());
        }
    }

    public static CategoryResponseDto toResponse(Category category) {
        return new CategoryResponseDto(category.getId(), category.getCode(), category.getName(),
                category.getDescription(), category.getStatus(), category.getCreatedAt(), category.getUpdatedAt());
    }
}
