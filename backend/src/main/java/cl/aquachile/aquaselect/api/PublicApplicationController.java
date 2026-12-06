package cl.aquachile.aquaselect.api;
import cl.aquachile.aquaselect.domain.*;
import cl.aquachile.aquaselect.repository.*;
import cl.aquachile.aquaselect.service.EmailNotificationService;
import cl.aquachile.aquaselect.service.SupabaseStorageService;
import org.springframework.http.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;

@RestController
@RequestMapping("/api/public")
public class PublicApplicationController {
    private final CandidateRepository candidates;
    private final VacancyRepository vacancies;
    private final ApplicationRepository apps;
    private final CvRepository cvs;
    private final UserRepository users;
    private final EmailNotificationService email;
    private final SupabaseStorageService storage;

    public PublicApplicationController(CandidateRepository candidates, VacancyRepository vacancies,
                                       ApplicationRepository apps, CvRepository cvs, UserRepository users,
                                       EmailNotificationService email, SupabaseStorageService storage) {
        this.candidates = candidates;
        this.vacancies = vacancies;
        this.apps = apps;
        this.cvs = cvs;
        this.users = users;
        this.email = email;
        this.storage = storage;
    }

    @io.swagger.v3.oas.annotations.security.SecurityRequirements
    @PostMapping("/applications")
    @Transactional
    public Map<String, Object> apply(@RequestBody Map<String, Object> data) {
        for (String key : List.of("nombre", "correo", "telefono", "rut", "cv", "vacanteId")) {
            if (data.get(key) == null || data.get(key).toString().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Falta el campo " + key);
            }
        }

        String correo = data.get("correo").toString().trim();
        if (!correo.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Correo electrónico no válido");
        }

        Vacancy vacancy = vacancies.findById(Long.valueOf(data.get("vacanteId").toString()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Vacante no encontrada"));
        if (!"Publicada".equalsIgnoreCase(vacancy.getEstado())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vacante no disponible");
        }

        Candidate candidate = candidates.findAll().stream()
                .filter(item -> item.getCorreo().equalsIgnoreCase(data.get("correo").toString()))
                .findFirst().orElse(null);
        if (candidate == null) {
            candidate = candidates.save(new Candidate(data.get("nombre").toString(),
                    data.get("correo").toString(), data.get("telefono").toString(),
                    data.get("rut").toString(), vacancy.getTitulo(), vacancy.getArea()));
        } else {
            candidate.setRut(data.get("rut").toString());
            candidate.setTelefono(data.get("telefono").toString());
            candidates.save(candidate);
        }

        Long candidateId = candidate.getId();
        List<ApplicationRecord> existingApplications = apps.findAll();
        if (existingApplications.stream().anyMatch(item ->
                item.getCandidate() != null &&
                item.getCandidate().getId() != null &&
                item.getCandidate().getId().equals(candidateId) &&
                item.getVacancy() != null &&
                item.getVacancy().getId() != null &&
                item.getVacancy().getId().equals(vacancy.getId()))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Ya existe una postulación para esta vacante");
        }

        ApplicationRecord application = new ApplicationRecord();
        application.setCandidate(candidate);
        application.setVacancy(vacancy);
        application.setCargo(vacancy.getTitulo());
        application.setFamilia(vacancy.getArea());
        application.setResponsable(selectEvaluator(users.findAll(), existingApplications));
        application.setObservaciones("Postulación desde el portal público. " +
                Objects.toString(data.get("motivacion"), ""));
        application = apps.save(application);

        byte[] bytes;
        try {
            bytes = Base64.getDecoder().decode(data.get("cv").toString());
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El archivo CV no tiene un formato válido");
        }
        if (bytes.length < 5 || bytes[0] != '%' || bytes[1] != 'P' ||
                bytes[2] != 'D' || bytes[3] != 'F') {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El archivo adjunto debe ser un PDF válido");
        }
        if (bytes.length > 5 * 1024 * 1024) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "CV máximo 5 MB");
        }

        String objectPath = storage.upload(candidateId, candidate.getNombre(), application.getId(), bytes);
        cvs.save(new CvDocument(application, candidate,
                Objects.toString(data.get("nombreArchivo"), "curriculum.pdf"),
                objectPath, MediaType.APPLICATION_PDF_VALUE, bytes.length));

        int postulacionesActuales = vacancy.getPostulaciones() == null ? 0 : vacancy.getPostulaciones();
        vacancy.setPostulaciones(postulacionesActuales + 1);
        vacancies.save(vacancy);

        try {
            email.notifyApplication(candidate.getNombre(), candidate.getCorreo(), vacancy.getTitulo(),
                    Objects.toString(data.get("nombreArchivo"), "curriculum.pdf"));
        } catch (Exception ex) {
            System.err.println("No se pudo enviar notificación de postulación: " + ex.getMessage());
        }

        return Map.of("ok", true, "applicationId", application.getId());
    }
    static String selectEvaluator(List<AppUser> users, List<ApplicationRecord> applications) {
        Map<String, Long> counts = new HashMap<>();
        Map<String, Long> latest = new HashMap<>();
        for (ApplicationRecord application : applications) {
            if (application.getResponsable() == null) continue;
            String name = application.getResponsable().trim().toLowerCase(Locale.ROOT);
            counts.merge(name, 1L, Long::sum);
            if (application.getId() != null) latest.merge(name, application.getId(), Math::max);
        }
        return users.stream()
                .filter(user -> "EVALUADOR".equals(user.getRol()) && user.isActivo())
                .min(Comparator.comparingLong((AppUser user) -> counts.getOrDefault(user.getNombre().trim().toLowerCase(Locale.ROOT), 0L))
                        .thenComparingLong(user -> latest.getOrDefault(user.getNombre().trim().toLowerCase(Locale.ROOT), 0L))
                        .thenComparing(AppUser::getCorreo))
                .map(AppUser::getNombre).orElse("Pendiente de asignación");
    }
}
