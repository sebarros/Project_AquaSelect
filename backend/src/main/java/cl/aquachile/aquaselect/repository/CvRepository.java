package cl.aquachile.aquaselect.repository;
import cl.aquachile.aquaselect.domain.CvDocument; import org.springframework.data.jpa.repository.JpaRepository;
public interface CvRepository extends JpaRepository<CvDocument,Long>{
 @org.springframework.data.jpa.repository.Query("select cv.application.id, cv.id from CvDocument cv where cv.application.id in :ids")
 java.util.List<Object[]> applicationCvIds(@org.springframework.data.repository.query.Param("ids") java.util.Collection<Long> ids);
 @org.springframework.data.jpa.repository.Query("select cv.candidate.id, cv.id, cv.originalName from CvDocument cv where cv.candidate.id in :ids order by cv.uploadedAt desc nulls first, cv.id desc")
 java.util.List<Object[]> candidateCvRows(@org.springframework.data.repository.query.Param("ids") java.util.Collection<Long> ids);
 java.util.Optional<CvDocument> findFirstByApplicationId(Long applicationId);
 java.util.Optional<CvDocument> findFirstByCandidateIdOrderByUploadedAtDescIdDesc(Long candidateId);
}
