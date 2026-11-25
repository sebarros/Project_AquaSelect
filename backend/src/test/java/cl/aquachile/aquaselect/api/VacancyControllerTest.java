package cl.aquachile.aquaselect.api;

import cl.aquachile.aquaselect.domain.Vacancy;
import cl.aquachile.aquaselect.repository.VacancyRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VacancyControllerTest {

    @Mock private VacancyRepository repository;
    @InjectMocks private VacancyController controller;

    @Test
    void createPersistsAllRequiredVacancyFieldsIncludingCupos() {
        when(repository.save(any(Vacancy.class))).thenAnswer(invocation -> invocation.getArgument(0));
        Map<String, Object> result = controller.create(validVacancy());
        assertEquals("Analista de Personas", result.get("titulo"));
        assertEquals("Recursos Humanos", result.get("area"));
        assertEquals(3, result.get("cupos"));
        assertEquals("Borrador", result.get("estado"));
        assertEquals(List.of("Coordinar entrevistas"), result.get("responsabilidades"));
        verify(repository).save(any(Vacancy.class));
    }

    @Test
    void createRejectsMissingRequiredFields() {
        Map<String, Object> invalid = validVacancy();
        invalid.put("titulo", " ");
        assertBadRequest(() -> controller.create(invalid));
        verify(repository, never()).save(any(Vacancy.class));
    }

    @Test
    void createRejectsInvalidModality() {
        Map<String, Object> invalid = validVacancy();
        invalid.put("modalidad", "Flexible");
        assertBadRequest(() -> controller.create(invalid));
        verify(repository, never()).save(any(Vacancy.class));
    }

    @Test
    void createRejectsInvalidState() {
        Map<String, Object> invalid = validVacancy();
        invalid.put("estado", "En revisión");
        assertBadRequest(() -> controller.create(invalid));
        verify(repository, never()).save(any(Vacancy.class));
    }

    @Test
    void createRejectsZeroCupos() {
        Map<String, Object> invalid = validVacancy();
        invalid.put("cupos", 0);
        assertBadRequest(() -> controller.create(invalid));
        verify(repository, never()).save(any(Vacancy.class));
    }

    @Test
    void createRejectsCuposAboveMaximum() {
        Map<String, Object> invalid = validVacancy();
        invalid.put("cupos", 10001);
        assertBadRequest(() -> controller.create(invalid));
    }

    @Test
    void createRejectsNonNumericCupos() {
        Map<String, Object> invalid = validVacancy();
        invalid.put("cupos", "muchos");
        assertBadRequest(() -> controller.create(invalid));
    }

    @Test
    void publicListOnlyReturnsPublishedVacancies() {
        Vacancy published = vacancy("Publicada");
        Vacancy draft = vacancy("Borrador");
        when(repository.findAll()).thenReturn(List.of(published, draft));
        List<Map<String, Object>> result = controller.pub();
        assertEquals(1, result.size());
        assertEquals("Publicada", result.get(0).get("estado"));
        assertEquals(1, result.get(0).get("cupos"));
    }

    @Test
    void allReturnsEveryVacancy() {
        when(repository.findAll()).thenReturn(List.of(vacancy("Publicada"), vacancy("Borrador")));
        assertEquals(2, controller.all().size());
    }

    @Test
    void updateReturnsNotFoundWhenVacancyDoesNotExist() {
        when(repository.findById(99L)).thenReturn(Optional.empty());
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.update(99L, validVacancy()));
        assertEquals(404, error.getStatusCode().value());
        verify(repository, never()).save(any(Vacancy.class));
    }

    @Test
    void updateChangesExistingVacancy() {
        Vacancy existing = vacancy("Borrador");
        when(repository.findById(7L)).thenReturn(Optional.of(existing));
        when(repository.save(any(Vacancy.class))).thenAnswer(invocation -> invocation.getArgument(0));
        Map<String, Object> update = validVacancy();
        update.put("titulo", "Analista Senior");
        update.put("estado", "Publicada");
        Map<String, Object> result = controller.update(7L, update);
        assertEquals("Analista Senior", result.get("titulo"));
        assertEquals("Publicada", result.get("estado"));
        assertEquals(LocalDate.now().toString(), result.get("fechaPublicacion"));
        verify(repository).save(existing);
    }

    @Test
    void deleteRemovesExistingVacancy() {
        when(repository.existsById(5L)).thenReturn(true);
        ResponseEntity<Void> response = controller.delete(5L);
        assertEquals(204, response.getStatusCode().value());
        verify(repository).deleteById(5L);
    }

    @Test
    void deleteReturnsNotFoundWhenVacancyDoesNotExist() {
        when(repository.existsById(5L)).thenReturn(false);
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.delete(5L));
        assertEquals(404, error.getStatusCode().value());
        verify(repository, never()).deleteById(anyLong());
    }

    private void assertBadRequest(Runnable action) {
        ResponseStatusException error = assertThrows(ResponseStatusException.class, action::run);
        assertEquals(400, error.getStatusCode().value());
    }

    private Map<String, Object> validVacancy() {
        Map<String, Object> vacancy = new java.util.HashMap<>();
        vacancy.put("titulo", "Analista de Personas");
        vacancy.put("area", "Recursos Humanos");
        vacancy.put("ubicacion", "Puerto Montt");
        vacancy.put("modalidad", "Híbrida");
        vacancy.put("jornada", "Jornada completa");
        vacancy.put("tipoContrato", "Indefinido");
        vacancy.put("salario", "A convenir");
        vacancy.put("descripcion", "Apoyo al proceso de selección");
        vacancy.put("estado", "Borrador");
        vacancy.put("cupos", 3);
        vacancy.put("responsabilidades", List.of("Coordinar entrevistas"));
        vacancy.put("requisitos", List.of("Experiencia en selección"));
        vacancy.put("beneficios", List.of("Capacitación"));
        return vacancy;
    }

    private Vacancy vacancy(String state) {
        Vacancy vacancy = new Vacancy();
        vacancy.setTitulo("Cargo de prueba");
        vacancy.setArea("Tecnología");
        vacancy.setUbicacion("Puerto Montt");
        vacancy.setModalidad("Presencial");
        vacancy.setDescripcion("Descripción de prueba");
        vacancy.setEstado(state);
        vacancy.setCupos(1);
        return vacancy;
    }
}
