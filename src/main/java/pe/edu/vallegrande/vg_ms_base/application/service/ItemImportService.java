package pe.edu.vallegrande.vg_ms_base.application.service;

import pe.edu.vallegrande.vg_ms_base.application.dto.ImportResultDto;
import org.springframework.web.multipart.MultipartFile;

public interface ItemImportService {

    ImportResultDto importItems(MultipartFile file);
}
