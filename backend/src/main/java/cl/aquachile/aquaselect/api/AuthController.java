
package cl.aquachile.aquaselect.api;

import cl.aquachile.aquaselect.repository.UserRepository;
import cl.aquachile.aquaselect.security.JwtService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    record Login(
            @Email @NotBlank String correo,
            @NotBlank String password
    ) {}

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthController(
            UserRepository u,
            PasswordEncoder e,
            JwtService j
    ) {
        users = u;
        encoder = e;
        jwt = j;
    }

    @io.swagger.v3.oas.annotations.security.SecurityRequirements
    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody Login in) {

        var u = users.findByCorreoIgnoreCase(in.correo())
                .filter(x -> x.isActivo()
                        && encoder.matches(in.password(), x.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Credenciales inválidas"
                ));

        return Map.of(
                "token", jwt.create(u.getCorreo(), u.getRol()),
                "usuario", Map.of(
                        "id", u.getId(),
                        "nombre", u.getNombre(),
                        "correo", u.getCorreo(),
                        "rol", u.getRol().equals("ANALISTA")
                                ? "Analista de Reclutamiento"
                                : "Profesional Evaluador"
                )
        );
    }

    @GetMapping("/me")
    public Map<String, Object> me(Authentication a) {

        var u = users.findByCorreoIgnoreCase(a.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Usuario no encontrado"
                ));

        return Map.of(
                "id", u.getId(),
                "nombre", u.getNombre(),
                "correo", u.getCorreo(),
                "rol", u.getRol().equals("ANALISTA")
                        ? "Analista de Reclutamiento"
                        : "Profesional Evaluador"
        );
    }
}
