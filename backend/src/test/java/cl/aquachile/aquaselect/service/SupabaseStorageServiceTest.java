package cl.aquachile.aquaselect.service;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class SupabaseStorageServiceTest {

    @Test
    void uploadRequiresSupabaseConfiguration() {
        var service = new SupabaseStorageService("", "", "aquaselect-cvs");
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.upload(1L, "Paula Nueva", 2L, "%PDF-1.4".getBytes()));
        assertEquals(503, error.getStatusCode().value());
    }

    @Test
    void downloadRequiresSupabaseConfiguration() {
        var service = new SupabaseStorageService("", "", "aquaselect-cvs");
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.download("candidate/cv.pdf"));
        assertEquals(503, error.getStatusCode().value());
    }

    @Test
    void uploadBuildsExpectedStoragePathAndHeaders() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        RestClient client = builder.build();
        server.expect(requestTo(org.hamcrest.Matchers.matchesPattern(
                        "https://demo\\.supabase\\.co/storage/v1/object/aquaselect-cvs/paula-nueva-10/postulacion-20/.+\\.pdf")))
                .andExpect(method(org.springframework.http.HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer secret"))
                .andExpect(header("apikey", "secret"))
                .andExpect(header("x-upsert", "false"))
                .andExpect(content().contentType(org.springframework.http.MediaType.APPLICATION_PDF))
                .andRespond(withSuccess());

        var service = new SupabaseStorageService(
                "https://demo.supabase.co///", "secret", " ", client);

        String path = service.upload(10L, "Paula Nueva", 20L, "%PDF-1.4".getBytes());

        assertTrue(path.startsWith("paula-nueva-10/postulacion-20/"));
        assertTrue(path.endsWith(".pdf"));
        server.verify();
    }

    @Test
    void uploadUsesFallbackNameAndUnassignedFolder() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        RestClient client = builder.build();
        server.expect(requestTo(org.hamcrest.Matchers.matchesPattern(
                        "https://demo\\.supabase\\.co/storage/v1/object/bucket/postulante-1/postulacion-sin-asignar/.+\\.pdf")))
                .andRespond(withSuccess());

        var service = new SupabaseStorageService("https://demo.supabase.co", "secret", "bucket", client);

        String path = service.upload(1L, "!!!", null, "%PDF".getBytes());

        assertTrue(path.startsWith("postulante-1/postulacion-sin-asignar/"));
        server.verify();
    }

    @Test
    void downloadEncodesEachPathSegmentAndReturnsBytes() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        RestClient client = builder.build();
        server.expect(requestTo(
                        "https://demo.supabase.co/storage/v1/object/bucket/paula%20nueva/cv%20final.pdf"))
                .andExpect(method(org.springframework.http.HttpMethod.GET))
                .andExpect(header("Authorization", "Bearer secret"))
                .andExpect(header("apikey", "secret"))
                .andRespond(withSuccess("pdf-bytes".getBytes(), org.springframework.http.MediaType.APPLICATION_PDF));

        var service = new SupabaseStorageService("https://demo.supabase.co", "secret", "bucket", client);

        assertArrayEquals("pdf-bytes".getBytes(), service.download("paula nueva/cv final.pdf"));
        server.verify();
    }

    @Test
    void constructorUsesDefaultBucketWhenBucketIsBlank() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        RestClient client = builder.build();
        server.expect(requestTo(org.hamcrest.Matchers.matchesPattern(
                "https://demo\\.supabase\\.co/storage/v1/object/aquaselect-cvs/postulante-2/postulacion-sin-asignar/.+\\.pdf")))
                .andRespond(withSuccess());
        var service = new SupabaseStorageService("https://demo.supabase.co/", "secret", "   ", client);
        String path = service.upload(2L, null, null, "%PDF".getBytes());
        assertTrue(path.startsWith("postulante-2/postulacion-sin-asignar/"));
        server.verify();
    }

    @Test
    void constructorHandlesNullConfigurationAsUnavailable() {
        var service = new SupabaseStorageService(null, null, null);
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.upload(1L, "Ana", null, "%PDF".getBytes()));
        assertEquals(503, error.getStatusCode().value());
    }

    @Test
    void uploadSanitizesSpecialCharactersAndFallbacksApplicationId() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        RestClient client = builder.build();
        server.expect(requestTo(org.hamcrest.Matchers.matchesPattern(
                "https://demo\\.supabase\\.co/storage/v1/object/bucket/ana-barros-3/postulacion-sin-asignar/.+\\.pdf")))
                .andRespond(withSuccess());
        var service = new SupabaseStorageService("https://demo.supabase.co", "secret", "bucket", client);
        String path = service.upload(3L, "  Ana---Barros!! ", null, "%PDF".getBytes());
        assertTrue(path.startsWith("ana-barros-3/postulacion-sin-asignar/"));
        server.verify();
    }
}
