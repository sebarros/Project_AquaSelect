
package cl.aquachile.aquaselect.api;
import cl.aquachile.aquaselect.domain.ApplicationRecord;
import cl.aquachile.aquaselect.domain.Candidate;
import org.springframework.test.util.ReflectionTestUtils;
import cl.aquachile.aquaselect.domain.Vacancy;
import cl.aquachile.aquaselect.repository.ApplicationRepository;
import cl.aquachile.aquaselect.repository.CandidateRepository;
import cl.aquachile.aquaselect.repository.CvRepository;
import cl.aquachile.aquaselect.repository.UserRepository;
import cl.aquachile.aquaselect.repository.VacancyRepository;
import cl.aquachile.aquaselect.service.EmailNotificationService;
import cl.aquachile.aquaselect.service.SupabaseStorageService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PublicApplicationControllerTest {
    @Mock CandidateRepository candidates;
    @Mock VacancyRepository vacancies;
    @Mock ApplicationRepository applications;
    @Mock CvRepository cvs;
    @Mock UserRepository users;
    @Mock EmailNotificationService email;
    @Mock SupabaseStorageService storage;
    @InjectMocks PublicApplicationController controller;

    private Map<String, Object> validData() {
        return new java.util.HashMap<>(Map.of(
                "nombre", "Paula Nueva", "correo", "paula@example.cl", "telefono", "+56912345678",
                "rut", "12345678-5", "cv", "JVBERi0xLjQ=", "vacanteId", 4));
    }

    @Test
    void rejectsMissingRequiredField() {
        Map<String, Object> data = validData();
        data.remove("telefono");
        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> controller.apply(data));
        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        assertTrue(error.getReason().contains("telefono"));
    }

    @Test
    void rejectsInvalidEmail() {
        Map<String, Object> data = validData();
        data.put("correo", "correo-invalido");
        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> controller.apply(data));
        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        assertEquals("Correo electrónico no válido", error.getReason());
        verifyNoInteractions(vacancies);
    }

    @Test
    void returnsNotFoundWhenVacancyDoesNotExist() {
        when(vacancies.findById(4L)).thenReturn(Optional.empty());
        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> controller.apply(validData()));
        assertEquals(HttpStatus.NOT_FOUND, error.getStatusCode());
    }

    @Test
    void rejectsVacancyThatIsNotPublished() {
        Vacancy vacancy = new Vacancy();
        vacancy.setEstado("Borrador");
        when(vacancies.findById(4L)).thenReturn(Optional.of(vacancy));
        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> controller.apply(validData()));
        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        assertEquals("Vacante no disponible", error.getReason());
    }

    @Test
    void rejectsDuplicateApplicationForSameCandidateAndVacancy() {
        Vacancy vacancy = mock(Vacancy.class);
        when(vacancy.getId()).thenReturn(4L);
        when(vacancy.getEstado()).thenReturn("Publicada");
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(9L);
        when(candidate.getCorreo()).thenReturn("paula@example.cl");
        ApplicationRecord existing = new ApplicationRecord();
        existing.setCandidate(candidate);
        existing.setVacancy(vacancy);
        when(vacancies.findById(4L)).thenReturn(Optional.of(vacancy));
        when(candidates.findAll()).thenReturn(List.of(candidate));
        when(applications.findAll()).thenReturn(List.of(existing));

        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> controller.apply(validData()));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        assertTrue(error.getReason().contains("Ya existe una postulación"));
        verify(storage, never()).upload(any(), any(), any(), any());
    }

    @Test
    void registersApplicationStoresCvAndNotifiesTeam() {
        Vacancy vacancy = mock(Vacancy.class);
        when(vacancy.getEstado()).thenReturn("Publicada");
        when(vacancy.getTitulo()).thenReturn("Analista QA");
        when(vacancy.getArea()).thenReturn("Tecnología");
        when(vacancy.getPostulaciones()).thenReturn(null);
        when(vacancies.findById(4L)).thenReturn(Optional.of(vacancy));

        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(9L);
        when(candidate.getNombre()).thenReturn("Paula Nueva");
        when(candidate.getCorreo()).thenReturn("paula@example.cl");
        when(candidates.findAll()).thenReturn(List.of());
        when(candidates.save(any(Candidate.class))).thenReturn(candidate);
        when(applications.findAll()).thenReturn(List.of());
        when(users.findAll()).thenReturn(List.of(
                new cl.aquachile.aquaselect.domain.AppUser("Carlos Muñoz", "carlos@example.cl", "hash", "EVALUADOR")));

        ApplicationRecord saved = mock(ApplicationRecord.class);
        when(saved.getId()).thenReturn(71L);
        when(applications.save(any(ApplicationRecord.class))).thenReturn(saved);
        when(storage.upload(eq(9L), eq("Paula Nueva"), eq(71L), any(byte[].class)))
                .thenReturn("paula-9/postulacion-71/cv.pdf");

        var result = controller.apply(validData());

        assertEquals(Boolean.TRUE, result.get("ok"));
        assertEquals(71L, result.get("applicationId"));
        verify(cvs).save(any(cl.aquachile.aquaselect.domain.CvDocument.class));
        verify(vacancy).setPostulaciones(1);
        verify(vacancies).save(vacancy);
        verify(email).notifyApplication("Paula Nueva", "paula@example.cl", "Analista QA", "curriculum.pdf");
    }

    @Test
    void ignoresIncompleteExistingApplicationWhenCheckingDuplicates() {
        Vacancy vacancy = mock(Vacancy.class);
        when(vacancy.getEstado()).thenReturn("Publicada");
        when(vacancy.getTitulo()).thenReturn("Analista QA");
        when(vacancy.getArea()).thenReturn("Tecnología");
        when(vacancies.findById(4L)).thenReturn(Optional.of(vacancy));

        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(9L);
        when(candidate.getCorreo()).thenReturn("paula@example.cl");
        when(candidate.getNombre()).thenReturn("Paula Nueva");
        when(candidates.findAll()).thenReturn(List.of(candidate));

        ApplicationRecord incomplete = new ApplicationRecord();
        when(applications.findAll()).thenReturn(List.of(incomplete));
        when(users.findAll()).thenReturn(List.of());
        when(applications.save(any(ApplicationRecord.class))).thenAnswer(invocation -> {
            ApplicationRecord saved = invocation.getArgument(0);
            ReflectionTestUtils.setField(saved, "id", 74L);
            return saved;
        });
        when(storage.upload(eq(9L), eq("Paula Nueva"), eq(74L), any(byte[].class)))
                .thenReturn("paula/cv.pdf");

        var result = controller.apply(validData());

        assertEquals(Boolean.TRUE, result.get("ok"));
        assertEquals(74L, result.get("applicationId"));
    }

    @Test
    void rejectsInvalidBase64Pdf() {
        Map<String, Object> data = validData();
        data.put("cv", "not-base64!!!");
        Vacancy vacancy = mock(Vacancy.class);
        when(vacancy.getEstado()).thenReturn("Publicada");
        when(vacancies.findById(4L)).thenReturn(Optional.of(vacancy));
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(9L);
        when(candidate.getCorreo()).thenReturn("another@example.cl");
        when(candidates.findAll()).thenReturn(List.of(candidate));
        when(candidates.save(any(Candidate.class))).thenReturn(candidate);
        when(applications.findAll()).thenReturn(List.of());
        when(users.findAll()).thenReturn(List.of());
        when(applications.save(any(ApplicationRecord.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> controller.apply(data));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        assertEquals("El archivo CV no tiene un formato válido", error.getReason());
        verify(storage, never()).upload(any(), any(), any(), any());
    }

    @Test
    void existingCandidateIsUpdatedAndApplicationUsesFallbackEvaluatorAndDefaultCvName() {
        Vacancy vacancy = mock(Vacancy.class);
        when(vacancy.getEstado()).thenReturn("Publicada");
        when(vacancy.getTitulo()).thenReturn("Analista QA");
        when(vacancy.getArea()).thenReturn("Tecnología");
        when(vacancies.findById(4L)).thenReturn(Optional.of(vacancy));
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(9L);
        when(candidate.getNombre()).thenReturn("Paula Nueva");
        when(candidate.getCorreo()).thenReturn("paula@example.cl");
        when(candidates.findAll()).thenReturn(List.of(candidate));
        when(applications.findAll()).thenReturn(List.of());
        when(users.findAll()).thenReturn(List.of());
        when(applications.save(any(ApplicationRecord.class))).thenAnswer(invocation -> {
            ApplicationRecord saved = invocation.getArgument(0);
            ReflectionTestUtils.setField(saved, "id", 72L);
            return saved;
        });
        when(storage.upload(eq(9L), eq("Paula Nueva"), eq(72L), any(byte[].class)))
                .thenReturn("paula-9/postulacion-72/cv.pdf");
        when(cvs.save(any(cl.aquachile.aquaselect.domain.CvDocument.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Map<String, Object> data = validData();
        data.remove("nombreArchivo");
        data.remove("motivacion");
        var result = controller.apply(data);

        assertEquals(Boolean.TRUE, result.get("ok"));
        assertEquals(72L, result.get("applicationId"));
        verify(candidates).save(candidate);
        verify(email).notifyApplication("Paula Nueva", "paula@example.cl", "Analista QA", "curriculum.pdf");
    }

    @Test
    void continuesWhenEmailNotificationFails() {
        Vacancy vacancy = mock(Vacancy.class);
        when(vacancy.getEstado()).thenReturn("Publicada");
        when(vacancy.getTitulo()).thenReturn("Analista QA");
        when(vacancy.getArea()).thenReturn("Tecnología");
        when(vacancies.findById(4L)).thenReturn(Optional.of(vacancy));
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(9L);
        when(candidate.getNombre()).thenReturn("Paula");
        when(candidate.getCorreo()).thenReturn("paula@example.cl");
        when(candidates.findAll()).thenReturn(List.of(candidate));
        when(applications.findAll()).thenReturn(List.of());
        when(users.findAll()).thenReturn(List.of());
        when(applications.save(any(ApplicationRecord.class))).thenAnswer(invocation -> {
            ApplicationRecord saved = invocation.getArgument(0);
            ReflectionTestUtils.setField(saved, "id", 73L);
            return saved;
        });
        when(storage.upload(eq(9L), eq("Paula"), eq(73L), any(byte[].class)))
                .thenReturn("paula/cv.pdf");
        doThrow(new RuntimeException("Resend caído"))
                .when(email).notifyApplication(anyString(), anyString(), anyString(), anyString());

        var result = controller.apply(validData());
        assertEquals(Boolean.TRUE, result.get("ok"));
        assertEquals(73L, result.get("applicationId"));
        verify(vacancies).save(vacancy);
    }

    @Test
    void rejectsPdfWithInvalidHeader() {
        Map<String, Object> data = validData();
        data.put("cv", java.util.Base64.getEncoder().encodeToString("texto".getBytes()));
        Vacancy vacancy = mock(Vacancy.class);
        when(vacancy.getEstado()).thenReturn("Publicada");
        when(vacancies.findById(4L)).thenReturn(Optional.of(vacancy));
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(9L);
        when(candidate.getCorreo()).thenReturn("paula@example.cl");
        when(candidates.findAll()).thenReturn(List.of(candidate));
        when(applications.findAll()).thenReturn(List.of());
        when(users.findAll()).thenReturn(List.of());
        when(applications.save(any(ApplicationRecord.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> controller.apply(data));
        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        assertEquals("El archivo adjunto debe ser un PDF válido", error.getReason());
        verify(storage, never()).upload(any(), any(), any(), any());
    }
    @Test
    void assignsEvaluatorWithFewestApplications() {
        var carlos = new cl.aquachile.aquaselect.domain.AppUser("Carlos", "c@example.cl", "hash", "EVALUADOR");
        var patricia = new cl.aquachile.aquaselect.domain.AppUser("Patricia", "p@example.cl", "hash", "EVALUADOR");
        var inactive = new cl.aquachile.aquaselect.domain.AppUser("Inactivo", "i@example.cl", "hash", "EVALUADOR");
        inactive.setActivo(false);
        var records = new java.util.ArrayList<ApplicationRecord>();
        for (int i = 0; i < 9; i++) {
            var record = new ApplicationRecord();
            record.setResponsable(i < 4 ? "Carlos" : "Patricia");
            ReflectionTestUtils.setField(record, "id", (long) i + 1);
            records.add(record);
        }
        assertEquals("Carlos", PublicApplicationController.selectEvaluator(List.of(patricia, inactive, carlos), records));
        var next = new ApplicationRecord();
        next.setResponsable("Carlos");
        ReflectionTestUtils.setField(next, "id", 10L);
        records.add(next);
        assertEquals("Patricia", PublicApplicationController.selectEvaluator(List.of(carlos, patricia), records));
    }
}