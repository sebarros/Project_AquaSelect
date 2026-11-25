package cl.aquachile.aquaselect.domain;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class DomainObjectsTest {

    @Test
    void appUserNormalizesEmailAndExposesAllFields() {
        AppUser user = new AppUser("Ana", "ANA@EXAMPLE.CL", "hash", "ANALISTA");
        ReflectionTestUtils.setField(user, "id", 7L);

        assertEquals(7L, user.getId());
        assertEquals("ANA@EXAMPLE.CL".toLowerCase(), user.getCorreo());
        assertEquals("Ana", user.getNombre());
        assertEquals("hash", user.getPasswordHash());
        assertEquals("ANALISTA", user.getRol());
        assertTrue(user.isActivo());

        user.setNombre("Ana Torres");
        user.setCorreo("NUEVO@EXAMPLE.CL");
        user.setPasswordHash("new");
        user.setRol("EVALUADOR");
        user.setActivo(false);

        assertEquals("Ana Torres", user.getNombre());
        assertEquals("nuevo@example.cl", user.getCorreo());
        assertEquals("new", user.getPasswordHash());
        assertEquals("EVALUADOR", user.getRol());
        assertFalse(user.isActivo());
    }

    @Test
    void candidateStoresAndUpdatesAllFields() {
        Candidate candidate = new Candidate("Ana", "ana@example.cl", "123", "1-9", "Analista", "TI");
        ReflectionTestUtils.setField(candidate, "id", 4L);

        assertEquals(4L, candidate.getId());
        assertEquals("Ana", candidate.getNombre());
        assertEquals("ana@example.cl", candidate.getCorreo());
        assertEquals("123", candidate.getTelefono());
        assertEquals("1-9", candidate.getRut());
        assertEquals("Analista", candidate.getCargo());
        assertEquals("TI", candidate.getFamilia());

        candidate.setNombre("Ana Torres");
        candidate.setCorreo("ana2@example.cl");
        candidate.setTelefono("456");
        candidate.setRut("2-7");
        candidate.setCargo("QA");
        candidate.setFamilia("Tecnologia");

        assertEquals("Ana Torres", candidate.getNombre());
        assertEquals("ana2@example.cl", candidate.getCorreo());
        assertEquals("456", candidate.getTelefono());
        assertEquals("2-7", candidate.getRut());
        assertEquals("QA", candidate.getCargo());
        assertEquals("Tecnologia", candidate.getFamilia());
    }

    @Test
    void applicationRecordDefaultsAndSettersWork() {
        ApplicationRecord record = new ApplicationRecord();
        Candidate candidate = new Candidate("Ana", "ana@example.cl", "", "", "", "");
        Vacancy vacancy = new Vacancy();
        LocalDate date = LocalDate.of(2026, 11, 20);

        record.setCandidate(candidate);
        record.setVacancy(vacancy);
        record.setCargo("QA");
        record.setFamilia("TI");
        record.setFecha(date);
        record.setEstado("Finalizada");
        record.setResponsable("Carlos");
        record.setObservaciones("Obs");
        record.setFechaEvaluacion(date);
        record.setResultado("Favorable");
        record.setEvaluacion("Evaluacion");
        record.setEntrevistaFecha("2026-11-20T10:00");
        record.setEntrevista("Entrevista agendada");

        assertSame(candidate, record.getCandidate());
        assertSame(vacancy, record.getVacancy());
        assertEquals("QA", record.getCargo());
        assertEquals("TI", record.getFamilia());
        assertEquals(date, record.getFecha());
        assertEquals("Finalizada", record.getEstado());
        assertEquals("Carlos", record.getResponsable());
        assertEquals("Obs", record.getObservaciones());
        assertEquals(date, record.getFechaEvaluacion());
        assertEquals("Favorable", record.getResultado());
        assertEquals("Evaluacion", record.getEvaluacion());
        assertEquals("2026-11-20T10:00", record.getEntrevistaFecha());
        assertEquals("Entrevista agendada", record.getEntrevista());
    }

    @Test
    void cvDocumentExposesStoredMetadata() {
        Candidate candidate = new Candidate("Ana", "ana@example.cl", "", "", "", "");
        ApplicationRecord application = new ApplicationRecord();
        Instant before = Instant.now();
        CvDocument document = new CvDocument(application, candidate, "cv.pdf", "ana/cv.pdf",
                "application/pdf", 1234);
        Instant after = Instant.now();

        assertSame(application, document.getApplication());
        assertSame(candidate, document.getCandidate());
        assertEquals("cv.pdf", document.getOriginalName());
        assertEquals("ana/cv.pdf", document.getStorageKey());
        assertEquals("application/pdf", document.getContentType());
        assertEquals(1234, document.getSizeBytes());
        assertNotNull(document.getUploadedAt());
        assertFalse(document.getUploadedAt().isBefore(before));
        assertFalse(document.getUploadedAt().isAfter(after));
    }
}
