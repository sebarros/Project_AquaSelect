package cl.aquachile.aquaselect.service;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

class EmailNotificationServiceTest {

    @Test
    void skipsNotificationWhenCredentialsAreNotConfigured() {
        var service = new EmailNotificationService("", "", "onboarding@resend.dev");
        assertDoesNotThrow(() -> service.notifyApplication(
                "Paula", "paula@example.cl", "Analista QA", "cv.pdf"));
    }

    @Test
    void sendsNotificationToResendWithExpectedHeadersAndPayload() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        RestClient client = builder.build();
        server.expect(requestTo("https://api.resend.com/emails"))
                .andExpect(org.springframework.test.web.client.match.MockRestRequestMatchers.method(
                        org.springframework.http.HttpMethod.POST))
                .andExpect(header("Authorization", "Bearer resend-key"))
                .andExpect(header("Content-Type", org.hamcrest.Matchers.containsString("application/json")))
                .andExpect(content().string(org.hamcrest.Matchers.allOf(
                        org.hamcrest.Matchers.containsString("Nueva postulación: Analista QA"),
                        org.hamcrest.Matchers.containsString("Paula"),
                        org.hamcrest.Matchers.containsString("paula@example.cl"),
                        org.hamcrest.Matchers.containsString("cv.pdf"))))
                .andRespond(withSuccess());

        var service = new EmailNotificationService(
                "resend-key", "equipo@example.cl", "no-reply@example.cl", client);

        assertDoesNotThrow(() -> service.notifyApplication(
                "Paula", "paula@example.cl", "Analista QA", "cv.pdf"));
        server.verify();
    }
}
