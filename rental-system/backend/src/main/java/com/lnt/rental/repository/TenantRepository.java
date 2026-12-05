package com.lnt.rental.repository;

import com.lnt.rental.entity.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TenantRepository extends JpaRepository<Tenant, Long> {
    boolean existsByTenantCode(String tenantCode);
    boolean existsByTenantCodeAndTenantIdNot(String tenantCode, Long tenantId);
    boolean existsByEmail(String email);
    boolean existsByEmailAndTenantIdNot(String email, Long tenantId);
}
