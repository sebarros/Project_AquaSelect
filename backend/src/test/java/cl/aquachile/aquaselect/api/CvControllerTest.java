package cl.aquachile.aquaselect.api;

import cl.aquachile.aquaselect.domain.AppUser;
import cl.aquachile.aquaselect.domain.Candidate;
import cl.aquachile.aquaselect.domain.CvDocument;
import cl.aquachile.aquaselect.domain.ApplicationRecord;
import org.springframework.test.util.ReflectionTestUtils;
import cl.aquachile.aquaselect.repository.ApplicationRepository;
import cl.aquachile.aquaselect.repository.CandidateRepository;
import cl.aquachile.aquaselect.repository.CvRepository;
import cl.aquachile.aquaselect.repository.UserRepository;
import cl.aquachile.aquaselect.service.SupabaseStorageService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CvControllerTest {
    @Mock CvRepository cvs;
    @Mock CandidateRepository candidates;
    @Mock ApplicationRepository applications;
    @Mock UserRepository users;
    @Mock SupabaseStorageService storage;
    @InjectMocks CvController controller;

    private UsernamePasswordAuthenticationToken auth(String email) {
        return new UsernamePasswordAuthenticationToken(email, "");
    }

    @Test
    void rejectsEmptyCv() {
        var file = new MockMultipartFile("file", "cv.pdf", "application/pdf", new byte[0]);
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.upload(1L, null, file));
        assertEquals(400, error.getStatusCode().value());
    }

    @Test
    void rejectsFileThatIsNotPdf() {
        var file = new MockMultipartFile("file", "cv.pdf", "application/pdf", "texto".getBytes());
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.upload(1L, null, file));
        assertEquals("El contenido del archivo debe ser un PDF válido", error.getReason());
    }

    @Test
    void rejectsUploadForUnknownCandidate() {
        var file = new MockMultipartFile("file", "cv.pdf", "application/pdf", "%PDF-1.4".getBytes());
        when(candidates.findById(1L)).thenReturn(Optional.empty());
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.upload(1L, null, file));
        assertEquals(404, error.getStatusCode().value());
    }

    @Test
    void rejectsEvaluatorWhoIsNotResponsibleForCv() {
        CvDocument document = mock(CvDocument.class);
        when(document.getApplication()).thenReturn(null);
        when(cvs.findById(8L)).thenReturn(Optional.of(document));
        when(users.findByCorreoIgnoreCase("evaluator@example.cl"))
                .thenReturn(Optional.of(new AppUser("Carlos", "evaluator@example.cl", "hash", "EVALUADOR")));
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.download(8L, auth("evaluator@example.cl")));
        assertEquals(403, error.getStatusCode().value());
        verifyNoInteractions(storage);
    }

    @Test
    void analystCanDownloadCvAsPdf() {
        CvDocument document = mock(CvDocument.class);
        when(document.getStorageKey()).thenReturn("candidate-1/cv.pdf");
        when(document.getOriginalName()).thenReturn("curriculum.pdf");
        when(cvs.findById(8L)).thenReturn(Optional.of(document));
        when(users.findByCorreoIgnoreCase("ana@example.cl"))
                .thenReturn(Optional.of(new AppUser("Ana", "ana@example.cl", "hash", "ANALISTA")));
        byte[] content = "%PDF-1.4 contenido".getBytes();
        when(storage.download("candidate-1/cv.pdf")).thenReturn(content);

        var response = controller.download(8L, auth("ana@example.cl"));

        assertEquals(200, response.getStatusCode().value());
        assertArrayEquals(content, response.getBody());
        assertEquals("application/pdf", response.getHeaders().getContentType().toString());
    }

    @Test
    void uploadsValidPdfAndCreatesDocument() throws Exception {
        Candidate candidate = new Candidate("Paula", "paula@example.cl", "", "", "", "");
        ReflectionTestUtils.setField(candidate, "id", 10L);
        when(candidates.findById(10L)).thenReturn(Optional.of(candidate));
        when(storage.upload(eq(10L), eq("Paula"), isNull(), any(byte[].class)))
                .thenReturn("paula-10/postulacion-sin-asignar/cv.pdf");
        CvDocument saved = new CvDocument(null, candidate, "cv.pdf",
                "paula-10/postulacion-sin-asignar/cv.pdf", "application/pdf", 9);
        ReflectionTestUtils.setField(saved, "id", 21L);
        when(cvs.save(any(CvDocument.class))).thenReturn(saved);

        var file = new MockMultipartFile("file", "cv.pdf", "application/pdf",
                "%PDF-1.4 contenido".getBytes());

        var result = controller.upload(10L, null, file);

        assertEquals(21L, result.get("id"));
        assertEquals(10L, result.get("candidateId"));
        assertEquals(0L, result.get("applicationId"));
        assertEquals("cv.pdf", result.get("name"));
        verify(storage).upload(eq(10L), eq("Paula"), isNull(), any(byte[].class));
        verify(cvs).save(any(CvDocument.class));
    }

    @Test
    void rejectsApplicationThatBelongsToAnotherCandidate() throws Exception {
        Candidate candidate = new Candidate("Paula", "paula@example.cl", "", "", "", "");
        ReflectionTestUtils.setField(candidate, "id", 10L);
        Candidate other = new Candidate("Otra", "otra@example.cl", "", "", "", "");
        ReflectionTestUtils.setField(other, "id", 11L);
        ApplicationRecord application = new ApplicationRecord();
        application.setCandidate(other);

        when(candidates.findById(10L)).thenReturn(Optional.of(candidate));
        when(applications.findById(20L)).thenReturn(Optional.of(application));

        var file = new MockMultipartFile("file", "cv.pdf", "application/pdf",
                "%PDF-1.4 contenido".getBytes());

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.upload(10L, 20L, file));

        assertEquals(400, error.getStatusCode().value());
        verifyNoInteractions(storage);
        verify(cvs, never()).save(any());
    }

    @Test
    void rejectsUnknownApplication() throws Exception {
        Candidate candidate = new Candidate("Paula", "paula@example.cl", "", "", "", "");
        ReflectionTestUtils.setField(candidate, "id", 10L);
        when(candidates.findById(10L)).thenReturn(Optional.of(candidate));
        when(applications.findById(20L)).thenReturn(Optional.empty());

        var file = new MockMultipartFile("file", "cv.pdf", "application/pdf",
                "%PDF-1.4 contenido".getBytes());

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.upload(10L, 20L, file));

        assertEquals(404, error.getStatusCode().value());
    }

    @Test
    void rejectsDownloadForUnknownCv() {
        when(cvs.findById(99L)).thenReturn(Optional.empty());

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.download(99L, auth("ana@example.cl")));

        assertEquals(404, error.getStatusCode().value());
    }

    @Test
    void evaluatorCanDownloadAssignedCv() {
        Candidate candidate = new Candidate("Paula", "paula@example.cl", "", "", "", "");
        ReflectionTestUtils.setField(candidate, "id", 10L);
        ApplicationRecord application = new ApplicationRecord();
        application.setCandidate(candidate);
        application.setResponsable("Carlos");

        CvDocument document = mock(CvDocument.class);
        when(document.getApplication()).thenReturn(application);
        when(document.getStorageKey()).thenReturn("paula/cv.pdf");
        when(document.getOriginalName()).thenReturn("cv.pdf");
        when(cvs.findById(8L)).thenReturn(Optional.of(document));
        when(users.findByCorreoIgnoreCase("carlos@example.cl"))
                .thenReturn(Optional.of(new AppUser("Carlos", "carlos@example.cl", "hash", "EVALUADOR")));
        byte[] content = "%PDF-1.4 contenido".getBytes();
        when(storage.download("paula/cv.pdf")).thenReturn(content);

        var response = controller.download(8L, auth("carlos@example.cl"));

        assertEquals(200, response.getStatusCode().value());
        assertArrayEquals(content, response.getBody());
        verify(storage).download("paula/cv.pdf");
    }

    @Test
    void rejectsCvLargerThanFiveMb() {
        var file = new MockMultipartFile("file", "large.pdf", "application/pdf", new byte[5 * 1024 * 1024 + 1]);
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.upload(1L, null, file));
        assertEquals(400, error.getStatusCode().value());
        verifyNoInteractions(candidates, storage, cvs);
    }

    @Test
    void uploadsPdfLinkedToApplication() throws Exception {
        Candidate candidate = new Candidate("Paula", "paula@example.cl", "", "", "", "");
        ReflectionTestUtils.setField(candidate, "id", 10L);
        ApplicationRecord application = new ApplicationRecord();
        ReflectionTestUtils.setField(application, "id", 20L);
        application.setCandidate(candidate);
        when(candidates.findById(10L)).thenReturn(Optional.of(candidate));
        when(applications.findById(20L)).thenReturn(Optional.of(application));
        when(storage.upload(eq(10L), eq("Paula"), eq(20L), any(byte[].class)))
                .thenReturn("paula-10/postulacion-20/cv.pdf");
        CvDocument saved = new CvDocument(application, candidate, "curriculum.pdf",
                "paula-10/postulacion-20/cv.pdf", "application/pdf", 12);
        ReflectionTestUtils.setField(saved, "id", 22L);
        when(cvs.save(any(CvDocument.class))).thenReturn(saved);
        var file = new MockMultipartFile("file", null, "application/pdf", "%PDF-1.4 test".getBytes());

        var result = controller.upload(10L, 20L, file);

        assertEquals(22L, result.get("id"));
        assertEquals(20L, result.get("applicationId"));
        assertEquals("curriculum.pdf", result.get("name"));
        verify(storage).upload(eq(10L), eq("Paula"), eq(20L), any(byte[].class));
    }

    @Test
    void rejectsDownloadForUnsupportedRole() {
        CvDocument document = mock(CvDocument.class);
        when(cvs.findById(8L)).thenReturn(Optional.of(document));
        when(users.findByCorreoIgnoreCase("viewer@example.cl"))
                .thenReturn(Optional.of(new AppUser("Viewer", "viewer@example.cl", "hash", "ADMIN")));
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> controller.download(8L, auth("viewer@example.cl")));
        assertEquals(403, error.getStatusCode().value());
        verifyNoInteractions(storage);
    }
}
