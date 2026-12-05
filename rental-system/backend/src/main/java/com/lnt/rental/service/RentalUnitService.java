package com.lnt.rental.service;

import com.lnt.rental.entity.Property;
import com.lnt.rental.entity.RentalUnit;
import com.lnt.rental.exception.ApiException;
import com.lnt.rental.repository.LeaseRepository;
import com.lnt.rental.repository.MaintenanceRequestRepository;
import com.lnt.rental.repository.PropertyRepository;
import com.lnt.rental.repository.RentalUnitRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class RentalUnitService {
    private final RentalUnitRepository repo;
    private final PropertyRepository propertyRepo;
    private final LeaseRepository leaseRepo;
    private final MaintenanceRequestRepository requestRepo;
    private final LeaseService leaseService;

    public RentalUnitService(RentalUnitRepository repo, PropertyRepository propertyRepo, LeaseRepository leaseRepo,
                             MaintenanceRequestRepository requestRepo, LeaseService leaseService) {
        this.repo = repo;
        this.propertyRepo = propertyRepo;
        this.leaseRepo = leaseRepo;
        this.requestRepo = requestRepo;
        this.leaseService = leaseService;
    }

    public List<RentalUnit> search(String q, String status, Long propertyId) {
        leaseService.refreshExpiredLeases();
        String term = q == null ? "" : q.trim().toLowerCase();
        return repo.findAll().stream()
                .filter(u -> term.isEmpty()
                        || u.getUnitNumber().toLowerCase().contains(term)
                        || u.getProperty().getPropertyName().toLowerCase().contains(term)
                        || u.getProperty().getPropertyCode().toLowerCase().contains(term))
                .filter(u -> status == null || status.isBlank() || u.getUnitStatus().equalsIgnoreCase(status))
                .filter(u -> propertyId == null || u.getProperty().getPropertyId().equals(propertyId))
                .toList();
    }

    public RentalUnit get(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Rental unit", id));
    }

    private Property resolveProperty(RentalUnit u) {
        if (u.getProperty() == null || u.getProperty().getPropertyId() == null)
            throw ApiException.badRequest("Property is required");
        return propertyRepo.findById(u.getProperty().getPropertyId())
                .orElseThrow(() -> ApiException.notFound("Property", u.getProperty().getPropertyId()));
    }

    @Transactional
    public RentalUnit create(RentalUnit in) {
        Property p = resolveProperty(in);
        if (!p.getActive()) throw ApiException.conflict("Cannot add units to an inactive property");
        if (repo.existsByProperty_PropertyIdAndUnitNumber(p.getPropertyId(), in.getUnitNumber()))
            throw ApiException.conflict("Unit " + in.getUnitNumber() + " already exists in " + p.getPropertyName());
        in.setUnitId(null);
        in.setProperty(p);
        in.setUnitStatus("Vacant");   // status is derived from leases
        return repo.save(in);
    }

    @Transactional
    public RentalUnit update(Long id, RentalUnit in) {
        RentalUnit u = get(id);
        Property p = resolveProperty(in);
        if (repo.existsByProperty_PropertyIdAndUnitNumberAndUnitIdNot(p.getPropertyId(), in.getUnitNumber(), id))
            throw ApiException.conflict("Unit " + in.getUnitNumber() + " already exists in " + p.getPropertyName());
        if (!p.getPropertyId().equals(u.getProperty().getPropertyId()) && leaseRepo.existsByUnit_UnitId(id))
            throw ApiException.conflict("A unit with lease history cannot be moved to another property");
        u.setProperty(p);
        u.setUnitNumber(in.getUnitNumber());
        u.setFloor(in.getFloor());
        u.setBedrooms(in.getBedrooms());
        u.setMonthlyRent(in.getMonthlyRent());
        return repo.save(u);   // unitStatus intentionally untouched
    }

    @Transactional
    public void delete(Long id) {
        RentalUnit u = get(id);
        if (leaseRepo.existsByUnit_UnitId(id))
            throw ApiException.conflict("Unit has lease history and cannot be deleted");
        if (requestRepo.existsByUnit_UnitId(id))
            throw ApiException.conflict("Unit has maintenance requests and cannot be deleted");
        repo.delete(u);
    }
}
