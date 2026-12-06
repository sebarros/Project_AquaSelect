package cl.aquachile.aquaselect.api;
import cl.aquachile.aquaselect.domain.Candidate;
import cl.aquachile.aquaselect.repository.CandidateRepository;
import cl.aquachile.aquaselect.repository.ApplicationRepository;
import cl.aquachile.aquaselect.repository.UserRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.*;
import cl.aquachile.aquaselect.repository.CvRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/candidates")
public class CandidateController {

    private final CandidateRepository repo;
    private final ApplicationRepository apps;
    private final UserRepository users;
    private final CvRepository cvs;
    private final CvController cvController;

    public CandidateController(
            CandidateRepository r,
            ApplicationRepository a,
            UserRepository u, CvRepository cvs, CvController cvController
    ) {
        repo = r;
        apps = a;
        users = u;
        this.cvs = cvs;
        this.cvController = cvController;
    }

    private Map<String, Object> map(Candidate c) {
        var result = baseMap(c);
        cvs.findFirstByCandidateIdOrderByUploadedAtDescIdDesc(c.getId()).ifPresent(cv -> {
            result.put("cvId", cv.getId());
            result.put("cvNombre", cv.getOriginalName());
        });
        return result;
    }

    private Map<String, Object> baseMap(Candidate c) {
        return new HashMap<>(Map.of(
                "id", c.getId(),
                "nombre", c.getNombre(),
                "correo", c.getCorreo(),
                "telefono", Objects.toString(c.getTelefono(), ""),
                "rut", Objects.toString(c.getRut(), ""),
                "cargo", Objects.toString(c.getCargo(), ""),
                "familia", Objects.toString(c.getFamilia(), ""),
                "fechaPostulacion", Objects.toString(c.getFechaPostulacion(), "")
        ));
    }

    private List<Map<String, Object>> mapList(List<Candidate> candidates) {
        var ids = candidates.stream().map(Candidate::getId).filter(Objects::nonNull).toList();
        Map<Long, Object[]> latest = new HashMap<>();
        if (!ids.isEmpty()) {
            for (Object[] row : cvs.candidateCvRows(ids)) latest.putIfAbsent((Long) row[0], row);
        }
        return candidates.stream().map(c -> {
            var result = baseMap(c);
            var cv = latest.get(c.getId());
            if (cv != null) {
                result.put("cvId", cv[1]);
                result.put("cvNombre", cv[2]);
            }
            return result;
        }).toList();
    }

    @GetMapping
    public List<Map<String, Object>> all(
            org.springframework.security.core.Authentication auth
    ) {
        var u = users.findByCorreoIgnoreCase(auth.getName()).orElseThrow();

        if ((u.getRol().equals("ANALISTA") || u.getRol().equals("JEFATURA"))) {
            return mapList(repo.findAll());
        }

        var ids = apps.findAll().stream()
                .filter(a -> u.getNombre().equalsIgnoreCase(a.getResponsable()))
                .map(a -> a.getCandidate().getId())
                .collect(java.util.stream.Collectors.toSet());

        return mapList(repo.findAllById(ids));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('ANALISTA')")
    public Map<String, Object> create(@RequestBody Map<String, Object> d) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debes adjuntar un CV en PDF.");
    }

    private Map<String, Object> saveCandidate(Map<String, Object> d) {
        Candidate c = new Candidate(
                req(d, "nombre"),
                req(d, "correo"),
                str(d, "telefono"),
                str(d, "rut"),
                str(d, "cargo"),
                str(d, "familia")
        );

        return map(repo.save(c));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ANALISTA')")
    @Transactional(rollbackFor = Exception.class)
    public Map<String, Object> createWithCv(@RequestPart("candidate") Map<String, Object> data,
                                            @RequestPart("file") MultipartFile file) throws Exception {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Debes adjuntar un CV en PDF.");
        }
        Map<String, Object> result = saveCandidate(data);
        Map<String, Object> cv = cvController.upload(((Number) result.get("id")).longValue(), null, file);
        result.put("cvId", cv.get("id"));
        result.put("cvNombre", cv.get("name"));
        return result;
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ANALISTA')")
    public Map<String, Object> update(
            @PathVariable Long id,
            @RequestBody Map<String, Object> d
    ) {
        Candidate c = repo.findById(id).orElseThrow();

        c.setNombre(req(d, "nombre"));
        c.setCorreo(req(d, "correo"));
        c.setTelefono(str(d, "telefono"));
        c.setRut(str(d, "rut"));
        c.setCargo(str(d, "cargo"));
        c.setFamilia(str(d, "familia"));

        return map(repo.save(c));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ANALISTA')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    static String str(Map<String, Object> d, String k) {
        return Objects.toString(d.get(k), "");
    }

    static String req(Map<String, Object> d, String k) {
        String v = str(d, k).trim();

        if (v.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Campo requerido: " + k
            );
        }

        return v;
    }
}