package pe.edu.vallegrande.vg_ms_base.application.service;

import pe.edu.vallegrande.vg_ms_base.application.dto.CategoryRequestDto;
import pe.edu.vallegrande.vg_ms_base.application.dto.CategoryResponseDto;

import java.util.List;

public interface CategoryService {

    List<CategoryResponseDto> findAll(String status);

    CategoryResponseDto findById(Long id);

    CategoryResponseDto create(CategoryRequestDto request);

    CategoryResponseDto update(Long id, CategoryRequestDto request);

    void delete(Long id);

    CategoryResponseDto restore(Long id);
}
