
package cl.aquachile.aquaselect.api;

import cl.aquachile.aquaselect.domain.*;
import cl.aquachile.aquaselect.repository.*;
import cl.aquachile.aquaselect.service.SupabaseStorageService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/cvs")
public class CvController {

    private final CvRepository cvs;
    private final CandidateRepository candidates;
    private final ApplicationRepository apps;
    private final UserRepository users;
    private final SupabaseStorageService storage;

    // Constructor utilizado por Spring Boot
    @Autowired
    public CvController(
            CvRepository cvs,
            CandidateRepository candidates,
            ApplicationRepository apps,
            UserRepository users,
            SupabaseStorageService storage
    ) {
        this.cvs = cvs;
        this.candidates = candidates;
        this.apps = apps;
        this.users = users;
        this.storage = storage;
    }

    // Subir CV
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ANALISTA')")
    public Map<String, Object> upload(
            @RequestParam Long candidateId,
            @RequestParam(required = false) Long applicationId,
            @RequestPart("file") MultipartFile file
    ) throws Exception {

        // Validar archivo
        if (file.isEmpty() || file.getSize() > 5 * 1024 * 1024) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El CV debe pesar más de 0 bytes y hasta 5 MB"
            );
        }

        byte[] content = file.getBytes();

        if (!esPdf(content)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "El contenido del archivo debe ser un PDF válido"
            );
        }

        // Buscar postulante
        Candidate candidate = candidates.findById(candidateId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Postulante no encontrado"
                        )
                );

        // Buscar postulación si se proporciona su ID
        ApplicationRecord application = applicationId == null
                ? null
                : apps.findById(applicationId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Postulación no encontrada"
                                )
                        );

        // Verificar que la postulación corresponda al postulante
        if (application != null
                && !application.getCandidate().getId()
                        .equals(candidate.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La postulación no corresponde al postulante"
            );
        }

        // Subir archivo a Supabase Storage
        String objectPath = storage.upload(
                candidate.getId(),
                candidate.getNombre(),
                application == null ? null : application.getId(),
                content
        );

        // Guardar información del CV en la base de datos
        CvDocument doc = cvs.save(
                new CvDocument(
                        application,
                        candidate,
                        file.getOriginalFilename() == null
                                ? "curriculum.pdf"
                                : file.getOriginalFilename(),
                        objectPath,
                        MediaType.APPLICATION_PDF_VALUE,
                        file.getSize()
                )
        );

        return Map.of(
                "id", doc.getId(),
                "candidateId", candidate.getId(),
                "applicationId",
                application == null ? 0 : application.getId(),
                "name", doc.getOriginalName()
        );
    }

    // Descargar CV
    @GetMapping("/{id}")
    public ResponseEntity<byte[]> download(
            @PathVariable Long id,
            Authentication auth
    ) {

        // Buscar documento
        CvDocument doc = cvs.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "CV no encontrado"
                        )
                );

        // Buscar usuario autenticado
        var user = users.findByCorreoIgnoreCase(auth.getName())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "Usuario no encontrado"
                        )
                );

        // Validar permisos
        if (!user.getRol().equals("ANALISTA")
                && !user.getRol().equals("EVALUADOR")) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN
            );
        }

        // El evaluador solo puede consultar sus postulaciones asignadas
        if (user.getRol().equals("EVALUADOR")
                && (doc.getApplication() == null
                || !user.getNombre().equalsIgnoreCase(
                        doc.getApplication().getResponsable()
                ))) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Solo el evaluador responsable puede consultar este CV"
            );
        }

        // Descargar archivo desde Supabase Storage
        byte[] bytes = storage.download(doc.getStorageKey());

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment()
                                .filename(doc.getOriginalName())
                                .build()
                                .toString()
                )
                .body(bytes);
    }

    // Verificar formato PDF
    private boolean esPdf(byte[] content) {
        return content != null
                && content.length >= 5
                && content[0] == '%'
                && content[1] == 'P'
                && content[2] == 'D'
                && content[3] == 'F'
                && content[4] == '-';
    }
}
