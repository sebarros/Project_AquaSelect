
package cl.aquachile.aquaselect.api;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;

import java.io.IOException;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final String key;
    private final String model;
    private final RestClient client;

    // Constructor utilizado por Spring Boot
    @Autowired
    public AiController(
            @Value("${app.ai.groq-key}") String k,
            @Value("${app.ai.groq-model}") String m
    ) {
        this(k, m, RestClient.create());
    }

    // Constructor adicional para pruebas
    AiController(String k, String m, RestClient client) {
        this.key = k == null ? "" : k;
        this.model = m;
        this.client = client;
    }

    @PostMapping("/analyze")
    public Map<String, String> analyze(
            @RequestBody Map<String, String> data
    ) throws IOException {

        // Validar datos recibidos
        String cargo = data.get("cargo");
        String pdf = data.get("pdf");

        if (cargo == null || cargo.isBlank() || pdf == null || pdf.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Faltan cargo o CV"
            );
        }

        // Validar configuración de IA
        if (key.isBlank() || model == null || model.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "IA no configurada en el servidor"
            );
        }

        // Decodificar PDF desde Base64
        byte[] bytes;

        try {
            bytes = Base64.getDecoder().decode(pdf);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "PDF inválido"
            );
        }

        if (bytes.length == 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "PDF inválido"
            );
        }

        // Validar tamaño máximo de 5 MB
        if (bytes.length > 5 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.PAYLOAD_TOO_LARGE,
                    "CV máximo 5 MB"
            );
        }

        // Extraer texto del PDF
        String text;

        try (var doc = Loader.loadPDF(bytes)) {
            text = new PDFTextStripper().getText(doc);
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No se pudo leer el archivo PDF"
            );
        }

        if (text.isBlank()) {
            return Map.of(
                    "resultado",
                    "No se encontró texto en el PDF (¿es un escaneo/imagen?)."
            );
        }

        // Instrucciones para el modelo de IA
        String instructions = """
                Eres un asistente de selección de AquaChile.
                Responde en español y Markdown con las secciones:
                Puntaje, Resumen y Preguntas.

                Evalúa únicamente los requisitos explícitos del cargo.
                No inventes datos ni información que no aparezca en el CV.
                No consideres datos personales sensibles.
                Presenta el resultado como apoyo al proceso de selección,
                nunca como una decisión automatizada.
                """;

        // Construir solicitud a Groq
        Map<String, Object> requestBody = Map.of(
                "model", model,
                "temperature", 0.2,
                "max_tokens", 1200,
                "messages", List.of(
                        Map.of(
                                "role", "system",
                                "content", instructions
                        ),
                        Map.of(
                                "role", "user",
                                "content",
                                "CARGO:\n" + cargo + "\n\nCV:\n" + text
                        )
                )
        );

        // Consultar API de Groq
        Map<String, Object> response = client.post()
                .uri("https://api.groq.com/openai/v1/chat/completions")
                .header("Authorization", "Bearer " + key)
                .contentType(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .body(new ParameterizedTypeReference<Map<String, Object>>() {});

        // Validar respuesta de Groq
        if (response == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "La IA no devolvió una respuesta"
            );
        }

        Object choicesObject = response.get("choices");

        if (!(choicesObject instanceof List<?> choices) || choices.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "La IA devolvió una respuesta vacía"
            );
        }

        Object firstChoice = choices.get(0);

        if (!(firstChoice instanceof Map<?, ?> choice)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Formato de respuesta de IA inválido"
            );
        }

        Object messageObject = choice.get("message");

        if (!(messageObject instanceof Map<?, ?> message)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "No se encontró el mensaje de la IA"
            );
        }

        String result = Objects.toString(
                message.get("content"),
                "Sin respuesta de IA"
        );

        return Map.of("resultado", result);
    }
}
