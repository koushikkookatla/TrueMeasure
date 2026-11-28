package com.portal.instrument.repository;

import com.portal.instrument.entity.InspectionReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface InspectionReportRepository extends JpaRepository<InspectionReport, Long> {
    Optional<InspectionReport> findByRequestId(Long requestId);

    @Query("SELECT COUNT(r) FROM InspectionReport r WHERE r.result = 'PASS'")
    long countPassed();

    @Query("SELECT COUNT(r) FROM InspectionReport r")
    long countAll();
}
