package com.lnt.rental.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record RenewRequest(
        @NotNull(message = "New end date is required") LocalDate newEndDate,
        @DecimalMin(value = "1.00", message = "Monthly rent must be greater than zero") BigDecimal monthlyRent) {
}
