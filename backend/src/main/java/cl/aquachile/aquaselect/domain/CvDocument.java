package cl.aquachile.aquaselect.domain;
import jakarta.persistence.*; import java.time.Instant;
@Entity @Table(name="cv_documents")
public class CvDocument {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @OneToOne @JoinColumn(name="application_id",unique=true) private ApplicationRecord application;
 @ManyToOne(optional=false) @JoinColumn(name="candidate_id") private Candidate candidate;
 @Column(nullable=false) private String originalName; @Column(nullable=false,unique=true) private String storageKey;
 @Column(nullable=false) private String contentType; private long sizeBytes; private Instant uploadedAt=Instant.now();
 protected CvDocument(){}
 public CvDocument(ApplicationRecord a,Candidate c,String n,String k,String t,long s){application=a;candidate=c;originalName=n;storageKey=k;contentType=t;sizeBytes=s;}
 public Long getId(){return id;} public ApplicationRecord getApplication(){return application;} public Candidate getCandidate(){return candidate;} public String getOriginalName(){return originalName;} public String getStorageKey(){return storageKey;} public String getContentType(){return contentType;} public long getSizeBytes(){return sizeBytes;} public Instant getUploadedAt(){return uploadedAt;}
}