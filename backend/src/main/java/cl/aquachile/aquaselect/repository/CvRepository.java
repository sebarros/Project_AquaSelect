package cl.aquachile.aquaselect.repository;
import cl.aquachile.aquaselect.domain.CvDocument; import org.springframework.data.jpa.repository.JpaRepository;
public interface CvRepository extends JpaRepository<CvDocument,Long>{}
