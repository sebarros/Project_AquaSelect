package cl.aquachile.aquaselect.repository;
import cl.aquachile.aquaselect.domain.Vacancy; import org.springframework.data.jpa.repository.JpaRepository;
public interface VacancyRepository extends JpaRepository<Vacancy,Long>{}
