package cl.aquachile.aquaselect.api;

import cl.aquachile.aquaselect.domain.AppUser;
import cl.aquachile.aquaselect.repository.UserRepository;
import cl.aquachile.aquaselect.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {
    @Mock UserRepository users;
    @Mock PasswordEncoder encoder;
    @Mock JwtService jwt;
    @InjectMocks AuthController controller;

    @Test
    void loginReturnsTokenAndPublicRoleName() {
        AppUser user = new AppUser("Ana Torres", "ana@example.cl", "encoded", "ANALISTA");
        ReflectionTestUtils.setField(user, "id", 1L);
        when(users.findByCorreoIgnoreCase("ana@example.cl")).thenReturn(Optional.of(user));
        when(encoder.matches("secret", "encoded")).thenReturn(true);
        when(jwt.create("ana@example.cl", "ANALISTA")).thenReturn("signed-token");

        var result = controller.login(new AuthController.Login("ana@example.cl", "secret"));

        assertEquals("signed-token", result.get("token"));
        var profile = (java.util.Map<?, ?>) result.get("usuario");
        assertEquals("Ana Torres", profile.get("nombre"));
        assertEquals("Analista de Reclutamiento", profile.get("rol"));
    }

    @Test
    void evaluatorLoginUsesEvaluatorLabel() {
        AppUser user = new AppUser("Carlos Muñoz", "carlos@example.cl", "encoded", "EVALUADOR");
        ReflectionTestUtils.setField(user, "id", 2L);
        when(users.findByCorreoIgnoreCase("carlos@example.cl")).thenReturn(Optional.of(user));
        when(encoder.matches("secret", "encoded")).thenReturn(true);
        when(jwt.create("carlos@example.cl", "EVALUADOR")).thenReturn("token");
        var result = controller.login(new AuthController.Login("carlos@example.cl", "secret"));
        assertEquals("Profesional Evaluador", ((java.util.Map<?, ?>) result.get("usuario")).get("rol"));
    }

    @Test
    void rejectsUnknownUserOrIncorrectPassword() {
        when(users.findByCorreoIgnoreCase("bad@example.cl")).thenReturn(Optional.empty());
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.login(new AuthController.Login("bad@example.cl", "wrong")));
        assertEquals(401, error.getStatusCode().value());
    }

    @Test
    void rejectsInactiveUser() {
        AppUser user = new AppUser("Ana", "ana@example.cl", "encoded", "ANALISTA");
        user.setActivo(false);
        when(users.findByCorreoIgnoreCase("ana@example.cl")).thenReturn(Optional.of(user));
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.login(new AuthController.Login("ana@example.cl", "secret")));
        assertEquals(401, error.getStatusCode().value());
        verify(encoder, never()).matches(anyString(), anyString());
    }

    @Test
    void meReturnsNotFoundWhenAuthenticatedUserDoesNotExist() {
        when(users.findByCorreoIgnoreCase("missing@example.cl")).thenReturn(Optional.empty());
        var auth = new UsernamePasswordAuthenticationToken("missing@example.cl", "");

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.me(auth));

        assertEquals(404, error.getStatusCode().value());
        assertEquals("Usuario no encontrado", error.getReason());
    }

    @Test
    void meUsesAnalystPublicRoleLabel() {
        AppUser user = new AppUser("Ana Torres", "ana@example.cl", "hash", "ANALISTA");
        ReflectionTestUtils.setField(user, "id", 4L);
        when(users.findByCorreoIgnoreCase("ana@example.cl")).thenReturn(Optional.of(user));

        var result = controller.me(new UsernamePasswordAuthenticationToken("ana@example.cl", ""));

        assertEquals("Analista de Reclutamiento", result.get("rol"));
    }

    @Test
    void meReturnsAuthenticatedUser() {
        AppUser user = new AppUser("Carlos Muñoz", "carlos@example.cl", "hash", "EVALUADOR");
        ReflectionTestUtils.setField(user, "id", 3L);
        when(users.findByCorreoIgnoreCase("carlos@example.cl")).thenReturn(Optional.of(user));
        var auth = new UsernamePasswordAuthenticationToken("carlos@example.cl", "");
        var result = controller.me(auth);
        assertEquals("Carlos Muñoz", result.get("nombre"));
        assertEquals("Profesional Evaluador", result.get("rol"));
    }
}
