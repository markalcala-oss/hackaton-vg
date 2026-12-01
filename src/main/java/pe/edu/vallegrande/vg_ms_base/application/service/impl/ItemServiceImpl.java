package pe.edu.vallegrande.vg_ms_base.application.service.impl;

import pe.edu.vallegrande.vg_ms_base.application.dto.ItemRequestDto;
import pe.edu.vallegrande.vg_ms_base.application.dto.ItemResponseDto;
import pe.edu.vallegrande.vg_ms_base.application.mapper.ItemMapper;
import pe.edu.vallegrande.vg_ms_base.application.service.ItemService;
import pe.edu.vallegrande.vg_ms_base.domain.enums.RecordStatus;
import pe.edu.vallegrande.vg_ms_base.domain.exception.ResourceNotFoundException;
import pe.edu.vallegrande.vg_ms_base.domain.model.Category;
import pe.edu.vallegrande.vg_ms_base.domain.model.Item;
import pe.edu.vallegrande.vg_ms_base.infrastructure.repository.CategoryRepository;
import pe.edu.vallegrande.vg_ms_base.infrastructure.repository.ItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ItemServiceImpl implements ItemService {

    private final ItemRepository itemRepository;
    private final CategoryRepository categoryRepository;

    public ItemServiceImpl(ItemRepository itemRepository, CategoryRepository categoryRepository) {
        this.itemRepository = itemRepository;
        this.categoryRepository = categoryRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ItemResponseDto> findAll(String status, Long categoryId) {
        String normalizedStatus = status == null ? null : RecordStatus.fromCode(status).getCode();
        List<Item> items;
        if (categoryId != null && normalizedStatus != null) {
            items = itemRepository.findByCategory_IdAndStatus(categoryId, normalizedStatus);
        } else if (categoryId != null) {
            items = itemRepository.findByCategory_Id(categoryId);
        } else if (normalizedStatus != null) {
            items = itemRepository.findByStatus(normalizedStatus);
        } else {
            items = itemRepository.findAll();
        }
        return items.stream().map(ItemMapper::toResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ItemResponseDto findById(Long id) {
        return ItemMapper.toResponse(getItem(id));
    }

    @Override
    public ItemResponseDto create(ItemRequestDto request) {
        Category category = getCategory(request.categoryId());
        return ItemMapper.toResponse(itemRepository.save(ItemMapper.toEntity(request, category)));
    }

    @Override
    public ItemResponseDto update(Long id, ItemRequestDto request) {
        Item item = getItem(id);
        Category category = getCategory(request.categoryId());
        ItemMapper.updateEntity(item, request, category);
        return ItemMapper.toResponse(itemRepository.save(item));
    }

    @Override
    public void delete(Long id) {
        Item item = getItem(id);
        item.setStatus(RecordStatus.INACTIVE.getCode());
        itemRepository.save(item);
    }

    @Override
    public ItemResponseDto restore(Long id) {
        Item item = getItem(id);
        item.setStatus(RecordStatus.ACTIVE.getCode());
        return ItemMapper.toResponse(itemRepository.save(item));
    }

    private Item getItem(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No se encontró el artículo con id " + id + "."));
    }

    private Category getCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("No se encontró la categoría con id " + id + "."));
    }
}
