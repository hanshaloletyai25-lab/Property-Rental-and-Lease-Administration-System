package com.lnt.rental.service;

import com.lnt.rental.entity.Tenant;
import com.lnt.rental.exception.ApiException;
import com.lnt.rental.repository.LeaseRepository;
import com.lnt.rental.repository.MaintenanceRequestRepository;
import com.lnt.rental.repository.TenantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TenantService {
    private final TenantRepository repo;
    private final LeaseRepository leaseRepo;
    private final MaintenanceRequestRepository requestRepo;

    public TenantService(TenantRepository repo, LeaseRepository leaseRepo, MaintenanceRequestRepository requestRepo) {
        this.repo = repo;
        this.leaseRepo = leaseRepo;
        this.requestRepo = requestRepo;
    }

    public List<Tenant> search(String q) {
        String term = q == null ? "" : q.trim().toLowerCase();
        return repo.findAll().stream()
                .filter(t -> term.isEmpty()
                        || t.getTenantCode().toLowerCase().contains(term)
                        || t.getFullName().toLowerCase().contains(term)
                        || t.getEmail().toLowerCase().contains(term)
                        || t.getPhone().contains(term))
                .toList();
    }

    public Tenant get(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Tenant", id));
    }

    @Transactional
    public Tenant create(Tenant t) {
        t.setTenantId(null);
        if (repo.existsByTenantCode(t.getTenantCode()))
            throw ApiException.conflict("Tenant code '" + t.getTenantCode() + "' already exists");
        if (repo.existsByEmail(t.getEmail()))
            throw ApiException.conflict("Email '" + t.getEmail() + "' is already registered");
        return repo.save(t);
    }

    @Transactional
    public Tenant update(Long id, Tenant in) {
        Tenant t = get(id);
        if (repo.existsByTenantCodeAndTenantIdNot(in.getTenantCode(), id))
            throw ApiException.conflict("Tenant code '" + in.getTenantCode() + "' already exists");
        if (repo.existsByEmailAndTenantIdNot(in.getEmail(), id))
            throw ApiException.conflict("Email '" + in.getEmail() + "' is already registered");
        t.setTenantCode(in.getTenantCode());
        t.setFullName(in.getFullName());
        t.setPhone(in.getPhone());
        t.setEmail(in.getEmail());
        t.setCurrentAddress(in.getCurrentAddress());
        return repo.save(t);
    }

    @Transactional
    public void delete(Long id) {
        Tenant t = get(id);
        if (leaseRepo.existsByTenant_TenantId(id))
            throw ApiException.conflict("Tenant has lease history and cannot be deleted");
        if (requestRepo.existsByTenant_TenantId(id))
            throw ApiException.conflict("Tenant has maintenance requests and cannot be deleted");
        repo.delete(t);
    }
}
