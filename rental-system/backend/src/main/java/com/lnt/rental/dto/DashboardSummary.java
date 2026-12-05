package com.lnt.rental.dto;

import com.lnt.rental.entity.Lease;
import com.lnt.rental.entity.MaintenanceRequest;
import com.lnt.rental.entity.RentalUnit;

import java.util.List;

public record DashboardSummary(
        long totalProperties, long totalUnits, long occupiedUnits, long vacantUnits,
        long activeLeases, long expiringSoonCount, int expiryWindowDays, long openRequests,
        List<RentalUnit> vacantUnitList, List<Lease> expiringLeases, List<MaintenanceRequest> openRequestList) {
}
