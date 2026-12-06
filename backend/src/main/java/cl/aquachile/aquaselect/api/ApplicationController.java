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
    @org.springframework.beans.factory.annotation.Autowired
    private cl.aquachile.aquaselect.service.SupabaseStorageService storage;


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
        return map(a, a.getId() == null ? null : cvs.findFirstByApplicationId(a.getId()).map(CvDocument::getId).orElse(null));
    }

    private Map<String, Object> map(ApplicationRecord a, Long cvId) {
        Map<String, Object> m = new LinkedHashMap<>();

        m.put("id", a.getId());
        m.put("candidatoId", a.getCandidate().getId());
        m.put("candidato", a.getCandidate().getNombre());
        m.put("correo", a.getCandidate().getCorreo());
        m.put("rut", a.getCandidate().getRut());
        m.put("telefono", a.getCandidate().getTelefono());
        m.put("cargo", a.getCargo());
        m.put("familia", a.getFamilia());
        m.put("fecha", a.getFecha().toString());
        m.put("estado", a.getEstado());
        m.put("responsable", a.getResponsable());
        m.put("observaciones", a.getObservaciones());
        m.put("vacanteId", a.getVacancy() == null ? null : a.getVacancy().getId());
        m.put("fechaEvaluacion", a.getFechaEvaluacion());
        m.put("resultado", a.getResultado());
        m.put("entrevistaFecha", a.getEntrevistaFecha());

        m.put("pautaAdjunta", a.getPautaPath() != null);
        m.put("informeAdjunto", a.getInformePath() != null);
        m.put("cvId", cvId);

        return m;
    }

    @GetMapping
    public List<Map<String, Object>> all(Authentication auth) {
        var u = users.findByCorreoIgnoreCase(auth.getName()).orElseThrow();

        var visible = apps.findAll().stream()
                .filter(a -> (u.getRol().equals("ANALISTA") || u.getRol().equals("JEFATURA"))
                        || u.getNombre().equalsIgnoreCase(a.getResponsable()))
                .toList();
        var ids = visible.stream().map(ApplicationRecord::getId).filter(Objects::nonNull).toList();
        Map<Long, Long> cvIds = new HashMap<>();
        if (!ids.isEmpty()) {
            for (Object[] row : cvs.applicationCvIds(ids)) cvIds.put((Long) row[0], (Long) row[1]);
        }
        return visible.stream().map(a -> map(a, cvIds.get(a.getId()))).toList();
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
            if (d.get("cargo") != null) a.setCargo(s(d, "cargo"));
            if (d.get("familia") != null) a.setFamilia(s(d, "familia"));
            if (d.get("responsable") != null) a.setResponsable(s(d, "responsable"));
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

        if (d.get("fechaEvaluacion") != null) {
            a.setFechaEvaluacion(date(d.get("fechaEvaluacion")));
        }

        if (d.get("entrevistaFecha") != null) {
            a.setEntrevistaFecha(s(d, "entrevistaFecha"));
        }

        return map(apps.save(a));
    }

    @PutMapping(value="/{id}/interview", consumes=MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('EVALUADOR')")
    public Map<String,Object> saveInterview(@PathVariable Long id, @RequestBody Map<String,Object> d, Authentication auth) {
        var a = apps.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        var u = users.findByCorreoIgnoreCase(auth.getName()).orElseThrow();
        if (!u.getNombre().equalsIgnoreCase(a.getResponsable())) throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Solicitud no asignada al evaluador");
            String entrevistaFecha = s(d,"entrevistaFecha");
            try { java.time.LocalDateTime.parse(entrevistaFecha); }
            catch (java.time.format.DateTimeParseException ex) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Fecha de entrevista no válida"); }
            a.setEntrevistaFecha(entrevistaFecha);
            if (!("Finalizada".equals(a.getEstado()) && a.getPautaPath() != null && a.getInformePath() != null)) a.setEstado("En proceso");
            try { apps.saveAndFlush(a); }
            catch (org.springframework.dao.DataAccessException ex) {
                org.slf4j.LoggerFactory.getLogger(ApplicationController.class).error("Error al persistir entrevista de solicitud {}", id, ex);
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "No se pudo guardar la entrevista en la base de datos. Revisa el registro del backend.");
            }
            return map(a);
    }

    @PutMapping(value="/{id}/evaluation", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('EVALUADOR')")
    public Map<String,Object> saveEvaluation(@PathVariable Long id,
        @RequestPart("evaluation") Map<String,Object> d,
        @RequestPart(value="pauta", required=false) org.springframework.web.multipart.MultipartFile pauta,
        @RequestPart(value="informe", required=false) org.springframework.web.multipart.MultipartFile informe,
        Authentication auth) throws java.io.IOException {
        var a = apps.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        var u = users.findByCorreoIgnoreCase(auth.getName()).orElseThrow();
        if (!u.getNombre().equalsIgnoreCase(a.getResponsable())) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        if (Boolean.TRUE.equals(d.get("avanceEntrevista"))) return saveInterview(id,d,auth);
        String pe = pauta == null ? null : extension(pauta, List.of(".doc", ".docx"));
        String ie = informe == null ? null : extension(informe, List.of(".xls", ".xlsx"));
        String resultado = s(d,"resultado").trim();
        if (!resultado.isEmpty() && resultado.length()<10) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Describe el resultado con al menos 10 caracteres.");
        LocalDate fecha = date(d.get("fechaEvaluacion"));
        String p=null, i=null;
        try {
            if (pauta != null) { p=storage.uploadEvaluation(id,"pauta",pe,pauta.getBytes()); a.setPautaPath(p); }
            if (informe != null) { i=storage.uploadEvaluation(id,"informe",ie,informe.getBytes()); a.setInformePath(i); }
            boolean completa = a.getPautaPath() != null && !a.getPautaPath().isBlank() && a.getInformePath() != null && !a.getInformePath().isBlank();
            if (completa) a.setFechaEvaluacion(fecha);
            a.setResultado(resultado);
            a.setEstado(completa ? "Finalizada" : "En proceso");
            if (!s(d,"entrevistaFecha").isBlank()) a.setEntrevistaFecha(s(d,"entrevistaFecha"));
            apps.saveAndFlush(a);
        } catch (RuntimeException | java.io.IOException ex) {
            for(String path : new String[]{p,i}) if(path!=null) try { storage.deleteEvaluation(path); } catch(RuntimeException ignored) {}
            throw ex;
        }
        return map(a);
    }
    private String extension(org.springframework.web.multipart.MultipartFile file, List<String> allowed) throws java.io.IOException {
        String name=Objects.toString(file.getOriginalFilename(), "").toLowerCase(Locale.ROOT);
        String ext=allowed.stream().filter(name::endsWith).findFirst().orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,"Formato no permitido"));
        if(file.isEmpty() || file.getSize()>5*1024*1024) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Archivo vacío o superior a 5 MB");
        byte[] b=file.getBytes();
        boolean zip=ext.endsWith("x");
        if(b.length<8 || (zip ? !(b[0]==80 && b[1]==75 && b[2]==3 && b[3]==4) : !(b[0]==(byte)0xd0 && b[1]==(byte)0xcf && b[2]==17 && b[3]==(byte)0xe0))) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Contenido de archivo no válido");
        return ext;
    }
    @GetMapping("/{id}/documents/{kind}")
    @PreAuthorize("hasAnyRole('ANALISTA','JEFATURA','EVALUADOR')")
    public ResponseEntity<byte[]> downloadEvaluation(@PathVariable Long id,@PathVariable String kind,Authentication auth) {
        var a=apps.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        var u=users.findByCorreoIgnoreCase(auth.getName()).orElseThrow();
        if(!List.of("ANALISTA","JEFATURA").contains(u.getRol()) && !u.getNombre().equalsIgnoreCase(a.getResponsable())) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        String path=switch(kind){case "pauta" -> a.getPautaPath(); case "informe" -> a.getInformePath(); default -> null;};
        if(path==null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_OCTET_STREAM)
            .header(HttpHeaders.CONTENT_DISPOSITION,"attachment; filename=\""+kind+path.substring(path.lastIndexOf('.'))+"\"")
            .body(storage.download(path));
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