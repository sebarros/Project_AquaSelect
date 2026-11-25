package cl.aquachile.aquaselect.repository;
import cl.aquachile.aquaselect.domain.AppUser; import org.springframework.data.jpa.repository.JpaRepository; import java.util.Optional;
public interface UserRepository extends JpaRepository<AppUser,Long>{Optional<AppUser> findByCorreoIgnoreCase(String correo);}
