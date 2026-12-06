package cl.aquachile.aquaselect.api;
import cl.aquachile.aquaselect.domain.Vacancy;
import cl.aquachile.aquaselect.repository.VacancyRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.http.*;
import java.util.*;
import org.springframework.web.server.ResponseStatusException;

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
        m.put("cupos", v.getCupos());

        return m;
    }

    @io.swagger.v3.oas.annotations.security.SecurityRequirements
    @GetMapping("/public")
    public List<Map<String, Object>> pub() {
        return repo.findAll().stream()
                .filter(v -> "Publicada".equalsIgnoreCase(v.getEstado()))
                .map(this::map)
                .toList();
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ANALISTA','JEFATURA')")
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
        Vacancy existente = repo.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Vacante no encontrada"));
        return map(repo.save(from(d, existente)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ANALISTA')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Vacante no encontrada");
        }
        repo.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private Vacancy from(Map<String, Object> d, Vacancy v) {
        String titulo = s(d, "titulo").trim();
        String area = s(d, "area").trim();
        String ubicacion = s(d, "ubicacion").trim();
        String modalidad = s(d, "modalidad").trim();
        String descripcion = s(d, "descripcion").trim();
        String estado = s(d, "estado").trim();

        if (titulo.isEmpty() || area.isEmpty() || ubicacion.isEmpty() || descripcion.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cargo, área, ubicación y descripción son obligatorios"
            );
        }
        if (!List.of("Presencial", "Híbrida", "Remota").contains(modalidad)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Modalidad no válida"
            );
        }
        if (!List.of("Borrador", "Publicada", "Cerrada").contains(estado)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Estado de vacante no válido"
            );
        }

        Integer cupos;
        try {
            cupos = Integer.valueOf(Objects.toString(d.getOrDefault("cupos", 1)).trim());
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Los cupos deben ser un número entero"
            );
        }
        if (cupos < 1 || cupos > 10000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Los cupos deben estar entre 1 y 10000"
            );
        }

        boolean comienzaPublicacion = "Publicada".equals(estado)
                && !"Publicada".equalsIgnoreCase(Objects.toString(v.getEstado(), ""));
        v.setTitulo(titulo);
        v.setArea(area);
        v.setUbicacion(ubicacion);
        v.setModalidad(modalidad);
        v.setJornada(s(d, "jornada"));
        v.setTipoContrato(s(d, "tipoContrato"));
        v.setSalario(s(d, "salario"));
        v.setDescripcion(descripcion);
        v.setEstado(estado);
        v.setCupos(cupos);
        if (comienzaPublicacion) v.setFechaPublicacion(java.time.LocalDate.now());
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