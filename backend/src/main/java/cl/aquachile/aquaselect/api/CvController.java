package cl.aquachile.aquaselect.api;

import cl.aquachile.aquaselect.domain.*;
import cl.aquachile.aquaselect.repository.*;
import cl.aquachile.aquaselect.service.SupabaseStorageService;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@RestController
@RequestMapping("/api/cvs")
public class CvController {
    private final CvRepository cvs;
    private final CandidateRepository candidates;
    private final ApplicationRepository apps;
    private final UserRepository users;
    private final SupabaseStorageService storage;

    public CvController(CvRepository cvs, CandidateRepository candidates,
                        ApplicationRepository apps, UserRepository users,
                        SupabaseStorageService storage) {
        this.cvs = cvs;
        this.candidates = candidates;
        this.apps = apps;
        this.users = users;
        this.storage = storage;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ANALISTA')")
    public Map<String, Object> upload(@RequestParam Long candidateId,
                                      @RequestParam(required = false) Long applicationId,
                                      @RequestPart("file") MultipartFile file) throws Exception {
        if (file.isEmpty() || file.getSize() > 5 * 1024 * 1024 ||
                !MediaType.APPLICATION_PDF_VALUE.equalsIgnoreCase(file.getContentType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "El CV debe ser PDF y pesar hasta 5 MB");
        }
        Candidate candidate = candidates.findById(candidateId).orElseThrow();
        ApplicationRecord application = applicationId == null ? null :
                apps.findById(applicationId).orElseThrow();
        if (application != null && !application.getCandidate().getId().equals(candidate.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "La postulación no corresponde al postulante");
        }

        String objectPath = storage.upload(candidate.getId(), candidate.getNombre(),
                application == null ? null : application.getId(), file.getBytes());
        CvDocument doc = cvs.save(new CvDocument(application, candidate,
                file.getOriginalFilename() == null ? "curriculum.pdf" : file.getOriginalFilename(),
                objectPath, MediaType.APPLICATION_PDF_VALUE, file.getSize()));

        return Map.of("id", doc.getId(), "candidateId", candidate.getId(),
                "applicationId", application == null ? 0 : application.getId(),
                "name", doc.getOriginalName());
    }

    @GetMapping("/{id}")
    public ResponseEntity<byte[]> download(@PathVariable Long id, Authentication auth) {
        CvDocument doc = cvs.findById(id).orElseThrow();
        var user = users.findByCorreoIgnoreCase(auth.getName()).orElseThrow();
        if (user.getRol().equals("EVALUADOR") &&
                (doc.getApplication() == null ||
                 !user.getNombre().equalsIgnoreCase(doc.getApplication().getResponsable()))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        byte[] bytes = storage.download(doc.getStorageKey());
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(doc.getOriginalName()).build().toString())
                .body(bytes);
    }
}
