package com.lnt.rental.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "properties")
public class Property {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long propertyId;

    @NotBlank(message = "Property code is required")
    @Size(max = 20, message = "Property code must be at most 20 characters")
    @Column(nullable = false, unique = true, length = 20)
    private String propertyCode;

    @NotBlank(message = "Property name is required")
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String propertyName;

    @NotBlank(message = "Property type is required")
    @Pattern(regexp = "Residential|Commercial|Mixed Use", message = "Property type must be Residential, Commercial or Mixed Use")
    @Column(nullable = false, length = 30)
    private String propertyType;

    @NotBlank(message = "Address is required")
    @Size(max = 200)
    @Column(nullable = false, length = 200)
    private String address;

    @NotBlank(message = "City is required")
    @Size(max = 60)
    @Column(nullable = false, length = 60)
    private String city;

    @NotBlank(message = "Manager name is required")
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String managerName;

    @NotNull(message = "Active flag is required")
    @Column(nullable = false)
    private Boolean active = true;

    public Property() {
    }

    public Long getPropertyId() {
        return propertyId;
    }

    public void setPropertyId(Long propertyId) {
        this.propertyId = propertyId;
    }

    public String getPropertyCode() {
        return propertyCode;
    }

    public void setPropertyCode(String propertyCode) {
        this.propertyCode = propertyCode;
    }

    public String getPropertyName() {
        return propertyName;
    }

    public void setPropertyName(String propertyName) {
        this.propertyName = propertyName;
    }

    public String getPropertyType() {
        return propertyType;
    }

    public void setPropertyType(String propertyType) {
        this.propertyType = propertyType;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getManagerName() {
        return managerName;
    }

    public void setManagerName(String managerName) {
        this.managerName = managerName;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}
