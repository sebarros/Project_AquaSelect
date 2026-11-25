package cl.aquachile.aquaselect.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

/**
 * Private CV storage backed by Supabase Storage.
 * Uses the service-role key only on the server; never expose it to React.
 */
@Service
public class SupabaseStorageService {
    private final String baseUrl;
    private final String serviceKey;
    private final String bucket;
    private final RestClient client = RestClient.create();

    public SupabaseStorageService(
            @Value("${app.supabase.url:}") String baseUrl,
            @Value("${app.supabase.service-role-key:}") String serviceKey,
            @Value("${app.supabase.storage-bucket:aquaselect-cvs}") String bucket) {
        this.baseUrl = baseUrl == null ? "" : baseUrl.replaceAll("/+$", "");
        this.serviceKey = serviceKey == null ? "" : serviceKey;
        this.bucket = bucket == null || bucket.isBlank() ? "aquaselect-cvs" : bucket;
    }

    public String upload(Long candidateId, String candidateName, Long applicationId, byte[] content) {
        requireConfigured();
        String safeName = candidateName == null ? "postulante" :
                candidateName.toLowerCase(java.util.Locale.ROOT)
                        .replaceAll("[^a-z0-9]+", "-")
                        .replaceAll("^-|-$", "");
        if (safeName.isBlank()) safeName = "postulante";
        String folder = safeName + "-" + candidateId + "/postulacion-" +
                (applicationId == null ? "sin-asignar" : applicationId);
        String objectPath = folder + "/" + UUID.randomUUID() + ".pdf";
        client.post()
                .uri(baseUrl + "/storage/v1/object/" + bucket + "/" + objectPath)
                .header("Authorization", "Bearer " + serviceKey)
                .header("apikey", serviceKey)
                .header("x-upsert", "false")
                .contentType(MediaType.APPLICATION_PDF)
                .body(content)
                .retrieve()
                .toBodilessEntity();
        return objectPath;
    }

    public byte[] download(String objectPath) {
        requireConfigured();
        String encodedPath = encodePath(objectPath);
        return client.get()
                .uri(baseUrl + "/storage/v1/object/" + bucket + "/" + encodedPath)
                .header("Authorization", "Bearer " + serviceKey)
                .header("apikey", serviceKey)
                .retrieve()
                .body(byte[].class);
    }

    private void requireConfigured() {
        if (baseUrl.isBlank() || serviceKey.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Configura SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en el backend");
        }
    }

    private String encodePath(String path) {
        return java.util.Arrays.stream(path.split("/"))
                .map(part -> URLEncoder.encode(part, StandardCharsets.UTF_8).replace("+", "%20"))
                .collect(java.util.stream.Collectors.joining("/"));
    }
}
