package cl.aquachile.aquaselect.api;

import cl.aquachile.aquaselect.domain.AppUser;
import cl.aquachile.aquaselect.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserControllerTest {
    @Mock UserRepository users;
    @InjectMocks UserController controller;

    @Test
    void returnsOnlyActiveEvaluators() {
        AppUser active = new AppUser("Carlos Muñoz", "carlos@example.cl", "hash", "EVALUADOR");
        AppUser inactive = new AppUser("Patricia Vega", "patricia@example.cl", "hash", "EVALUADOR");
        inactive.setActivo(false);
        AppUser analyst = new AppUser("Ana Torres", "ana@example.cl", "hash", "ANALISTA");
        when(users.findAll()).thenReturn(List.of(active, inactive, analyst));
        assertEquals(List.of("Carlos Muñoz"), controller.evaluators());
    }

    @Test
    void returnsEmptyListWhenNoEvaluatorsExist() {
        when(users.findAll()).thenReturn(List.of());
        assertTrue(controller.evaluators().isEmpty());
    }
}
