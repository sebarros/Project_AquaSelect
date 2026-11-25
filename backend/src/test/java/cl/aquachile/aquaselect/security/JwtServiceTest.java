package cl.aquachile.aquaselect.security;
import org.junit.jupiter.api.Test;import static org.junit.jupiter.api.Assertions.*;
class JwtServiceTest {
 @Test void createsAndParsesSignedToken(){JwtService service=new JwtService("test-secret-key-for-jwt-unit-tests-123456789",3600000);var claims=service.parse(service.create("ana@example.cl","ANALISTA"));assertEquals("ana@example.cl",claims.getSubject());assertEquals("ANALISTA",claims.get("role"));}
 @Test void rejectsWeakSecret(){assertThrows(IllegalArgumentException.class,()->new JwtService("short",3600000));}
}
