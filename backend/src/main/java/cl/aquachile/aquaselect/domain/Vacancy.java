package cl.aquachile.aquaselect.domain;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "vacancies")
public class Vacancy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String titulo;
    private String area;
    private String ubicacion;
    private String modalidad;
    private String jornada;
    private String tipoContrato;
    private String salario;
    private String descripcion;
    private String estado;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
            name = "vacancy_responsibilities",
            joinColumns = @JoinColumn(name = "vacancy_id")
    )
    @Column(name = "item")
    private List<String> responsabilidades = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
            name = "vacancy_requirements",
            joinColumns = @JoinColumn(name = "vacancy_id")
    )
    @Column(name = "item")
    private List<String> requisitos = new ArrayList<>();

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
            name = "vacancy_benefits",
            joinColumns = @JoinColumn(name = "vacancy_id")
    )
    @Column(name = "item")
    private List<String> beneficios = new ArrayList<>();

    private LocalDate fechaPublicacion = LocalDate.now();
    private Integer postulaciones = 0;
    @Column(nullable = false)
    private Integer cupos = 1;

    // Constructor público para creación desde controladores y uso por JPA.
    public Vacancy() {
    }

    public Long getId() { return id; }
    public String getTitulo() { return titulo; }
    public String getArea() { return area; }
    public String getUbicacion() { return ubicacion; }
    public String getModalidad() { return modalidad; }
    public String getJornada() { return jornada; }
    public String getTipoContrato() { return tipoContrato; }
    public String getSalario() { return salario; }
    public String getDescripcion() { return descripcion; }
    public String getEstado() { return estado; }
    public List<String> getResponsabilidades() { return responsabilidades; }
    public List<String> getRequisitos() { return requisitos; }
    public List<String> getBeneficios() { return beneficios; }
    public LocalDate getFechaPublicacion() { return fechaPublicacion; }
    public Integer getPostulaciones() { return postulaciones; }
    public Integer getCupos() { return cupos == null ? 1 : cupos; }

    public void setTitulo(String v) { titulo = v; }
    public void setArea(String v) { area = v; }
    public void setUbicacion(String v) { ubicacion = v; }
    public void setModalidad(String v) { modalidad = v; }
    public void setJornada(String v) { jornada = v; }
    public void setTipoContrato(String v) { tipoContrato = v; }
    public void setSalario(String v) { salario = v; }
    public void setDescripcion(String v) { descripcion = v; }
    public void setEstado(String v) { estado = v; }

    public void setResponsabilidades(List<String> v) {
        responsabilidades = v == null ? new ArrayList<>() : v;
    }

    public void setRequisitos(List<String> v) {
        requisitos = v == null ? new ArrayList<>() : v;
    }

    public void setBeneficios(List<String> v) {
        beneficios = v == null ? new ArrayList<>() : v;
    }

    public void setPostulaciones(Integer v) { postulaciones = v; }
    public void setCupos(Integer v) { cupos = v; }
    public void setFechaPublicacion(LocalDate v) { fechaPublicacion = v; }
}
