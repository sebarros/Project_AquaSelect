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

@RestController
@RequestMapping("/api/candidates")
public class CandidateController {

    private final CandidateRepository repo;
    private final ApplicationRepository apps;
    private final UserRepository users;

    public CandidateController(
            CandidateRepository r,
            ApplicationRepository a,
            UserRepository u
    ) {
        repo = r;
        apps = a;
        users = u;
    }

    private Map<String, Object> map(Candidate c) {
        return Map.of(
                "id", c.getId(),
                "nombre", c.getNombre(),
                "correo", c.getCorreo(),
                "telefono", Objects.toString(c.getTelefono(), ""),
                "rut", Objects.toString(c.getRut(), ""),
                "cargo", Objects.toString(c.getCargo(), ""),
                "familia", Objects.toString(c.getFamilia(), "")
        );
    }

    @GetMapping
    public List<Map<String, Object>> all(
            org.springframework.security.core.Authentication auth
    ) {
        var u = users.findByCorreoIgnoreCase(auth.getName()).orElseThrow();

        if (u.getRol().equals("ANALISTA")) {
            return repo.findAll().stream()
                    .map(this::map)
                    .toList();
        }

        var ids = apps.findAll().stream()
                .filter(a -> u.getNombre().equalsIgnoreCase(a.getResponsable()))
                .map(a -> a.getCandidate().getId())
                .collect(java.util.stream.Collectors.toSet());

        return repo.findAllById(ids).stream()
                .map(this::map)
                .toList();
    }

    @PostMapping
    @PreAuthorize("hasRole('ANALISTA')")
    public Map<String, Object> create(@RequestBody Map<String, Object> d) {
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