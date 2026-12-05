package com.lnt.rental.service;

import com.lnt.rental.dto.RenewRequest;
import com.lnt.rental.entity.Lease;
import com.lnt.rental.entity.RentalUnit;
import com.lnt.rental.entity.Tenant;
import com.lnt.rental.exception.ApiException;
import com.lnt.rental.repository.LeaseRepository;
import com.lnt.rental.repository.RentalUnitRepository;
import com.lnt.rental.repository.TenantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class LeaseService {
    private final LeaseRepository repo;
    private final RentalUnitRepository unitRepo;
    private final TenantRepository tenantRepo;

    public LeaseService(LeaseRepository repo, RentalUnitRepository unitRepo, TenantRepository tenantRepo) {
        this.repo = repo;
        this.unitRepo = unitRepo;
        this.tenantRepo = tenantRepo;
    }

    /** Marks Active leases whose end date has passed as Expired and frees their units. */
    @Transactional
    public void refreshExpiredLeases() {
        List<Lease> expired = repo.findByLeaseStatusAndEndDateBefore("Active", LocalDate.now());
        for (Lease l : expired) {
            l.setLeaseStatus("Expired");
            repo.save(l);
            syncUnitStatus(l.getUnit().getUnitId());
        }
    }

    @Transactional
    public List<Lease> search(String q, String status, Long tenantId, Long unitId) {
        refreshExpiredLeases();
        String term = q == null ? "" : q.trim().toLowerCase();
        return repo.findAll().stream()
                .filter(l -> term.isEmpty()
                        || l.getLeaseNumber().toLowerCase().contains(term)
                        || l.getTenant().getFullName().toLowerCase().contains(term)
                        || l.getUnit().getUnitNumber().toLowerCase().contains(term)
                        || l.getUnit().getProperty().getPropertyName().toLowerCase().contains(term))
                .filter(l -> status == null || status.isBlank() || l.getLeaseStatus().equalsIgnoreCase(status))
                .filter(l -> tenantId == null || l.getTenant().getTenantId().equals(tenantId))
                .filter(l -> unitId == null || l.getUnit().getUnitId().equals(unitId))
                .toList();
    }

    public List<Lease> expiringWithin(int days) {
        LocalDate today = LocalDate.now();
        return repo.findByLeaseStatusAndEndDateBetweenOrderByEndDateAsc("Active", today, today.plusDays(days));
    }

    @Transactional
    public Lease get(Long id) {
        refreshExpiredLeases();
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Lease", id));
    }

    private void resolveReferences(Lease l) {
        if (l.getUnit() == null || l.getUnit().getUnitId() == null) throw ApiException.badRequest("Unit is required");
        if (l.getTenant() == null || l.getTenant().getTenantId() == null) throw ApiException.badRequest("Tenant is required");
        RentalUnit unit = unitRepo.findById(l.getUnit().getUnitId())
                .orElseThrow(() -> ApiException.notFound("Rental unit", l.getUnit().getUnitId()));
        Tenant tenant = tenantRepo.findById(l.getTenant().getTenantId())
                .orElseThrow(() -> ApiException.notFound("Tenant", l.getTenant().getTenantId()));
        l.setUnit(unit);
        l.setTenant(tenant);
    }

    private void validateRules(Lease l, Long excludeId) {
        if (!l.getEndDate().isAfter(l.getStartDate()))
            throw ApiException.badRequest("End date must be after start date");
        if (!l.getUnit().getProperty().getActive())
            throw ApiException.conflict("Cannot lease a unit of an inactive property");
        if ("Active".equals(l.getLeaseStatus())
                && repo.existsOverlapping(l.getUnit().getUnitId(), l.getStartDate(), l.getEndDate(), excludeId))
            throw ApiException.conflict("Unit " + l.getUnit().getUnitNumber()
                    + " already has an active lease overlapping these dates");
    }

    /** Unit is Occupied when it has an Active lease, otherwise Vacant. */
    @Transactional
    public void syncUnitStatus(Long unitId) {
        RentalUnit u = unitRepo.findById(unitId).orElseThrow(() -> ApiException.notFound("Rental unit", unitId));
        u.setUnitStatus(repo.existsByUnit_UnitIdAndLeaseStatus(unitId, "Active") ? "Occupied" : "Vacant");
        unitRepo.save(u);
    }

    @Transactional
    public Lease create(Lease in) {
        in.setLeaseId(null);
        resolveReferences(in);
        if (in.getLeaseStatus() == null) in.setLeaseStatus("Active");
        if (repo.existsByLeaseNumber(in.getLeaseNumber()))
            throw ApiException.conflict("Lease number '" + in.getLeaseNumber() + "' already exists");
        validateRules(in, -1L);
        Lease saved = repo.save(in);
        syncUnitStatus(saved.getUnit().getUnitId());
        return saved;
    }

    @Transactional
    public Lease update(Long id, Lease in) {
        Lease l = get(id);
        resolveReferences(in);
        if (repo.existsByLeaseNumberAndLeaseIdNot(in.getLeaseNumber(), id))
            throw ApiException.conflict("Lease number '" + in.getLeaseNumber() + "' already exists");
        Long oldUnitId = l.getUnit().getUnitId();
        l.setLeaseNumber(in.getLeaseNumber());
        l.setUnit(in.getUnit());
        l.setTenant(in.getTenant());
        l.setStartDate(in.getStartDate());
        l.setEndDate(in.getEndDate());
        l.setMonthlyRent(in.getMonthlyRent());
        l.setDepositAmount(in.getDepositAmount());
        if (in.getLeaseStatus() != null) l.setLeaseStatus(in.getLeaseStatus());
        validateRules(l, id);
        Lease saved = repo.save(l);
        syncUnitStatus(oldUnitId);
        syncUnitStatus(saved.getUnit().getUnitId());
        return saved;
    }

    /** Leases are never hard-deleted (history): DELETE terminates the lease and frees the unit. */
    @Transactional
    public Lease terminate(Long id) {
        Lease l = get(id);
        if ("Terminated".equals(l.getLeaseStatus()))
            throw ApiException.conflict("Lease is already terminated");
        l.setLeaseStatus("Terminated");
        repo.save(l);
        syncUnitStatus(l.getUnit().getUnitId());
        return l;
    }

    @Transactional
    public Lease renew(Long id, RenewRequest req) {
        Lease l = get(id);
        if ("Terminated".equals(l.getLeaseStatus()))
            throw ApiException.conflict("A terminated lease cannot be renewed; create a new lease");
        if (!req.newEndDate().isAfter(l.getEndDate()))
            throw ApiException.badRequest("New end date must be after the current end date (" + l.getEndDate() + ")");
        if (repo.existsOverlapping(l.getUnit().getUnitId(), l.getStartDate(), req.newEndDate(), id))
            throw ApiException.conflict("Renewal period overlaps another active lease for this unit");
        l.setEndDate(req.newEndDate());
        if (req.monthlyRent() != null) l.setMonthlyRent(req.monthlyRent());
        l.setLeaseStatus("Active");
        Lease saved = repo.save(l);
        syncUnitStatus(saved.getUnit().getUnitId());
        return saved;
    }
}
