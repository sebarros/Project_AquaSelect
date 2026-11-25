package cl.aquachile.aquaselect.api;

import cl.aquachile.aquaselect.domain.AppUser;
import cl.aquachile.aquaselect.domain.ApplicationRecord;
import cl.aquachile.aquaselect.domain.Candidate;
import cl.aquachile.aquaselect.domain.CvDocument;
import cl.aquachile.aquaselect.domain.Vacancy;
import org.springframework.test.util.ReflectionTestUtils;
import cl.aquachile.aquaselect.repository.ApplicationRepository;
import cl.aquachile.aquaselect.repository.CandidateRepository;
import cl.aquachile.aquaselect.repository.CvRepository;
import cl.aquachile.aquaselect.repository.UserRepository;
import cl.aquachile.aquaselect.repository.VacancyRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApplicationControllerTest {
    @Mock ApplicationRepository applications;
    @Mock CandidateRepository candidates;
    @Mock VacancyRepository vacancies;
    @Mock UserRepository users;
    @Mock CvRepository cvs;
    @InjectMocks ApplicationController controller;

    private UsernamePasswordAuthenticationToken auth(String email) {
        return new UsernamePasswordAuthenticationToken(email, "");
    }

    private ApplicationRecord record(Candidate candidate, String owner) {
        ApplicationRecord record = new ApplicationRecord();
        record.setCandidate(candidate);
        record.setCargo("Analista QA");
        record.setFamilia("Tecnología");
        record.setFecha(LocalDate.of(2026, 11, 1));
        record.setEstado("Pendiente");
        record.setResponsable(owner);
        return record;
    }

    @Test
    void analystCanListAllApplications() {
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(1L);
        when(candidate.getNombre()).thenReturn("Valentina Soto");
        ApplicationRecord record = record(candidate, "Carlos Muñoz");
        when(users.findByCorreoIgnoreCase("ana@example.cl"))
                .thenReturn(Optional.of(new AppUser("Ana", "ana@example.cl", "hash", "ANALISTA")));
        when(applications.findAll()).thenReturn(List.of(record));
        when(cvs.findAll()).thenReturn(List.of());

        var result = controller.all(auth("ana@example.cl"));

        assertEquals(1, result.size());
        assertEquals("Valentina Soto", result.get(0).get("candidato"));
        assertEquals("Carlos Muñoz", result.get(0).get("responsable"));
    }

    @Test
    void evaluatorOnlySeesAssignedApplications() {
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(1L);
        when(candidate.getNombre()).thenReturn("Valentina Soto");
        ApplicationRecord assigned = record(candidate, "Carlos Muñoz");
        ApplicationRecord other = record(candidate, "Patricia Vega");
        when(users.findByCorreoIgnoreCase("carlos@example.cl"))
                .thenReturn(Optional.of(new AppUser("Carlos Muñoz", "carlos@example.cl", "hash", "EVALUADOR")));
        when(applications.findAll()).thenReturn(List.of(assigned, other));
        when(cvs.findAll()).thenReturn(List.of());

        var result = controller.all(auth("carlos@example.cl"));

        assertEquals(1, result.size());
        assertEquals("Carlos Muñoz", result.get(0).get("responsable"));
    }

    @Test
    void createsApplicationWithPendingStateAndDefaultDate() {
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(4L);
        when(candidate.getNombre()).thenReturn("Paula Nueva");
        when(candidates.findById(4L)).thenReturn(Optional.of(candidate));
        when(applications.save(any(ApplicationRecord.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(cvs.findAll()).thenReturn(List.of());

        var result = controller.create(Map.of(
                "candidatoId", 4, "cargo", "Analista", "familia", "Tecnología",
                "responsable", "Carlos Muñoz", "observaciones", "Primera entrevista"));

        assertEquals("Paula Nueva", result.get("candidato"));
        assertEquals("Pendiente", result.get("estado"));
        assertEquals(LocalDate.now().toString(), result.get("fecha"));
        verify(applications).save(any(ApplicationRecord.class));
    }

    @Test
    void evaluatorCanUpdateEvaluationButCannotChangeAssignmentFields() {
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(1L);
        when(candidate.getNombre()).thenReturn("Valentina Soto");
        ApplicationRecord existing = record(candidate, "Carlos Muñoz");
        when(applications.findById(7L)).thenReturn(Optional.of(existing));
        when(users.findByCorreoIgnoreCase("carlos@example.cl"))
                .thenReturn(Optional.of(new AppUser("Carlos Muñoz", "carlos@example.cl", "hash", "EVALUADOR")));
        when(applications.save(existing)).thenReturn(existing);
        when(cvs.findAll()).thenReturn(List.of());

        var result = controller.update(7L, Map.of("estado", "Finalizada", "resultado", "Favorable",
                "cargo", "Cargo alterado", "responsable", "Otra persona"), auth("carlos@example.cl"));

        assertEquals("Finalizada", result.get("estado"));
        assertEquals("Favorable", result.get("resultado"));
        assertEquals("Analista QA", result.get("cargo"));
        assertEquals("Carlos Muñoz", result.get("responsable"));
    }

    @Test
    void rejectsInvalidApplicationState() {
        Candidate candidate = mock(Candidate.class);
        ApplicationRecord existing = record(candidate, "Carlos Muñoz");
        when(applications.findById(7L)).thenReturn(Optional.of(existing));
        when(users.findByCorreoIgnoreCase("ana@example.cl"))
                .thenReturn(Optional.of(new AppUser("Ana", "ana@example.cl", "hash", "ANALISTA")));

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.update(7L, Map.of("estado", "Rechazada"), auth("ana@example.cl")));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        verify(applications, never()).save(any());
    }

    @Test
    void deletesApplication() {
        var response = controller.delete(9L);
        assertEquals(204, response.getStatusCode().value());
        verify(applications).deleteById(9L);
    }

    @Test
    void analystCanUpdateAssignmentFieldsAndEvaluationFields() {
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(1L);
        when(candidate.getNombre()).thenReturn("Valentina");
        ApplicationRecord existing = record(candidate, "Carlos");
        when(applications.findById(7L)).thenReturn(Optional.of(existing));
        when(users.findByCorreoIgnoreCase("ana@example.cl"))
                .thenReturn(Optional.of(new AppUser("Ana", "ana@example.cl", "hash", "ANALISTA")));
        when(applications.save(existing)).thenReturn(existing);
        when(cvs.findAll()).thenReturn(List.of());

        var result = controller.update(7L, Map.ofEntries(
                Map.entry("cargo", "Senior QA"),
                Map.entry("familia", "Tecnología"),
                Map.entry("responsable", "Patricia Vega"),
                Map.entry("observaciones", "Nueva observación"),
                Map.entry("fecha", "2026-11-10"),
                Map.entry("estado", "En proceso"),
                Map.entry("resultado", "Favorable"),
                Map.entry("evaluacion", "Buen perfil"),
                Map.entry("fechaEvaluacion", "2026-11-11"),
                Map.entry("entrevistaFecha", "2026-11-12T10:00"),
                Map.entry("entrevista", "Entrevista confirmada")
        ), auth("ana@example.cl"));

        assertEquals("Senior QA", existing.getCargo());
        assertEquals("Patricia Vega", existing.getResponsable());
        assertEquals(LocalDate.of(2026, 11, 10), existing.getFecha());
        assertEquals("En proceso", result.get("estado"));
        assertEquals("Favorable", result.get("resultado"));
        assertEquals(LocalDate.of(2026, 11, 11), result.get("fechaEvaluacion"));
        assertEquals("Entrevista confirmada", result.get("entrevista"));
    }

    @Test
    void evaluatorCannotUpdateApplicationAssignedToSomeoneElse() {
        Candidate candidate = mock(Candidate.class);
        ApplicationRecord existing = record(candidate, "Patricia Vega");
        when(applications.findById(7L)).thenReturn(Optional.of(existing));
        when(users.findByCorreoIgnoreCase("carlos@example.cl"))
                .thenReturn(Optional.of(new AppUser("Carlos Muñoz", "carlos@example.cl", "hash", "EVALUADOR")));

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.update(7L, Map.of("estado", "Finalizada"), auth("carlos@example.cl")));

        assertEquals(HttpStatus.FORBIDDEN, error.getStatusCode());
        verify(applications, never()).save(any());
    }

    @Test
    void createUsesVacancyWhenItIsProvided() {
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(4L);
        when(candidate.getNombre()).thenReturn("Paula");
        Vacancy vacancy = new Vacancy();
        ReflectionTestUtils.setField(vacancy, "id", 8L);

        when(candidates.findById(4L)).thenReturn(Optional.of(candidate));
        when(vacancies.findById(8L)).thenReturn(Optional.of(vacancy));
        when(applications.save(any(ApplicationRecord.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(cvs.findAll()).thenReturn(List.of());

        var result = controller.create(Map.of(
                "candidatoId", 4,
                "vacanteId", 8,
                "cargo", "QA",
                "familia", "TI",
                "responsable", "Carlos"
        ));

        assertEquals(8L, result.get("vacanteId"));
    }

    @Test
    void evaluatorCanListOnlyApplicationsAssignedIgnoringCase() {
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(1L);
        when(candidate.getNombre()).thenReturn("Valentina");
        ApplicationRecord assigned = record(candidate, "carlos muñoz");
        when(users.findByCorreoIgnoreCase("carlos@example.cl"))
                .thenReturn(Optional.of(new AppUser("Carlos Muñoz", "carlos@example.cl", "hash", "EVALUADOR")));
        when(applications.findAll()).thenReturn(List.of(assigned));
        when(cvs.findAll()).thenReturn(List.of());

        var result = controller.all(auth("carlos@example.cl"));

        assertEquals(1, result.size());
    }

    @Test
    void mapIncludesOptionalFieldsAndMatchingCv() {
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(5L);
        when(candidate.getNombre()).thenReturn("Valentina");
        ApplicationRecord record = record(candidate, "Carlos");
        ReflectionTestUtils.setField(record, "id", 12L);
        Vacancy vacancy = new Vacancy();
        ReflectionTestUtils.setField(vacancy, "id", 44L);
        record.setVacancy(vacancy);
        record.setFechaEvaluacion(LocalDate.of(2026, 11, 20));
        record.setResultado("Favorable");
        record.setEvaluacion("Muy buen perfil");
        record.setEntrevistaFecha("2026-11-21T10:00");
        record.setEntrevista("Confirmada");

        CvDocument cv = mock(CvDocument.class);
        when(cv.getApplication()).thenReturn(record);
        when(cv.getId()).thenReturn(88L);
        when(cvs.findAll()).thenReturn(List.of(cv));
        when(users.findByCorreoIgnoreCase("carlos@example.cl"))
                .thenReturn(Optional.of(new AppUser("Carlos", "carlos@example.cl", "hash", "EVALUADOR")));
        when(applications.findAll()).thenReturn(List.of(record));

        var result = controller.all(auth("carlos@example.cl"));

        assertEquals(1, result.size());
        assertEquals(44L, result.get(0).get("vacanteId"));
        assertEquals(88L, result.get(0).get("cvId"));
        assertEquals(LocalDate.of(2026, 11, 20), result.get(0).get("fechaEvaluacion"));
        assertEquals("Favorable", result.get(0).get("resultado"));
        assertEquals("Muy buen perfil", result.get(0).get("evaluacion"));
        assertEquals("Confirmada", result.get(0).get("entrevista"));
    }

    @Test
    void createUsesProvidedDateAndKeepsNullVacancyWhenIdDoesNotExist() {
        Candidate candidate = mock(Candidate.class);
        when(candidate.getId()).thenReturn(7L);
        when(candidate.getNombre()).thenReturn("Paula");
        when(candidates.findById(7L)).thenReturn(Optional.of(candidate));
        when(vacancies.findById(999L)).thenReturn(Optional.empty());
        when(applications.save(any(ApplicationRecord.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(cvs.findAll()).thenReturn(List.of());

        var result = controller.create(Map.of(
                "candidatoId", 7, "cargo", "QA", "familia", "TI",
                "responsable", "Carlos", "observaciones", "Observación",
                "fecha", "2026-11-15", "vacanteId", 999));

        assertEquals("2026-11-15", result.get("fecha"));
        assertNull(result.get("vacanteId"));
    }

    @Test
    void updateRejectsUnknownApplication() {
        when(applications.findById(404L)).thenReturn(Optional.empty());
        assertThrows(java.util.NoSuchElementException.class,
                () -> controller.update(404L, Map.of("estado", "Pendiente"), auth("ana@example.cl")));
        verify(users, never()).findByCorreoIgnoreCase(anyString());
    }

    @Test
    void analystUpdateCanLeaveDateUnchanged() {
        Candidate candidate = mock(Candidate.class);
        ApplicationRecord existing = record(candidate, "Carlos");
        existing.setFecha(LocalDate.of(2026, 11, 1));
        when(applications.findById(8L)).thenReturn(Optional.of(existing));
        when(users.findByCorreoIgnoreCase("ana@example.cl"))
                .thenReturn(Optional.of(new AppUser("Ana", "ana@example.cl", "hash", "ANALISTA")));
        when(applications.save(existing)).thenReturn(existing);
        when(cvs.findAll()).thenReturn(List.of());

        controller.update(8L, Map.of("cargo", "Senior QA", "familia", "TI",
                "responsable", "Ana", "observaciones", "Sin cambios"), auth("ana@example.cl"));

        assertEquals(LocalDate.of(2026, 11, 1), existing.getFecha());
        assertEquals("Senior QA", existing.getCargo());
    }

    @Test
    void evaluatorWithDifferentCaseNameCanUpdateAssignedApplication() {
        Candidate candidate = mock(Candidate.class);
        ApplicationRecord existing = record(candidate, "Carlos Muñoz");
        when(applications.findById(10L)).thenReturn(Optional.of(existing));
        when(users.findByCorreoIgnoreCase("carlos@example.cl"))
                .thenReturn(Optional.of(new AppUser("cArLoS mUñOz", "carlos@example.cl", "hash", "EVALUADOR")));
        when(applications.save(existing)).thenReturn(existing);
        when(cvs.findAll()).thenReturn(List.of());

        var result = controller.update(10L, Map.of("estado", "Pendiente"), auth("carlos@example.cl"));

        assertEquals("Pendiente", result.get("estado"));
        verify(applications).save(existing);
    }
}
