package pe.edu.vallegrande.vg_ms_base.application.mapper;

import pe.edu.vallegrande.vg_ms_base.application.dto.ItemRequestDto;
import pe.edu.vallegrande.vg_ms_base.application.dto.ItemResponseDto;
import pe.edu.vallegrande.vg_ms_base.domain.model.Category;
import pe.edu.vallegrande.vg_ms_base.domain.model.Item;

public final class ItemMapper {

    private ItemMapper() {
    }

    public static Item toEntity(ItemRequestDto request, Category category) {
        Item item = new Item();
        updateEntity(item, request, category);
        return item;
    }

    public static void updateEntity(Item item, ItemRequestDto request, Category category) {
        item.setCode(request.code().trim());
        item.setName(request.name().trim());
        item.setDescription(request.description());
        item.setAmount(request.amount());
        item.setQuantity(request.quantity());
        item.setCategory(category);
        if (request.status() != null) {
            item.setStatus(request.status());
        }
    }

    public static ItemResponseDto toResponse(Item item) {
        return new ItemResponseDto(item.getId(), item.getCode(), item.getName(), item.getDescription(),
                item.getAmount(), item.getQuantity(), item.getCategory().getId(), item.getCategory().getName(),
                item.getStatus(), item.getCreatedAt(), item.getUpdatedAt());
    }
}
