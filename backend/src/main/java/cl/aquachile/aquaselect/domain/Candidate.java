package cl.aquachile.aquaselect.domain;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.ZoneId;
@Entity @Table(name="candidates")
public class Candidate {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private String nombre;
 @Column(nullable=false) private String correo;
 private String telefono; private String rut; private String cargo; private String familia;
 @Column(name="fecha_postulacion", updatable=false) private LocalDate fechaPostulacion;
 @PrePersist private void asignarFechaPostulacion(){fechaPostulacion=LocalDate.now(ZoneId.of("America/Santiago"));}
 public LocalDate getFechaPostulacion(){return fechaPostulacion;}
 protected Candidate(){}
 public Candidate(String n,String c,String t,String r,String ca,String f){nombre=n;correo=c;telefono=t;rut=r;cargo=ca;familia=f;}
 public Long getId(){return id;} public String getNombre(){return nombre;} public String getCorreo(){return correo;} public String getTelefono(){return telefono;}
 public String getRut(){return rut;} public String getCargo(){return cargo;} public String getFamilia(){return familia;}
 public void setNombre(String v){nombre=v;} public void setCorreo(String v){correo=v;} public void setTelefono(String v){telefono=v;}
 public void setRut(String v){rut=v;} public void setCargo(String v){cargo=v;} public void setFamilia(String v){familia=v;}
}