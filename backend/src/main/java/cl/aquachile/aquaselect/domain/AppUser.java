package cl.aquachile.aquaselect.domain;
import jakarta.persistence.*;
@Entity @Table(name="app_users")
public class AppUser {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @Column(nullable=false) private String nombre;
 @Column(nullable=false,unique=true) private String correo;
 @Column(nullable=false) private String passwordHash;
 @Column(nullable=false) private String rol;
 private boolean activo=true;
 protected AppUser(){}
 public AppUser(String n,String c,String p,String r){nombre=n;correo=c.toLowerCase();passwordHash=p;rol=r;}
 public Long getId(){return id;} public String getNombre(){return nombre;} public String getCorreo(){return correo;}
 public String getPasswordHash(){return passwordHash;} public String getRol(){return rol;} public boolean isActivo(){return activo;}
 public void setNombre(String v){nombre=v;} public void setCorreo(String v){correo=v.toLowerCase();} public void setPasswordHash(String v){passwordHash=v;}
 public void setRol(String v){rol=v;} public void setActivo(boolean v){activo=v;}
}