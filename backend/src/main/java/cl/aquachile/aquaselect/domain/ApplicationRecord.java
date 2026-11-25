package cl.aquachile.aquaselect.domain;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "applications")
public class ApplicationRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "candidate_id")
    private Candidate candidate;

    @ManyToOne
    @JoinColumn(name = "vacancy_id")
    private Vacancy vacancy;

    @Column(nullable = false)
    private String cargo;

    private String familia;

    private LocalDate fecha = LocalDate.now();

    @Column(nullable = false)
    private String estado = "Pendiente";

    private String responsable;

    @Column(length = 5000)
    private String observaciones;

    private LocalDate fechaEvaluacion;

    @Column(length = 5000)
    private String resultado;

    @Column(length = 10000)
    private String evaluacion;

    private String entrevistaFecha;
    private String entrevista;

    // Constructor público para permitir la creación desde los controladores.
    public ApplicationRecord() {
    }

    public Long getId() { return id; }
    public Candidate getCandidate() { return candidate; }
    public Vacancy getVacancy() { return vacancy; }
    public String getCargo() { return cargo; }
    public String getFamilia() { return familia; }
    public LocalDate getFecha() { return fecha; }
    public String getEstado() { return estado; }
    public String getResponsable() { return responsable; }
    public String getObservaciones() { return observaciones; }
    public LocalDate getFechaEvaluacion() { return fechaEvaluacion; }
    public String getResultado() { return resultado; }
    public String getEvaluacion() { return evaluacion; }
    public String getEntrevistaFecha() { return entrevistaFecha; }
    public String getEntrevista() { return entrevista; }

    public void setCandidate(Candidate v) { candidate = v; }
    public void setVacancy(Vacancy v) { vacancy = v; }
    public void setCargo(String v) { cargo = v; }
    public void setFamilia(String v) { familia = v; }
    public void setFecha(LocalDate v) { fecha = v; }
    public void setEstado(String v) { estado = v; }
    public void setResponsable(String v) { responsable = v; }
    public void setObservaciones(String v) { observaciones = v; }
    public void setFechaEvaluacion(LocalDate v) { fechaEvaluacion = v; }
    public void setResultado(String v) { resultado = v; }
    public void setEvaluacion(String v) { evaluacion = v; }
    public void setEntrevistaFecha(String v) { entrevistaFecha = v; }
    public void setEntrevista(String v) { entrevista = v; }
}