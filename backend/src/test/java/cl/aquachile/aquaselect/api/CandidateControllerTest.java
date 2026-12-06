package cl.aquachile.aquaselect.api;
import cl.aquachile.aquaselect.domain.AppUser;
import cl.aquachile.aquaselect.domain.ApplicationRecord;
import cl.aquachile.aquaselect.domain.Candidate;
import cl.aquachile.aquaselect.repository.ApplicationRepository;
import cl.aquachile.aquaselect.repository.CandidateRepository;
import cl.aquachile.aquaselect.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CandidateControllerTest {
    @Mock CandidateRepository candidates;
    @Mock ApplicationRepository applications;
    @Mock UserRepository users;
    @Mock cl.aquachile.aquaselect.repository.CvRepository cvs;
    @Mock CvController cvController;
    @InjectMocks CandidateController controller;

    private Authentication auth(String email) {
        return new UsernamePasswordAuthenticationToken(email, "");
    }

    private AppUser user(String role, String name) {
        return new AppUser(name, "user@example.cl", "hash", role);
    }

    @Test
    void analystCanListEveryCandidate() {
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(1L);
        when(candidate.getNombre()).thenReturn("Ana");
        when(candidate.getCorreo()).thenReturn("ana@example.cl");
        when(users.findByCorreoIgnoreCase("ana@example.cl")).thenReturn(Optional.of(user("ANALISTA", "Ana")));
        when(candidates.findAll()).thenReturn(List.of(candidate));

        List<Map<String, Object>> result = controller.all(auth("ana@example.cl"));

        assertEquals(1, result.size());
        assertEquals("Ana", result.get(0).get("nombre"));
        assertEquals("ana@example.cl", result.get(0).get("correo"));
        verify(applications, never()).findAll();
    }

    @Test
    void evaluatorOnlyReceivesAssignedCandidates() {
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(12L);
        when(candidate.getNombre()).thenReturn("Carlos Postulante");
        when(candidate.getCorreo()).thenReturn("candidato@example.cl");
        ApplicationRecord record = new ApplicationRecord();
        record.setCandidate(candidate);
        record.setResponsable("Carlos Muñoz");
        when(users.findByCorreoIgnoreCase("carlos@example.cl"))
                .thenReturn(Optional.of(user("EVALUADOR", "Carlos Muñoz")));
        when(applications.findAll()).thenReturn(List.of(record));
        when(candidates.findAllById(any())).thenReturn(List.of(candidate));

        List<Map<String, Object>> result = controller.all(auth("carlos@example.cl"));

        assertEquals(1, result.size());
        assertEquals("Carlos Postulante", result.get(0).get("nombre"));
        verify(candidates).findAllById(any());
    }

    @Test
    void createsCandidateAndTrimsRequiredFields() throws Exception {
        Candidate saved = mock(Candidate.class);
        when(saved.getId()).thenReturn(11L);
        when(saved.getNombre()).thenReturn("Paula Nueva");
        when(saved.getCorreo()).thenReturn("paula@example.cl");
        when(candidates.save(any(Candidate.class))).thenReturn(saved);
        var file = new org.springframework.mock.web.MockMultipartFile("file", "cv.pdf", "application/pdf", new byte[]{1});
        when(cvController.upload(11L, null, file)).thenReturn(Map.of("id", 1L, "name", "cv.pdf"));
        Map<String, Object> result = controller.createWithCv(Map.of(
                "nombre", "  Paula Nueva  ", "correo", " paula@example.cl ",
                "telefono", "+56912345678", "rut", "12345678-5", "cargo", "Analista", "familia", "TI"), file);

        assertEquals("Paula Nueva", result.get("nombre"));
        assertEquals("paula@example.cl", result.get("correo"));
        verify(candidates).save(any(Candidate.class));
    }

    @Test
    void rejectsCandidateWithoutName() {
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.createWithCv(Map.of("correo", "x@example.cl"), new org.springframework.mock.web.MockMultipartFile("file", new byte[]{1})));
        assertEquals(400, error.getStatusCode().value());
        verify(candidates, never()).save(any());
    }

    @Test
    void updatesCandidateFields() {
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(3L);
        when(candidate.getNombre()).thenReturn("Después");
        when(candidate.getCorreo()).thenReturn("despues@example.cl");
        when(candidates.findById(3L)).thenReturn(Optional.of(candidate));
        when(candidates.save(candidate)).thenReturn(candidate);
        Map<String, Object> result = controller.update(3L, Map.of(
                "nombre", "Después", "correo", "despues@example.cl", "telefono", "2",
                "rut", "2-7", "cargo", "Desarrollador", "familia", "Tecnología"));
        assertEquals("Después", result.get("nombre"));
        assertEquals("despues@example.cl", result.get("correo"));
    }

    @Test
    void updateRejectsMissingCandidate() {
        when(candidates.findById(99L)).thenReturn(Optional.empty());

        assertThrows(java.util.NoSuchElementException.class,
                () -> controller.update(99L, Map.of(
                        "nombre", "Ana", "correo", "ana@example.cl")));
        verify(candidates, never()).save(any());
    }

    @Test
    void reqRejectsWhitespaceOnlyRequiredField() {
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.createWithCv(Map.of("nombre", "   ", "correo", "x@example.cl"), new org.springframework.mock.web.MockMultipartFile("file", new byte[]{1})));
        assertEquals(400, error.getStatusCode().value());
        assertTrue(error.getReason().contains("nombre"));
    }

    @Test
    void rejectsCreationWithoutCv() {
        assertEquals(400, assertThrows(ResponseStatusException.class,
                () -> controller.create(Map.of("nombre", "Ana", "correo", "ana@example.cl"))).getStatusCode().value());
        verify(candidates, never()).save(any());
    }

    @Test
    void deletesCandidate() {
        var response = controller.delete(9L);
        assertEquals(204, response.getStatusCode().value());
        verify(candidates).deleteById(9L);
    }
}
