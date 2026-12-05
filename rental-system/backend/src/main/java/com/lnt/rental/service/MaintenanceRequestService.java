package com.lnt.rental.service;

import com.lnt.rental.entity.MaintenanceRequest;
import com.lnt.rental.entity.RentalUnit;
import com.lnt.rental.entity.Tenant;
import com.lnt.rental.exception.ApiException;
import com.lnt.rental.repository.MaintenanceRequestRepository;
import com.lnt.rental.repository.RentalUnitRepository;
import com.lnt.rental.repository.TenantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class MaintenanceRequestService {
    /** Allowed lifecycle: Open -> Assigned -> In Progress -> Resolved (one step at a time). */
    private static final List<String> FLOW = List.of("Open", "Assigned", "In Progress", "Resolved");

    private final MaintenanceRequestRepository repo;
    private final RentalUnitRepository unitRepo;
    private final TenantRepository tenantRepo;

    public MaintenanceRequestService(MaintenanceRequestRepository repo, RentalUnitRepository unitRepo, TenantRepository tenantRepo) {
        this.repo = repo;
        this.unitRepo = unitRepo;
        this.tenantRepo = tenantRepo;
    }

    public List<MaintenanceRequest> search(String q, String status, String priority) {
        String term = q == null ? "" : q.trim().toLowerCase();
        return repo.findAll().stream()
                .filter(r -> term.isEmpty()
                        || r.getDescription().toLowerCase().contains(term)
                        || r.getIssueCategory().toLowerCase().contains(term)
                        || r.getUnit().getUnitNumber().toLowerCase().contains(term)
                        || r.getTenant().getFullName().toLowerCase().contains(term))
                .filter(r -> status == null || status.isBlank() || r.getStatus().equalsIgnoreCase(status))
                .filter(r -> priority == null || priority.isBlank() || r.getPriority().equalsIgnoreCase(priority))
                .toList();
    }

    public MaintenanceRequest get(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Maintenance request", id));
    }

    private void resolveReferences(MaintenanceRequest r) {
        if (r.getUnit() == null || r.getUnit().getUnitId() == null) throw ApiException.badRequest("Unit is required");
        if (r.getTenant() == null || r.getTenant().getTenantId() == null) throw ApiException.badRequest("Tenant is required");
        RentalUnit unit = unitRepo.findById(r.getUnit().getUnitId())
                .orElseThrow(() -> ApiException.notFound("Rental unit", r.getUnit().getUnitId()));
        Tenant tenant = tenantRepo.findById(r.getTenant().getTenantId())
                .orElseThrow(() -> ApiException.notFound("Tenant", r.getTenant().getTenantId()));
        r.setUnit(unit);
        r.setTenant(tenant);
    }

    @Transactional
    public MaintenanceRequest create(MaintenanceRequest in) {
        in.setRequestId(null);
        resolveReferences(in);
        if (in.getRequestDate() == null) in.setRequestDate(LocalDate.now());
        if (in.getRequestDate().isAfter(LocalDate.now()))
            throw ApiException.badRequest("Request date cannot be in the future");
        in.setStatus("Open");          // every request starts Open
        in.setResolutionNotes(null);
        return repo.save(in);
    }

    @Transactional
    public MaintenanceRequest update(Long id, MaintenanceRequest in) {
        MaintenanceRequest r = get(id);
        resolveReferences(in);
        String newStatus = in.getStatus() == null ? r.getStatus() : in.getStatus();
        int from = FLOW.indexOf(r.getStatus());
        int to = FLOW.indexOf(newStatus);
        if (to < from || to > from + 1)
            throw ApiException.badRequest("Invalid status change: " + r.getStatus() + " -> " + newStatus
                    + ". Requests move Open -> Assigned -> In Progress -> Resolved");
        if ("Resolved".equals(newStatus) && (in.getResolutionNotes() == null || in.getResolutionNotes().isBlank()))
            throw ApiException.badRequest("Resolution notes are required to resolve a request");
        r.setUnit(in.getUnit());
        r.setTenant(in.getTenant());
        if (in.getRequestDate() != null) r.setRequestDate(in.getRequestDate());
        r.setIssueCategory(in.getIssueCategory());
        r.setDescription(in.getDescription());
        r.setPriority(in.getPriority());
        r.setStatus(newStatus);
        r.setResolutionNotes(in.getResolutionNotes());
        return repo.save(r);
    }

    /** Only requests that are still Open may be deleted; later stages are kept as history. */
    @Transactional
    public void delete(Long id) {
        MaintenanceRequest r = get(id);
        if (!"Open".equals(r.getStatus()))
            throw ApiException.conflict("Only Open requests can be deleted; this one is " + r.getStatus());
        repo.delete(r);
    }
}
