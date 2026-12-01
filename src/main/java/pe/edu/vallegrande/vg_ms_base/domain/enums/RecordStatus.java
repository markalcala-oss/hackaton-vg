package pe.edu.vallegrande.vg_ms_base.domain.enums;

import java.util.Arrays;

public enum RecordStatus {
    ACTIVE("A"),
    INACTIVE("I");

    private final String code;

    RecordStatus(String code) {
        this.code = code;
    }

    public String getCode() {
        return code;
    }

    public static RecordStatus fromCode(String code) {
        return Arrays.stream(values())
                .filter(status -> status.code.equalsIgnoreCase(code))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("El estado debe ser 'A' o 'I'."));
    }
}
