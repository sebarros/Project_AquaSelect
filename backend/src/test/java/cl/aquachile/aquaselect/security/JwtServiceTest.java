package cl.aquachile.aquaselect.security;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {
    private static final String SECRET = "test-secret-key-for-jwt-unit-tests-123456789";

    @Test
    void createsAndParsesSignedToken() {
        JwtService service = new JwtService(SECRET, 3_600_000);
        var claims = service.parse(service.create("ana@example.cl", "ANALISTA"));
        assertEquals("ana@example.cl", claims.getSubject());
        assertEquals("ANALISTA", claims.get("role"));
        assertNotNull(claims.getIssuedAt());
        assertNotNull(claims.getExpiration());
    }

    @Test
    void rejectsWeakSecret() {
        assertThrows(IllegalArgumentException.class, () -> new JwtService("short", 3_600_000));
    }

    @Test
    void rejectsTokenSignedWithAnotherSecret() {
        JwtService issuer = new JwtService(SECRET, 3_600_000);
        JwtService verifier = new JwtService("another-secret-key-for-jwt-tests-123456789", 3_600_000);
        String token = issuer.create("ana@example.cl", "ANALISTA");
        assertThrows(RuntimeException.class, () -> verifier.parse(token));
    }

    @Test
    void rejectsExpiredToken() throws InterruptedException {
        JwtService service = new JwtService(SECRET, -1);
        String token = service.create("ana@example.cl", "ANALISTA");
        assertThrows(RuntimeException.class, () -> service.parse(token));
    }
}
