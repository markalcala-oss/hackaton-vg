package pe.edu.vallegrande.vg_ms_base.infrastructure.repository;

import pe.edu.vallegrande.vg_ms_base.domain.model.Item;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ItemRepository extends JpaRepository<Item, Long> {

    List<Item> findByStatus(String status);

    Optional<Item> findByCode(String code);

    List<Item> findByCategory_Id(Long categoryId);

    List<Item> findByCategory_IdAndStatus(Long categoryId, String status);
}
