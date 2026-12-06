package cl.aquachile.aquaselect.api;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.web.server.ResponseStatusException;
import java.io.ByteArrayOutputStream;
import java.util.Base64;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class AiControllerTest {

    @Test
    void rejectsMissingJobOrCv() {
        var controller = new AiController("", "llama-test");
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.analyze(Map.of("cargo", "Analista QA")));
        assertEquals(400, error.getStatusCode().value());
    }

    @Test
    void reportsUnavailableWhenAiKeyIsNotConfigured() {
        var controller = new AiController("", "llama-test");
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.analyze(Map.of("cargo", "Analista QA", "pdf", "JVBERi0xLjQ=")));
        assertEquals(503, error.getStatusCode().value());
    }

    @Test
    void rejectsMalformedBase64BeforeCallingExternalAi() {
        var controller = new AiController("test-key", "llama-test");
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.analyze(Map.of("cargo", "Analista QA", "pdf", "no-es-base64!!!")));
        assertEquals(400, error.getStatusCode().value());
        assertEquals("PDF inválido", error.getReason());
    }

    @Test
    void rejectsOversizedDecodedPdf() {
        var controller = new AiController("test-key", "llama-test");
        String pdf = Base64.getEncoder().encodeToString(new byte[5 * 1024 * 1024 + 1]);

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.analyze(Map.of("cargo", "Analista QA", "pdf", pdf)));

        assertEquals(413, error.getStatusCode().value());
    }

    @Test
    void returnsMessageWhenPdfHasNoExtractableText() throws Exception {
        byte[] pdf = createPdf("");
        var controller = new AiController("test-key", "llama-test");
        var result = controller.analyze(Map.of(
                "cargo", "Analista QA",
                "pdf", Base64.getEncoder().encodeToString(pdf)));

        assertEquals("No se encontró texto en el PDF (¿es un escaneo/imagen?).", result.get("resultado"));
    }

    @Test
    void sendsExtractedTextToAiAndReturnsItsMessage() throws Exception {
        byte[] pdf = createPdf("Experiencia en Java y Spring Boot");
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        RestClient client = builder.build();

        server.expect(requestTo("https://api.groq.com/openai/v1/chat/completions"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer test-key"))
                .andExpect(content().string(org.hamcrest.Matchers.containsString("Experiencia en Java y Spring Boot")))
                .andRespond(withSuccess("""
                        {"choices":[{"message":{"content":"Puntaje: 90"}}]}
                        """, MediaType.APPLICATION_JSON));

        var controller = new AiController("test-key", "llama-test", client);
        var result = controller.analyze(Map.of(
                "cargo", "Analista QA",
                "pdf", Base64.getEncoder().encodeToString(pdf)));

        assertEquals("Puntaje: 90", result.get("resultado"));
        server.verify();
    }

    private byte[] createPdf(String text) throws Exception {
        try (PDDocument document = new PDDocument();
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            document.addPage(new PDPage());
            if (!text.isBlank()) {
                try (PDPageContentStream stream = new PDPageContentStream(document, document.getPage(0))) {
                    stream.beginText();
                    stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                    stream.newLineAtOffset(50, 700);
                    stream.showText(text);
                    stream.endText();
                }
            }
            document.save(output);
            return output.toByteArray();
        }
    }

    @Test
    void rejectsBlankPdf() {
        var controller = new AiController("test-key", "llama-test");
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.analyze(Map.of("cargo", "Analista QA", "pdf", "")));
        assertEquals(400, error.getStatusCode().value());
        assertEquals("Faltan cargo o CV", error.getReason());
    }

    @Test
    void returnsFallbackWhenAiMessageContentIsMissing() throws Exception {
        byte[] pdf = createPdf("Experiencia en Java");
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        RestClient client = builder.build();
        server.expect(requestTo("https://api.groq.com/openai/v1/chat/completions"))
                .andRespond(withSuccess("{\"choices\":[{\"message\":{}}]}", MediaType.APPLICATION_JSON));
        var controller = new AiController("test-key", "llama-test", client);
        var result = controller.analyze(Map.of("cargo", "QA", "pdf", Base64.getEncoder().encodeToString(pdf)));
        assertEquals("Sin respuesta de IA", result.get("resultado"));
        server.verify();
    }
}
