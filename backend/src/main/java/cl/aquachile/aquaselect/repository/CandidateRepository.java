package cl.aquachile.aquaselect.repository;
import cl.aquachile.aquaselect.domain.Candidate; import org.springframework.data.jpa.repository.JpaRepository;
public interface CandidateRepository extends JpaRepository<Candidate,Long>{}
