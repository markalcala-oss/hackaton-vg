package pe.edu.vallegrande.vg_ms_base.application.service.impl;

import com.lowagie.text.Document;
import com.lowagie.text.DocumentException;
import com.lowagie.text.Font;
import com.lowagie.text.Paragraph;
import com.lowagie.text.Phrase;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import pe.edu.vallegrande.vg_ms_base.application.dto.ItemResponseDto;
import pe.edu.vallegrande.vg_ms_base.application.mapper.ItemMapper;
import pe.edu.vallegrande.vg_ms_base.application.service.ItemExportService;
import pe.edu.vallegrande.vg_ms_base.domain.enums.RecordStatus;
import pe.edu.vallegrande.vg_ms_base.domain.model.Item;
import pe.edu.vallegrande.vg_ms_base.infrastructure.repository.ItemRepository;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Service
public class ItemExportServiceImpl implements ItemExportService {

    private static final List<String> HEADERS =
            List.of("ID", "Código", "Nombre", "Categoría", "Importe", "Cantidad", "Estado");

    private final ItemRepository itemRepository;

    public ItemExportServiceImpl(ItemRepository itemRepository) {
        this.itemRepository = itemRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] exportExcel(String status) {
        List<ItemResponseDto> items = findItems(status);
        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            var sheet = workbook.createSheet("Artículos");
            CellStyle headerStyle = workbook.createCellStyle();
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            var headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerStyle.setFont(headerFont);

            Row header = sheet.createRow(0);
            for (int column = 0; column < HEADERS.size(); column++) {
                var cell = header.createCell(column);
                cell.setCellValue(HEADERS.get(column));
                cell.setCellStyle(headerStyle);
            }
            for (int index = 0; index < items.size(); index++) {
                ItemResponseDto item = items.get(index);
                Row row = sheet.createRow(index + 1);
                row.createCell(0).setCellValue(item.id());
                row.createCell(1).setCellValue(item.code());
                row.createCell(2).setCellValue(item.name());
                row.createCell(3).setCellValue(item.categoryName());
                row.createCell(4).setCellValue(item.amount().doubleValue());
                row.createCell(5).setCellValue(item.quantity());
                row.createCell(6).setCellValue(item.status());
            }
            for (int column = 0; column < HEADERS.size(); column++) {
                sheet.autoSizeColumn(column);
            }
            workbook.write(output);
            return output.toByteArray();
        } catch (IOException exception) {
            throw new IllegalStateException("No se pudo generar el archivo Excel.", exception);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public byte[] exportPdf(String status) {
        List<ItemResponseDto> items = findItems(status);
        try (ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            Document document = new Document();
            PdfWriter.getInstance(document, output);
            document.open();
            document.add(new Paragraph("Reporte de artículos", new Font(Font.HELVETICA, 16, Font.BOLD)));
            document.add(new Paragraph(" "));

            PdfPTable table = new PdfPTable(HEADERS.size());
            table.setWidthPercentage(100);
            table.setWidths(new float[]{0.7f, 1.2f, 2.2f, 1.8f, 1.2f, 1f, 0.8f});
            Font headerFont = new Font(Font.HELVETICA, 9, Font.BOLD, java.awt.Color.WHITE);
            for (String title : HEADERS) {
                PdfPCell cell = new PdfPCell(new Phrase(title, headerFont));
                cell.setBackgroundColor(new java.awt.Color(35, 72, 112));
                cell.setPadding(6);
                table.addCell(cell);
            }
            for (ItemResponseDto item : items) {
                table.addCell(String.valueOf(item.id()));
                table.addCell(item.code());
                table.addCell(item.name());
                table.addCell(item.categoryName());
                table.addCell(item.amount().toPlainString());
                table.addCell(String.valueOf(item.quantity()));
                table.addCell(item.status());
            }
            document.add(table);
            document.close();
            return output.toByteArray();
        } catch (DocumentException | IOException exception) {
            throw new IllegalStateException("No se pudo generar el archivo PDF.", exception);
        }
    }

    private List<ItemResponseDto> findItems(String status) {
        List<Item> items = status == null
                ? itemRepository.findAll()
                : itemRepository.findByStatus(RecordStatus.fromCode(status).getCode());
        return items.stream().map(ItemMapper::toResponse).toList();
    }
}
