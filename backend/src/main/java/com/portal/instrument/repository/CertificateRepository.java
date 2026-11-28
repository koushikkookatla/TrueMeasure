package com.portal.instrument.repository;

import com.portal.instrument.entity.Certificate;
import com.portal.instrument.enums.CertificateStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface CertificateRepository extends JpaRepository<Certificate, Long> {
    Optional<Certificate> findByCertificateNumber(String certificateNumber);
    Optional<Certificate> findByRequestId(Long requestId);
    List<Certificate> findByInstrumentId(Long instrumentId);
    List<Certificate> findByStatus(CertificateStatus status);
    long countByStatus(CertificateStatus status);

    @Query("SELECT COUNT(c) FROM Certificate c WHERE c.status = 'ACTIVE' AND c.expiryDate <= :date")
    long countExpiringBefore(@Param("date") LocalDate date);

    @Query("SELECT c FROM Certificate c WHERE " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:search IS NULL OR c.certificateNumber LIKE %:search% OR c.instrument.serialNumber LIKE %:search%)")
    List<Certificate> searchCertificates(@Param("status") CertificateStatus status,
                                          @Param("search") String search);

    @Query("SELECT c FROM Certificate c WHERE c.instrument.applicant.id = :applicantId ORDER BY c.createdAt DESC")
    List<Certificate> findByApplicantId(@Param("applicantId") Long applicantId);

    Optional<Certificate> findTopByInstrumentSerialNumberOrderByCreatedAtDesc(String serialNumber);

    Optional<Certificate> findByCertificateNumberIgnoreCase(String certificateNumber);

    boolean existsByInstrumentIdAndStatus(Long instrumentId, CertificateStatus status);

    Optional<Certificate> findTopByInstrumentIdAndStatusOrderByIdDesc(Long instrumentId, CertificateStatus status);

    Optional<Certificate> findTopByInstrumentSerialNumberIgnoreCaseOrderByIdDesc(String serialNumber);

    List<Certificate> findByStatusAndExpiryDateBefore(CertificateStatus status, LocalDate date);
}
