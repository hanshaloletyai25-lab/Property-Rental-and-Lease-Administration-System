package com.lnt.rental.repository;

import com.lnt.rental.entity.MaintenanceRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MaintenanceRequestRepository extends JpaRepository<MaintenanceRequest, Long> {
    boolean existsByUnit_UnitId(Long unitId);
    boolean existsByTenant_TenantId(Long tenantId);
    long countByStatusNot(String status);
    List<MaintenanceRequest> findByStatusNotOrderByRequestDateAsc(String status);
}
