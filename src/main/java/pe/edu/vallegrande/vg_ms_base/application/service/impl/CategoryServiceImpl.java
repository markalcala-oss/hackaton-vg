package pe.edu.vallegrande.vg_ms_base.application.service.impl;

import pe.edu.vallegrande.vg_ms_base.application.dto.CategoryRequestDto;
import pe.edu.vallegrande.vg_ms_base.application.dto.CategoryResponseDto;
import pe.edu.vallegrande.vg_ms_base.application.mapper.CategoryMapper;
import pe.edu.vallegrande.vg_ms_base.application.service.CategoryService;
import pe.edu.vallegrande.vg_ms_base.domain.enums.RecordStatus;
import pe.edu.vallegrande.vg_ms_base.domain.exception.ResourceNotFoundException;
import pe.edu.vallegrande.vg_ms_base.domain.model.Category;
import pe.edu.vallegrande.vg_ms_base.infrastructure.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryServiceImpl(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponseDto> findAll(String status) {
        List<Category> categories = status == null
                ? categoryRepository.findAll()
                : categoryRepository.findByStatus(RecordStatus.fromCode(status).getCode());
        return categories.stream().map(CategoryMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponseDto findById(Long id) {
        return CategoryMapper.toResponse(getCategory(id));
    }

    @Override
    public CategoryResponseDto create(CategoryRequestDto request) {
        return CategoryMapper.toResponse(categoryRepository.save(CategoryMapper.toEntity(request)));
    }

    @Override
    public CategoryResponseDto update(Long id, CategoryRequestDto request) {
        Category category = getCategory(id);
        CategoryMapper.updateEntity(category, request);
        return CategoryMapper.toResponse(categoryRepository.save(category));
    }

    @Override
    public void delete(Long id) {
        Category category = getCategory(id);
        category.setStatus(RecordStatus.INACTIVE.getCode());
        categoryRepository.save(category);
    }

    @Override
    public CategoryResponseDto restore(Long id) {
        Category category = getCategory(id);
        category.setStatus(RecordStatus.ACTIVE.getCode());
        return CategoryMapper.toResponse(categoryRepository.save(category));
    }

    private Category getCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No se encontró la categoría con id " + id + "."));
    }
}
