package pe.edu.vallegrande.vg_ms_base.infrastructure.rest;

import jakarta.validation.Valid;
import pe.edu.vallegrande.vg_ms_base.application.dto.ItemRequestDto;
import pe.edu.vallegrande.vg_ms_base.application.dto.ItemResponseDto;
import pe.edu.vallegrande.vg_ms_base.application.service.ItemService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/items")
public class ItemController {

    private final ItemService itemService;

    public ItemController(ItemService itemService) {
        this.itemService = itemService;
    }

    @GetMapping
    public List<ItemResponseDto> findAll(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long categoryId) {
        return itemService.findAll(status, categoryId);
    }

    @GetMapping("/{id}")
    public ItemResponseDto findById(@PathVariable Long id) {
        return itemService.findById(id);
    }

    @PostMapping
    public ResponseEntity<ItemResponseDto> create(@Valid @RequestBody ItemRequestDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(itemService.create(request));
    }

    @PutMapping("/{id}")
    public ItemResponseDto update(@PathVariable Long id, @Valid @RequestBody ItemRequestDto request) {
        return itemService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        itemService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/restore")
    public ItemResponseDto restore(@PathVariable Long id) {
        return itemService.restore(id);
    }
}
