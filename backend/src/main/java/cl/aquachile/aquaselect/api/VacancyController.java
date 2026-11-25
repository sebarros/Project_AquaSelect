package cl.aquachile.aquaselect.api;

import cl.aquachile.aquaselect.domain.Vacancy;
import cl.aquachile.aquaselect.repository.VacancyRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.*;

import java.util.*;

@RestController
@RequestMapping("/api/vacancies")
public class VacancyController {

    private final VacancyRepository repo;

    public VacancyController(VacancyRepository r) {
        repo = r;
    }

    private Map<String, Object> map(Vacancy v) {
        Map<String, Object> m = new LinkedHashMap<>();

        m.put("id", v.getId());
        m.put("titulo", Objects.toString(v.getTitulo(), ""));
        m.put("area", Objects.toString(v.getArea(), ""));
        m.put("ubicacion", Objects.toString(v.getUbicacion(), ""));
        m.put("modalidad", Objects.toString(v.getModalidad(), ""));
        m.put("jornada", Objects.toString(v.getJornada(), ""));
        m.put("tipoContrato", Objects.toString(v.getTipoContrato(), ""));
        m.put("salario", Objects.toString(v.getSalario(), ""));
        m.put("descripcion", Objects.toString(v.getDescripcion(), ""));
        m.put("responsabilidades", v.getResponsabilidades());
        m.put("requisitos", v.getRequisitos());
        m.put("beneficios", v.getBeneficios());
        m.put("estado", Objects.toString(v.getEstado(), "Borrador"));
        m.put("fechaPublicacion", v.getFechaPublicacion().toString());
        m.put("postulaciones", v.getPostulaciones());

        return m;
    }

    @GetMapping("/public")
    public List<Map<String, Object>> pub() {
        return repo.findAll().stream()
                .filter(v -> "Publicada".equalsIgnoreCase(v.getEstado()))
                .map(this::map)
                .toList();
    }

    @GetMapping
    @PreAuthorize("hasRole('ANALISTA')")
    public List<Map<String, Object>> all() {
        return repo.findAll().stream()
                .map(this::map)
                .toList();
    }

    @PostMapping
    @PreAuthorize("hasRole('ANALISTA')")
    public Map<String, Object> create(@RequestBody Map<String, Object> d) {
        return map(repo.save(from(d, new Vacancy())));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ANALISTA')")
    public Map<String, Object> update(
            @PathVariable Long id,
            @RequestBody Map<String, Object> d
    ) {
        return map(repo.save(from(
                d,
                repo.findById(id).orElseThrow()
        )));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ANALISTA')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private Vacancy from(Map<String, Object> d, Vacancy v) {
        v.setTitulo(s(d, "titulo"));
        v.setArea(s(d, "area"));
        v.setUbicacion(s(d, "ubicacion"));
        v.setModalidad(s(d, "modalidad"));
        v.setJornada(s(d, "jornada"));
        v.setTipoContrato(s(d, "tipoContrato"));
        v.setSalario(s(d, "salario"));
        v.setDescripcion(s(d, "descripcion"));
        v.setEstado(s(d, "estado"));
        v.setResponsabilidades(list(d, "responsabilidades"));
        v.setRequisitos(list(d, "requisitos"));
        v.setBeneficios(list(d, "beneficios"));

        return v;
    }

    private String s(Map<String, Object> d, String k) {
        return Objects.toString(d.get(k), "");
    }

    private List<String> list(Map<String, Object> d, String k) {
        Object o = d.get(k);

        if (o instanceof List<?> l) {
            return l.stream()
                    .map(Object::toString)
                    .toList();
        }

        return List.of();
    }
}