package com.portal.instrument.repository;

import com.portal.instrument.entity.VerificationRequest;
import com.portal.instrument.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VerificationRequestRepository extends JpaRepository<VerificationRequest, Long> {
    List<VerificationRequest> findByApplicantId(Long applicantId);
    List<VerificationRequest> findByStatus(RequestStatus status);
    List<VerificationRequest> findAllByOrderBySubmittedAtDesc();

    @Query("SELECT vr FROM VerificationRequest vr WHERE vr.status = :status ORDER BY vr.submittedAt DESC")
    List<VerificationRequest> findByStatusOrderBySubmittedAtDesc(@Param("status") RequestStatus status);

    @Query("SELECT COUNT(vr) > 0 FROM VerificationRequest vr WHERE vr.instrument.id = :instrumentId AND vr.status IN (:statuses)")
    boolean existsByInstrumentIdAndStatusIn(@Param("instrumentId") Long instrumentId,
                                             @Param("statuses") List<RequestStatus> statuses);

    List<VerificationRequest> findByApplicantIdOrderBySubmittedAtDesc(Long applicantId);
}
