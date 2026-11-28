package com.portal.instrument.scheduler;

import com.portal.instrument.entity.Certificate;
import com.portal.instrument.enums.CertificateStatus;
import com.portal.instrument.repository.CertificateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class CertificateExpiryScheduler {

    private final CertificateRepository certificateRepository;

    @Scheduled(cron = "0 5 0 * * ?")
    @Transactional
    public void markExpiredCertificates() {
        List<Certificate> expiredCerts = certificateRepository
                .findByStatusAndExpiryDateBefore(CertificateStatus.ACTIVE, LocalDate.now());

        if (!expiredCerts.isEmpty()) {
            expiredCerts.forEach(c -> c.setStatus(CertificateStatus.EXPIRED));
            certificateRepository.saveAll(expiredCerts);
            log.info("Marked {} certificate(s) as EXPIRED", expiredCerts.size());
        }
    }
}
