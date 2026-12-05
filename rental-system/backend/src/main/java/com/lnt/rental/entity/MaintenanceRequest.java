package com.lnt.rental.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

import java.time.LocalDate;

@Entity
@Table(name = "maintenance_requests")
public class MaintenanceRequest {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long requestId;

    @NotNull(message = "Unit is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "unit_id", nullable = false)
    private RentalUnit unit;

    @NotNull(message = "Reporting tenant is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Column(nullable = false)
    private LocalDate requestDate;

    @NotBlank(message = "Issue category is required")
    @Pattern(regexp = "Plumbing|Electrical|HVAC|Carpentry|Appliance|Other",
             message = "Category must be Plumbing, Electrical, HVAC, Carpentry, Appliance or Other")
    @Column(nullable = false, length = 20)
    private String issueCategory;

    @NotBlank(message = "Description is required")
    @Size(max = 500, message = "Description must be at most 500 characters")
    @Column(nullable = false, length = 500)
    private String description;

    @NotBlank(message = "Priority is required")
    @Pattern(regexp = "Low|Medium|High|Urgent", message = "Priority must be Low, Medium, High or Urgent")
    @Column(nullable = false, length = 10)
    private String priority;

    @Pattern(regexp = "Open|Assigned|In Progress|Resolved", message = "Status must be Open, Assigned, In Progress or Resolved")
    @Column(nullable = false, length = 15)
    private String status = "Open";

    @Size(max = 500)
    @Column(length = 500)
    private String resolutionNotes;

    public MaintenanceRequest() {
    }

    public Long getRequestId() {
        return requestId;
    }

    public void setRequestId(Long requestId) {
        this.requestId = requestId;
    }

    public RentalUnit getUnit() {
        return unit;
    }

    public void setUnit(RentalUnit unit) {
        this.unit = unit;
    }

    public Tenant getTenant() {
        return tenant;
    }

    public void setTenant(Tenant tenant) {
        this.tenant = tenant;
    }

    public LocalDate getRequestDate() {
        return requestDate;
    }

    public void setRequestDate(LocalDate requestDate) {
        this.requestDate = requestDate;
    }

    public String getIssueCategory() {
        return issueCategory;
    }

    public void setIssueCategory(String issueCategory) {
        this.issueCategory = issueCategory;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getResolutionNotes() {
        return resolutionNotes;
    }

    public void setResolutionNotes(String resolutionNotes) {
        this.resolutionNotes = resolutionNotes;
    }
}
