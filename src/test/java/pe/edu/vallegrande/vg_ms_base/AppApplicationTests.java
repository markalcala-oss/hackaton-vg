package pe.edu.vallegrande.vg_ms_base;

import pe.edu.vallegrande.vg_ms_base.domain.enums.RecordStatus;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class AppApplicationTests {

    @Test
    void parsesActiveAndInactiveCodes() {
        assertEquals(RecordStatus.ACTIVE, RecordStatus.fromCode("A"));
        assertEquals(RecordStatus.INACTIVE, RecordStatus.fromCode("I"));
    }

    @Test
    void rejectsUnsupportedStatusCodes() {
        assertThrows(IllegalArgumentException.class, () -> RecordStatus.fromCode("X"));
    }
}
