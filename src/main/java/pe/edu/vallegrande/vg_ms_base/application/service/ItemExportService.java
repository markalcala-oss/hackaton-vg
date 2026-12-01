package pe.edu.vallegrande.vg_ms_base.application.service;

public interface ItemExportService {

    byte[] exportExcel(String status);

    byte[] exportPdf(String status);
}
