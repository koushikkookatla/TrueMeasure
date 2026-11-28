package com.portal.instrument.repository;

import com.portal.instrument.entity.Instrument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface InstrumentRepository extends JpaRepository<Instrument, Long> {
    Optional<Instrument> findBySerialNumber(String serialNumber);
    List<Instrument> findByApplicantId(Long applicantId);
}
