package cl.aquachile.aquaselect.api;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class HealthControllerTest {
    @Test
    void returnsHealthyStatusAndServiceName() {
        var result = new HealthController().health();
        assertEquals(Boolean.TRUE, result.get("ok"));
        assertEquals("AquaSelect API", result.get("service"));
    }
}
