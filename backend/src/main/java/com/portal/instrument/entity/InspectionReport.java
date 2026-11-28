package com.portal.instrument.entity;

import com.portal.instrument.enums.InspectionResult;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "inspection_reports")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InspectionReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "request_id", nullable = false, unique = true)
    private VerificationRequest request;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "inspector_id", nullable = false)
    private Inspector inspector;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "logged_by_admin_id", nullable = false)
    private User loggedByAdmin;

    private String standardValue;

    private String measuredValue;

    private String toleranceLimit;

    private String deviation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InspectionResult result;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    private LocalDate inspectedDate;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
