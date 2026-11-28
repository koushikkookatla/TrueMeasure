package com.portal.instrument.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.*;
import com.portal.instrument.entity.Certificate;
import com.portal.instrument.entity.InspectionReport;
import com.portal.instrument.entity.Instrument;
import com.portal.instrument.entity.User;
import com.portal.instrument.enums.CertificateStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class PdfGeneratorService {

    private final QrCodeService qrCodeService;

    private static final Color CHARCOAL = new Color(35, 38, 46);
    private static final Color GOLD = new Color(184, 157, 90);
    private static final Color SLATE = new Color(92, 96, 106);
    private static final Color LIGHT_BG = new Color(247, 246, 242);
    private static final Color BORDER_COLOR = new Color(213, 212, 206);
    private static final Color GREEN = new Color(21, 115, 71);
    private static final Color RED = new Color(185, 28, 28);
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd MMM yyyy");

    public byte[] generateCertificatePdf(Certificate cert, InspectionReport report) {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4, 36, 36, 36, 36);

        try {
            PdfWriter writer = PdfWriter.getInstance(document, baos);
            document.open();

            // Outer framed border
            PdfContentByte canvas = writer.getDirectContentUnder();
            Rectangle borderRect = new Rectangle(24, 24, PageSize.A4.getWidth() - 24, PageSize.A4.getHeight() - 24);
            borderRect.setBorder(Rectangle.BOX);
            borderRect.setBorderWidth(1.5f);
            borderRect.setBorderColor(BORDER_COLOR);
            canvas.rectangle(borderRect);

            // Header Banner (Authority Charcoal + Gold Accent)
            PdfPTable headerTable = new PdfPTable(1);
            headerTable.setWidthPercentage(100);
            PdfPCell bannerCell = new PdfPCell();
            bannerCell.setBackgroundColor(CHARCOAL);
            bannerCell.setPaddingTop(16);
            bannerCell.setPaddingBottom(16);
            bannerCell.setPaddingLeft(16);
            bannerCell.setPaddingRight(16);
            bannerCell.setBorder(Rectangle.BOTTOM);
            bannerCell.setBorderWidthBottom(2.5f);
            bannerCell.setBorderColorBottom(GOLD);

            Font brandFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18, Color.WHITE);
            Font subtitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, GOLD);
            Paragraph title = new Paragraph("TRUEMEASURE", brandFont);
            title.setAlignment(Element.ALIGN_CENTER);
            Paragraph subtitle = new Paragraph("OFFICIAL CERTIFICATE OF INSTRUMENT VERIFICATION", subtitleFont);
            subtitle.setAlignment(Element.ALIGN_CENTER);
            subtitle.setSpacingBefore(4);

            bannerCell.addElement(title);
            bannerCell.addElement(subtitle);
            headerTable.addCell(bannerCell);
            document.add(headerTable);

            // Certificate Meta Bar (Number + Status)
            PdfPTable metaBar = new PdfPTable(2);
            metaBar.setWidthPercentage(100);
            metaBar.setSpacingBefore(12);
            metaBar.setSpacingAfter(12);

            Font labelBold = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, SLATE);
            Font certNoFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 13, CHARCOAL);
            Color statusColor = cert.getStatus() == CertificateStatus.ACTIVE ? GREEN : RED;
            Font statusFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, statusColor);

            PdfPCell leftMeta = new PdfPCell();
            leftMeta.setBackgroundColor(LIGHT_BG);
            leftMeta.setPadding(10);
            leftMeta.setBorderColor(BORDER_COLOR);
            leftMeta.addElement(new Phrase("Certificate No: ", labelBold));
            leftMeta.addElement(new Phrase(cert.getCertificateNumber(), certNoFont));

            PdfPCell rightMeta = new PdfPCell();
            rightMeta.setBackgroundColor(LIGHT_BG);
            rightMeta.setPadding(10);
            rightMeta.setBorderColor(BORDER_COLOR);
            rightMeta.setHorizontalAlignment(Element.ALIGN_RIGHT);
            Paragraph statusP = new Paragraph();
            statusP.setAlignment(Element.ALIGN_RIGHT);
            statusP.add(new Phrase("Status: ", labelBold));
            statusP.add(new Phrase(cert.getStatus().name(), statusFont));
            rightMeta.addElement(statusP);

            metaBar.addCell(leftMeta);
            metaBar.addCell(rightMeta);
            document.add(metaBar);

            Instrument inst = cert.getInstrument();
            User owner = inst.getApplicant();

            // Section 1: Instrument Specifications & Owner Organization
            addSectionHeader(document, "1. INSTRUMENT & OWNER DETAILS");
            PdfPTable instTable = createTwoColTable();
            addRow(instTable, "Instrument Name", safe(inst.getInstrumentName()));
            addRow(instTable, "Serial Number", safe(inst.getSerialNumber()));
            addRow(instTable, "Category", safe(inst.getCategory()));
            addRow(instTable, "Manufacturer / Model", safe(inst.getManufacturer()) + " / " + safe(inst.getModel()));
            addRow(instTable, "Measurement Range", safe(inst.getMeasurementRange()));
            addRow(instTable, "Installation Location", safe(inst.getLocation()));
            addRow(instTable, "Owner Organization", safe(owner.getOrganization()));
            addRow(instTable, "Registered Applicant", safe(owner.getFullName()) + " (" + safe(owner.getEmail()) + ")");
            document.add(instTable);

            // Section 2: Calibration Findings & Inspector
            addSectionHeader(document, "2. CALIBRATION & INSPECTION FINDINGS");
            PdfPTable calTable = createTwoColTable();
            if (report != null) {
                addRow(calTable, "Standard Value", safe(report.getStandardValue()));
                addRow(calTable, "Measured Value", safe(report.getMeasuredValue()));
                addRow(calTable, "Computed Deviation", safe(report.getDeviation()));
                addRow(calTable, "Tolerance Limit", safe(report.getToleranceLimit()));
                addRow(calTable, "Inspection Result", report.getResult() != null ? report.getResult().name() : "N/A");
                addRow(calTable, "Inspected Date", report.getInspectedDate() != null ? report.getInspectedDate().format(DATE_FMT) : "N/A");
                addRow(calTable, "Inspector Remarks", safe(report.getRemarks()));
                addRow(calTable, "Field Inspector", safe(report.getInspector().getFullName()) + " (Badge: " + safe(report.getInspector().getBadgeNumber()) + ")");
            } else {
                addRow(calTable, "Inspection Report", "Record unavailable");
            }
            document.add(calTable);

            if (cert.getStatus() == CertificateStatus.REVOKED && cert.getRevocationReason() != null) {
                Paragraph revP = new Paragraph("REVOCATION NOTICE: " + cert.getRevocationReason(),
                        FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, RED));
                revP.setSpacingBefore(8);
                document.add(revP);
            }

            // Section 3: Footer with Dates, Hash, Signature, and QR Code
            PdfPTable footerTable = new PdfPTable(new float[]{2.4f, 1f});
            footerTable.setWidthPercentage(100);
            footerTable.setSpacingBefore(18);

            PdfPCell infoCell = new PdfPCell();
            infoCell.setBorderColor(BORDER_COLOR);
            infoCell.setPadding(12);

            Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 9.5f, Color.DARK_GRAY);
            Font boldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9.5f, CHARCOAL);
            Font monoFont = FontFactory.getFont(FontFactory.COURIER, 8.5f, SLATE);
            Font taglineFont = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 8.5f, GOLD);

            infoCell.addElement(createKeyValueLine("Issue Date: ", cert.getIssueDate().format(DATE_FMT), boldFont, bodyFont));
            infoCell.addElement(createKeyValueLine("Expiry Date: ", cert.getExpiryDate().format(DATE_FMT), boldFont, bodyFont));
            String hash = cert.getVerificationHash() != null ? cert.getVerificationHash() : "";
            String truncatedHash = hash.length() > 24 ? hash.substring(0, 24) + "..." : hash;
            infoCell.addElement(createKeyValueLine("Digital Fingerprint (SHA-256): ", truncatedHash, boldFont, monoFont));

            Paragraph sig = new Paragraph("\nAuthorized By: " + safe(cert.getIssuedByAdmin().getFullName()) +
                    "\nAuthorized Signatory — TrueMeasure Metrology Authority", bodyFont);
            sig.setSpacingBefore(6);
            infoCell.addElement(sig);

            Paragraph tagline = new Paragraph("Verified instruments. Trusted readings.", taglineFont);
            tagline.setSpacingBefore(4);
            infoCell.addElement(tagline);

            PdfPCell qrCell = new PdfPCell();
            qrCell.setBorderColor(BORDER_COLOR);
            qrCell.setPadding(8);
            qrCell.setHorizontalAlignment(Element.ALIGN_CENTER);
            qrCell.setVerticalAlignment(Element.ALIGN_MIDDLE);

            byte[] qrBytes = qrCodeService.generateQrCode(cert.getCertificateNumber());
            Image qrImage = Image.getInstance(qrBytes);
            qrImage.scaleToFit(110, 110);
            qrImage.setAlignment(Element.ALIGN_CENTER);
            qrCell.addElement(qrImage);

            Paragraph scanLabel = new Paragraph("Scan to Verify", FontFactory.getFont(FontFactory.HELVETICA, 8, SLATE));
            scanLabel.setAlignment(Element.ALIGN_CENTER);
            qrCell.addElement(scanLabel);

            footerTable.addCell(infoCell);
            footerTable.addCell(qrCell);
            document.add(footerTable);

            // Dynamic Watermark for REVOKED or EXPIRED
            if (cert.getStatus() == CertificateStatus.REVOKED || cert.getStatus() == CertificateStatus.EXPIRED) {
                PdfContentByte over = writer.getDirectContent();
                over.saveState();
                PdfGState gs = new PdfGState();
                gs.setFillOpacity(0.22f);
                over.setGState(gs);

                Font watermarkFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 72, RED);
                Phrase watermarkPhrase = new Phrase(cert.getStatus().name(), watermarkFont);
                ColumnText.showTextAligned(
                        over,
                        Element.ALIGN_CENTER,
                        watermarkPhrase,
                        PageSize.A4.getWidth() / 2,
                        PageSize.A4.getHeight() / 2,
                        45f
                );
                over.restoreState();
            }

            document.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new IllegalStateException("Error generating certificate PDF", e);
        }
    }

    private void addSectionHeader(Document doc, String text) throws DocumentException {
        Font sectionFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10.5f, CHARCOAL);
        Paragraph p = new Paragraph(text, sectionFont);
        p.setSpacingBefore(10);
        p.setSpacingAfter(6);
        doc.add(p);
    }

    private PdfPTable createTwoColTable() {
        PdfPTable table = new PdfPTable(new float[]{1.2f, 2.2f});
        table.setWidthPercentage(100);
        return table;
    }

    private void addRow(PdfPTable table, String label, String value) {
        Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9.5f, SLATE);
        Font valFont = FontFactory.getFont(FontFactory.HELVETICA, 9.5f, Color.BLACK);

        PdfPCell c1 = new PdfPCell(new Phrase(label, labelFont));
        c1.setBackgroundColor(LIGHT_BG);
        c1.setBorderColor(BORDER_COLOR);
        c1.setPadding(6);

        PdfPCell c2 = new PdfPCell(new Phrase(value, valFont));
        c2.setBorderColor(BORDER_COLOR);
        c2.setPadding(6);

        table.addCell(c1);
        table.addCell(c2);
    }

    private Paragraph createKeyValueLine(String key, String value, Font keyFont, Font valFont) {
        Paragraph p = new Paragraph();
        p.setSpacingAfter(4);
        p.add(new Phrase(key, keyFont));
        p.add(new Phrase(value, valFont));
        return p;
    }

    private String safe(String val) {
        return val != null && !val.isBlank() ? val : "N/A";
    }
}
