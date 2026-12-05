package com.lnt.rental.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

@Entity
@Table(name = "rental_units",
       uniqueConstraints = @UniqueConstraint(name = "uk_unit_property_number", columnNames = {"property_id", "unit_number"}))
public class RentalUnit {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long unitId;

    @NotNull(message = "Property is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "property_id", nullable = false)
    private Property property;

    @NotBlank(message = "Unit number is required")
    @Size(max = 20)
    @Column(nullable = false, length = 20)
    private String unitNumber;

    @NotNull(message = "Floor is required")
    @Min(value = -2, message = "Floor must be -2 or higher")
    @Max(value = 200, message = "Floor must be 200 or lower")
    @Column(nullable = false)
    private Integer floor;

    @NotNull(message = "Bedrooms is required")
    @Min(value = 0, message = "Bedrooms cannot be negative")
    @Max(value = 20, message = "Bedrooms must be 20 or fewer")
    @Column(nullable = false)
    private Integer bedrooms;

    @NotNull(message = "Monthly rent is required")
    @DecimalMin(value = "1.00", message = "Monthly rent must be greater than zero")
    @Digits(integer = 8, fraction = 2, message = "Monthly rent must have at most 2 decimals")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal monthlyRent;

    /** Derived from leases (Vacant / Occupied). Managed by the service layer, not by clients. */
    @Column(nullable = false, length = 15)
    private String unitStatus = "Vacant";

    public RentalUnit() {
    }

    public Long getUnitId() {
        return unitId;
    }

    public void setUnitId(Long unitId) {
        this.unitId = unitId;
    }

    public Property getProperty() {
        return property;
    }

    public void setProperty(Property property) {
        this.property = property;
    }

    public String getUnitNumber() {
        return unitNumber;
    }

    public void setUnitNumber(String unitNumber) {
        this.unitNumber = unitNumber;
    }

    public Integer getFloor() {
        return floor;
    }

    public void setFloor(Integer floor) {
        this.floor = floor;
    }

    public Integer getBedrooms() {
        return bedrooms;
    }

    public void setBedrooms(Integer bedrooms) {
        this.bedrooms = bedrooms;
    }

    public BigDecimal getMonthlyRent() {
        return monthlyRent;
    }

    public void setMonthlyRent(BigDecimal monthlyRent) {
        this.monthlyRent = monthlyRent;
    }

    public String getUnitStatus() {
        return unitStatus;
    }

    public void setUnitStatus(String unitStatus) {
        this.unitStatus = unitStatus;
    }
}
