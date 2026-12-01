package pe.edu.vallegrande.vg_ms_base.application.service;

import pe.edu.vallegrande.vg_ms_base.application.dto.ItemRequestDto;
import pe.edu.vallegrande.vg_ms_base.application.dto.ItemResponseDto;

import java.util.List;

public interface ItemService {

    List<ItemResponseDto> findAll(String status, Long categoryId);

    ItemResponseDto findById(Long id);

    ItemResponseDto create(ItemRequestDto request);

    ItemResponseDto update(Long id, ItemRequestDto request);

    void delete(Long id);

    ItemResponseDto restore(Long id);
}
