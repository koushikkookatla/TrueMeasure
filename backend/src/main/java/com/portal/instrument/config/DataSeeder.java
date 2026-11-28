package com.portal.instrument.config;

import com.portal.instrument.entity.*;
import com.portal.instrument.enums.*;
import com.portal.instrument.repository.*;
import com.portal.instrument.util.HashUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

        private final UserRepository userRepository;
        private final InspectorRepository inspectorRepository;
        private final InstrumentRepository instrumentRepository;
        private final VerificationRequestRepository requestRepository;
        private final InspectionReportRepository reportRepository;
        private final CertificateRepository certificateRepository;
        private final AuditLogRepository auditLogRepository;
        private final PasswordEncoder passwordEncoder;
        private final HashUtil hashUtil;

        @Override
        @Transactional
        public void run(String... args) {
                if (userRepository.count() > 0) {
                        return;
                }

                log.info("Seeding initial demo data...");

                // 1. Seed Users
                User admin = userRepository.save(User.builder()
                                .fullName("Dr. Aravind Mehta")
                                .email("admin@verifyportal.com")
                                .passwordHash(passwordEncoder.encode("Admin@123"))
                                .role(Role.ADMIN)
                                .organization("TrueMeasure Metrology Authority")
                                .phone("+91-98100-11223")
                                .active(true)
                                .build());

                User applicant = userRepository.save(User.builder()
                                .fullName("Sonia Sharma")
                                .email("applicant@apexlabs.com")
                                .passwordHash(passwordEncoder.encode("Applicant@123"))
                                .role(Role.APPLICANT)
                                .organization("Apex Precision Labs")
                                .phone("+91-98200-44556")
                                .active(true)
                                .build());

                userRepository.save(User.builder()
                                .fullName("Karthik Verma")
                                .email("user@auditcheck.com")
                                .passwordHash(passwordEncoder.encode("User@123"))
                                .role(Role.USER)
                                .organization("Public Auditor")
                                .phone("+91-98300-77889")
                                .active(true)
                                .build());

                // 2. Seed Inspectors
                Inspector insp1 = inspectorRepository.save(Inspector.builder()
                                .fullName("Ramesh Kumar")
                                .badgeNumber("INSP-401")
                                .department("Mass & Force Metrology")
                                .specialization("Analytical Balances & Load Cells")
                                .phone("+91-99100-10101")
                                .active(true)
                                .build());

                Inspector insp2 = inspectorRepository.save(Inspector.builder()
                                .fullName("Priya Nair")
                                .badgeNumber("INSP-402")
                                .department("Fluid & Pressure Calibration")
                                .specialization("Flow Meters & Pressure Gauges")
                                .phone("+91-99100-20202")
                                .active(true)
                                .build());

                inspectorRepository.save(Inspector.builder()
                                .fullName("Vikram Rao")
                                .badgeNumber("INSP-403")
                                .department("Thermal Metrology")
                                .specialization("Infrared Thermometers & RTDs")
                                .phone("+91-99100-30303")
                                .active(true)
                                .build());

                inspectorRepository.save(Inspector.builder()
                                .fullName("Koushik")
                                .badgeNumber("INSP-404")
                                .department("Dimensional Metrology")
                                .specialization("Micrometers & Coordinate Measuring")
                                .phone("+91-99100-40404")
                                .active(true)
                                .build());

                inspectorRepository.save(Inspector.builder()
                                .fullName("Kushwanth")
                                .badgeNumber("INSP-405")
                                .department("Electrical Metrology")
                                .specialization("Digital Multimeters & Oscilloscopes")
                                .phone("+91-99100-50505")
                                .active(true)
                                .build());

                inspectorRepository.save(Inspector.builder()
                                .fullName("Nirmal")
                                .badgeNumber("INSP-406")
                                .department("Acoustic & Vibration")
                                .specialization("Sound Level Meters & Accelerometers")
                                .phone("+91-99100-60606")
                                .active(true)
                                .build());

                // 3. Seed 4 Instruments + Requests + Reports + Certificates
                // Instrument 1: Digital Analytical Balance -> APPROVED + PASS + ACTIVE
                // Certificate (CERT-2026-000001)
                Instrument balance = instrumentRepository.save(Instrument.builder()
                                .applicant(applicant)
                                .serialNumber("SN-BAL-2026-01")
                                .instrumentName("Digital Analytical Balance")
                                .category("Mass / Weighing")
                                .manufacturer("Mettler Toledo")
                                .model("XPR205")
                                .measurementRange("0.01 mg - 220 g")
                                .location("Lab A - Cleanroom 1")
                                .build());

                VerificationRequest req1 = requestRepository.save(VerificationRequest.builder()
                                .instrument(balance)
                                .applicant(applicant)
                                .inspector(insp1)
                                .requestType(RequestType.NEW)
                                .status(RequestStatus.APPROVED)
                                .applicantNotes("Annual ISO-17025 calibration required before Q2 audit.")
                                .build());

                reportRepository.save(InspectionReport.builder()
                                .request(req1)
                                .inspector(insp1)
                                .loggedByAdmin(admin)
                                .standardValue("100.0000")
                                .measuredValue("100.0002")
                                .toleranceLimit("0.0005")
                                .deviation("0.0002")
                                .result(InspectionResult.PASS)
                                .remarks("Repeatability and linearity within Class I limits.")
                                .inspectedDate(LocalDate.now().minusDays(2))
                                .build());

                LocalDate issue1 = LocalDate.now().minusDays(1);
                LocalDate expiry1 = issue1.plusMonths(12);
                String certNo1 = "CERT-2026-000001";
                certificateRepository.save(Certificate.builder()
                                .certificateNumber(certNo1)
                                .request(req1)
                                .instrument(balance)
                                .issuedByAdmin(admin)
                                .issueDate(issue1)
                                .expiryDate(expiry1)
                                .status(CertificateStatus.ACTIVE)
                                .verificationHash(hashUtil.computeCertificateHash(certNo1, balance.getSerialNumber(),
                                                issue1, expiry1))
                                .build());

                // Instrument 2: Industrial Pressure Gauge -> UNDER_INSPECTION assigned to
                // INSP-401
                Instrument pressureGauge = instrumentRepository.save(Instrument.builder()
                                .applicant(applicant)
                                .serialNumber("SN-PRG-2026-02")
                                .instrumentName("Industrial Pressure Gauge")
                                .category("Pressure")
                                .manufacturer("WIKA")
                                .model("232.50")
                                .measurementRange("0 - 400 bar")
                                .location("Boiler Manifold Bay 3")
                                .build());

                requestRepository.save(VerificationRequest.builder()
                                .instrument(pressureGauge)
                                .applicant(applicant)
                                .inspector(insp1)
                                .requestType(RequestType.NEW)
                                .status(RequestStatus.UNDER_INSPECTION)
                                .applicantNotes("High-pressure safety valve manifold gauge.")
                                .build());

                // Instrument 3: Medical Infrared Thermometer -> PENDING (unassigned)
                Instrument thermometer = instrumentRepository.save(Instrument.builder()
                                .applicant(applicant)
                                .serialNumber("SN-THM-2026-03")
                                .instrumentName("Medical Infrared Thermometer")
                                .category("Temperature")
                                .manufacturer("Fluke")
                                .model("568 IR")
                                .measurementRange("-40 °C to 800 °C")
                                .location("Cold Chain Storage Unit")
                                .build());

                requestRepository.save(VerificationRequest.builder()
                                .instrument(thermometer)
                                .applicant(applicant)
                                .requestType(RequestType.NEW)
                                .status(RequestStatus.PENDING)
                                .applicantNotes("Requested verification for vaccine cold-chain monitoring.")
                                .build());

                // Instrument 4: Fuel Dispenser Flow Meter -> APPROVED + PASS + REVOKED
                // Certificate (CERT-2026-000002)
                Instrument flowMeter = instrumentRepository.save(Instrument.builder()
                                .applicant(applicant)
                                .serialNumber("SN-FLW-2026-04")
                                .instrumentName("Fuel Dispenser Flow Meter")
                                .category("Fluid Flow")
                                .manufacturer("Emerson Micro Motion")
                                .model("CMF100M")
                                .measurementRange("0.5 - 120 L/min")
                                .location("Dispensing Bay North")
                                .build());

                VerificationRequest req4 = requestRepository.save(VerificationRequest.builder()
                                .instrument(flowMeter)
                                .applicant(applicant)
                                .inspector(insp2)
                                .requestType(RequestType.RENEWAL)
                                .status(RequestStatus.APPROVED)
                                .applicantNotes("Annual flow custody transfer renewal.")
                                .build());

                reportRepository.save(InspectionReport.builder()
                                .request(req4)
                                .inspector(insp2)
                                .loggedByAdmin(admin)
                                .standardValue("50.00")
                                .measuredValue("50.04")
                                .toleranceLimit("0.15")
                                .deviation("0.04")
                                .result(InspectionResult.PASS)
                                .remarks("Flow curve verified across 3 test points.")
                                .inspectedDate(LocalDate.now().minusDays(20))
                                .build());

                LocalDate issue2 = LocalDate.now().minusDays(19);
                LocalDate expiry2 = issue2.plusMonths(12);
                String certNo2 = "CERT-2026-000002";
                certificateRepository.save(Certificate.builder()
                                .certificateNumber(certNo2)
                                .request(req4)
                                .instrument(flowMeter)
                                .issuedByAdmin(admin)
                                .issueDate(issue2)
                                .expiryDate(expiry2)
                                .status(CertificateStatus.REVOKED)
                                .revocationReason("Calibration seal broken during surprise audit")
                                .verificationHash(hashUtil.computeCertificateHash(certNo2, flowMeter.getSerialNumber(),
                                                issue2, expiry2))
                                .build());

                // Initial Audit Logs
                auditLogRepository.save(AuditLog.builder()
                                .actor(admin)
                                .action("ISSUE_CERTIFICATE")
                                .entityType("Certificate")
                                .entityId(1L)
                                .details("Issued certificate " + certNo1 + " for instrument "
                                                + balance.getSerialNumber())
                                .build());

                auditLogRepository.save(AuditLog.builder()
                                .actor(admin)
                                .action("REVOKE_CERTIFICATE")
                                .entityType("Certificate")
                                .entityId(2L)
                                .details("Revoked certificate " + certNo2
                                                + ". Reason: Calibration seal broken during surprise audit")
                                .build());

                log.info("Demo data seeding complete.");
        }
}
