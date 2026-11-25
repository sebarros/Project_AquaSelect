package cl.aquachile.aquaselect.repository;
import cl.aquachile.aquaselect.domain.ApplicationRecord; import org.springframework.data.jpa.repository.JpaRepository;
public interface ApplicationRepository extends JpaRepository<ApplicationRecord,Long>{}
