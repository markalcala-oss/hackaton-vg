package pe.edu.vallegrande.vg_ms_base.application.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI baseOpenApi() {
        return new OpenAPI().info(new Info()
                .title("VG MS Base API")
                .version("v1")
                .description("API base modular para la gestión de categorías y artículos."));
    }
}
