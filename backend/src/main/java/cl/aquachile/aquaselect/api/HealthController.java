package cl.aquachile.aquaselect.api;import org.springframework.web.bind.annotation.*;import java.util.Map;
@RestController public class HealthController{@io.swagger.v3.oas.annotations.security.SecurityRequirements @GetMapping("/api/health")public Map<String,Object> health(){return Map.of("ok",true,"service","AquaSelect API");}}
