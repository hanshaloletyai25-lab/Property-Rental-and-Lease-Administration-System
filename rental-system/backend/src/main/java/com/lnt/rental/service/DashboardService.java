package com.lnt.rental.service;

import com.lnt.rental.dto.DashboardSummary;
import com.lnt.rental.repository.LeaseRepository;
import com.lnt.rental.repository.MaintenanceRequestRepository;
import com.lnt.rental.repository.PropertyRepository;
import com.lnt.rental.repository.RentalUnitRepository;
import com.lnt.rental.entity.Lease;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DashboardService {
    private final PropertyRepository propertyRepo;
    private final RentalUnitRepository unitRepo;
    private final LeaseRepository leaseRepo;
    private final MaintenanceRequestRepository requestRepo;
    private final LeaseService leaseService;

    public DashboardService(PropertyRepository propertyRepo, RentalUnitRepository unitRepo, LeaseRepository leaseRepo,
                            MaintenanceRequestRepository requestRepo, LeaseService leaseService) {
        this.propertyRepo = propertyRepo;
        this.unitRepo = unitRepo;
        this.leaseRepo = leaseRepo;
        this.requestRepo = requestRepo;
        this.leaseService = leaseService;
    }

    @Transactional
    public DashboardSummary summary(int days) {
        leaseService.refreshExpiredLeases();
        List<Lease> expiring = leaseService.expiringWithin(days);
        return new DashboardSummary(
                propertyRepo.count(),
                unitRepo.count(),
                unitRepo.countByUnitStatus("Occupied"),
                unitRepo.countByUnitStatus("Vacant"),
                leaseRepo.countByLeaseStatus("Active"),
                expiring.size(),
                days,
                requestRepo.countByStatusNot("Resolved"),
                unitRepo.findByUnitStatus("Vacant"),
                expiring,
                requestRepo.findByStatusNotOrderByRequestDateAsc("Resolved"));
    }
}
