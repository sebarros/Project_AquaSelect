
package cl.aquachile.aquaselect.service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import java.net.URLEncoder;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.Arrays;
import java.util.stream.Collectors;
import java.util.Locale;

@Service
public class SupabaseStorageService {

    private final String baseUrl;
    private final String serviceKey;
    private final String bucket;
    private final RestClient client;

     
    @Autowired
    public SupabaseStorageService(
            @Value("${app.supabase.url:}") String baseUrl,
            @Value("${app.supabase.service-role-key:}") String serviceKey,
            @Value("${app.supabase.storage-bucket:aquaselect-cvs}") String bucket
    ) {
        this(baseUrl, serviceKey, bucket, RestClient.create());
    }

     
    SupabaseStorageService(
            String baseUrl,
            String serviceKey,
            String bucket,
            RestClient client
    ) {
        this.baseUrl = baseUrl == null
                ? ""
                : baseUrl.replaceAll("/+$", "");

        this.serviceKey = serviceKey == null
                ? ""
                : serviceKey;

        this.bucket = bucket == null || bucket.isBlank()
                ? "aquaselect-cvs"
                : bucket;

        this.client = client;
    }

     
    public String upload(
            Long candidateId,
            String candidateName,
            Long applicationId,
            byte[] content
    ) {
        requireConfigured();

        String safeName = candidateName == null
                ? "postulante"
                : candidateName.toLowerCase(Locale.ROOT)
                        .replaceAll("[^a-z0-9]+", "-")
                        .replaceAll("^-|-$", "");

        if (safeName.isBlank()) {
            safeName = "postulante";
        }

        String folder = safeName + "-" + candidateId
                + "/postulacion-"
                + (applicationId == null ? "sin-asignar" : applicationId);

        String objectPath = folder + "/" + UUID.randomUUID() + ".pdf";

        String encodedPath = encodePath(objectPath);

        client.post()
                .uri(baseUrl + "/storage/v1/object/"
                        + bucket + "/" + encodedPath)
                .header("Authorization", "Bearer " + serviceKey)
                .header("apikey", serviceKey)
                .header("x-upsert", "false")
                .contentType(MediaType.APPLICATION_PDF)
                .body(content)
                .retrieve()
                .toBodilessEntity();

        return objectPath;
    }

    public String uploadEvaluation(Long id, String kind, String extension, byte[] content) {
        requireConfigured();
        String path = "evaluaciones/solicitud-" + id + "/" + kind + "-" + UUID.randomUUID() + extension;
        client.post().uri(baseUrl + "/storage/v1/object/" + bucket + "/" + encodePath(path))
            .header("Authorization", "Bearer " + serviceKey).header("apikey", serviceKey)
            .header("x-upsert", "false").contentType(MediaType.APPLICATION_OCTET_STREAM)
            .body(content).retrieve().toBodilessEntity();
        return path;
    }
    public void deleteEvaluation(String path) {
        requireConfigured();
        client.delete().uri(baseUrl + "/storage/v1/object/" + bucket + "/" + encodePath(path))
            .header("Authorization", "Bearer " + serviceKey).header("apikey", serviceKey).retrieve().toBodilessEntity();
    }
     
    public byte[] download(String objectPath) {
        requireConfigured();

        String encodedPath = encodePath(objectPath);

        return client.get()
                .uri(URI.create(
                        baseUrl + "/storage/v1/object/"
                                + bucket + "/" + encodedPath
                ))
                .header("Authorization", "Bearer " + serviceKey)
                .header("apikey", serviceKey)
                .retrieve()
                .body(byte[].class);
    }

     
    private void requireConfigured() {
        if (baseUrl.isBlank() || serviceKey.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Configura SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en el backend"
            );
        }
    }

     
    private String encodePath(String path) {
        return Arrays.stream(path.split("/"))
                .map(part -> URLEncoder.encode(
                        part,
                        StandardCharsets.UTF_8
                ).replace("+", "%20"))
                .collect(Collectors.joining("/"));
    }
}
