package pe.edu.vallegrande.vg_ms_base.infrastructure.repository;

import pe.edu.vallegrande.vg_ms_base.domain.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findByStatus(String status);

    Optional<Category> findByCode(String code);

    boolean existsByCode(String code);
}
