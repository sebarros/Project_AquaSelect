package cl.aquachile.aquaselect.config;

import org.junit.jupiter.api.Test;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

import static org.junit.jupiter.api.Assertions.*;

class ConfigurationTest {

    @Test
    void openApiBeanContainsProjectMetadataAndBearerSecurity() {
        var api = new OpenApiConfig().api();
        assertEquals("AquaSelect API", api.getInfo().getTitle());
        assertEquals("1.0.0", api.getInfo().getVersion());
        assertTrue(api.getSecurity().stream()
                .anyMatch(requirement -> requirement.containsKey("bearerAuth")));
        assertNotNull(api.getComponents().getSecuritySchemes().get("bearerAuth"));
    }

    @Test
    void securityConfigurationBuildsCorsSourceFromCommaSeparatedOrigins() {
        CorsConfigurationSource source =
                new SecurityConfig().corsConfigurationSource("http://localhost:5173,https://demo.example");
        CorsConfiguration config = source.getCorsConfiguration(
                new org.springframework.mock.web.MockHttpServletRequest());

        assertNotNull(config);
        assertEquals(
                java.util.List.of("http://localhost:5173", "https://demo.example"),
                config.getAllowedOrigins());
        assertTrue(config.getAllowedMethods().contains("GET"));
        assertTrue(config.getAllowedMethods().contains("POST"));
        assertTrue(config.getAllowedMethods().contains("DELETE"));
        assertEquals(java.util.List.of("Authorization", "Content-Type"), config.getAllowedHeaders());
        assertTrue(config.getAllowCredentials());
    }

    @Test
    void passwordEncoderProducesUsableHash() {
        var encoder = new SecurityConfig().passwordEncoder();
        String encoded = encoder.encode("secret");
        assertNotEquals("secret", encoded);
        assertTrue(encoder.matches("secret", encoded));
        assertFalse(encoder.matches("wrong", encoded));
    }
}
