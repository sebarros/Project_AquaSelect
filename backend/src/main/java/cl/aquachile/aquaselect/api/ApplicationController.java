package cl.aquachile.aquaselect.api;

import cl.aquachile.aquaselect.domain.*;
import cl.aquachile.aquaselect.repository.*;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.http.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.time.*;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationRepository apps;
    private final CandidateRepository candidates;
    private final VacancyRepository vacancies;
    private final UserRepository users;
    private final CvRepository cvs;

    public ApplicationController(
            ApplicationRepository a,
            CandidateRepository c,
            VacancyRepository v,
            UserRepository u,
            CvRepository cv
    ) {
        apps = a;
        candidates = c;
        vacancies = v;
        users = u;
        cvs = cv;
    }

    private Map<String, Object> map(ApplicationRecord a) {
        Map<String, Object> m = new LinkedHashMap<>();

        m.put("id", a.getId());
        m.put("candidatoId", a.getCandidate().getId());
        m.put("candidato", a.getCandidate().getNombre());
        m.put("cargo", a.getCargo());
        m.put("familia", a.getFamilia());
        m.put("fecha", a.getFecha().toString());
        m.put("estado", a.getEstado());
        m.put("responsable", a.getResponsable());
        m.put("observaciones", a.getObservaciones());
        m.put("vacanteId", a.getVacancy() == null ? null : a.getVacancy().getId());
        m.put("fechaEvaluacion", a.getFechaEvaluacion());
        m.put("resultado", a.getResultado());
        m.put("evaluacion", a.getEvaluacion());
        m.put("entrevistaFecha", a.getEntrevistaFecha());
        m.put("entrevista", a.getEntrevista());

        m.put("cvId", cvs.findAll().stream()
                .filter(cv -> cv.getApplication() != null
                        && cv.getApplication().getId().equals(a.getId()))
                .map(CvDocument::getId)
                .findFirst()
                .orElse(null));

        return m;
    }

    @GetMapping
    public List<Map<String, Object>> all(Authentication auth) {
        var u = users.findByCorreoIgnoreCase(auth.getName()).orElseThrow();

        return apps.findAll().stream()
                .filter(a -> u.getRol().equals("ANALISTA")
                        || u.getNombre().equalsIgnoreCase(a.getResponsable()))
                .map(this::map)
                .toList();
    }

    @PostMapping
    @PreAuthorize("hasRole('ANALISTA')")
    public Map<String, Object> create(@RequestBody Map<String, Object> d) {
        ApplicationRecord a = new ApplicationRecord();

        a.setCandidate(
                candidates.findById(Long.valueOf(d.get("candidatoId").toString()))
                        .orElseThrow()
        );

        a.setCargo(s(d, "cargo"));
        a.setFamilia(s(d, "familia"));
        a.setResponsable(s(d, "responsable"));
        a.setObservaciones(s(d, "observaciones"));
        a.setFecha(date(d.get("fecha")));
        a.setEstado("Pendiente");

        if (d.get("vacanteId") != null) {
            a.setVacancy(
                    vacancies.findById(Long.valueOf(d.get("vacanteId").toString()))
                            .orElse(null)
            );
        }

        return map(apps.save(a));
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(
            @PathVariable Long id,
            @RequestBody Map<String, Object> d,
            Authentication auth
    ) {
        ApplicationRecord a = apps.findById(id).orElseThrow();

        var currentUser = users.findByCorreoIgnoreCase(auth.getName()).orElseThrow();

        boolean analyst = currentUser.getRol().equals("ANALISTA");

        if (!analyst
                && !currentUser.getNombre().equalsIgnoreCase(a.getResponsable())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }

        if (analyst) {
            a.setCargo(s(d, "cargo"));
            a.setFamilia(s(d, "familia"));
            a.setResponsable(s(d, "responsable"));
            a.setObservaciones(s(d, "observaciones"));

            if (d.get("fecha") != null) {
                a.setFecha(date(d.get("fecha")));
            }
        }

        if (d.get("estado") != null) {
            String estado = s(d, "estado").trim();
            if (!List.of("Pendiente", "En proceso", "Finalizada").contains(estado)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Estado no válido. Usa Pendiente, En proceso o Finalizada"
                );
            }
            a.setEstado(estado);
        }

        if (d.get("resultado") != null) {
            a.setResultado(s(d, "resultado"));
        }

        if (d.get("evaluacion") != null) {
            a.setEvaluacion(s(d, "evaluacion"));
        }

        if (d.get("fechaEvaluacion") != null) {
            a.setFechaEvaluacion(date(d.get("fechaEvaluacion")));
        }

        if (d.get("entrevistaFecha") != null) {
            a.setEntrevistaFecha(s(d, "entrevistaFecha"));
        }

        if (d.get("entrevista") != null) {
            a.setEntrevista(s(d, "entrevista"));
        }

        return map(apps.save(a));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ANALISTA')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        apps.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private String s(Map<String, Object> d, String k) {
        return Objects.toString(d.get(k), "");
    }

    private LocalDate date(Object d) {
        return d == null ? LocalDate.now() : LocalDate.parse(d.toString());
    }
}