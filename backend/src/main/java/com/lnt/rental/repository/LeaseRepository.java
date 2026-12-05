package com.lnt.rental.repository;

import com.lnt.rental.entity.Lease;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface LeaseRepository extends JpaRepository<Lease, Long> {
    boolean existsByLeaseNumber(String leaseNumber);
    boolean existsByLeaseNumberAndLeaseIdNot(String leaseNumber, Long leaseId);
    boolean existsByUnit_UnitId(Long unitId);
    boolean existsByTenant_TenantId(Long tenantId);
    boolean existsByUnit_UnitIdAndLeaseStatus(Long unitId, String leaseStatus);
    long countByLeaseStatus(String leaseStatus);
    List<Lease> findByLeaseStatusAndEndDateBefore(String leaseStatus, LocalDate date);
    List<Lease> findByLeaseStatusAndEndDateBetweenOrderByEndDateAsc(String leaseStatus, LocalDate from, LocalDate to);

    /** True when another ACTIVE lease for the same unit overlaps the [start, end] period. */
    @Query("select count(l) > 0 from Lease l where l.unit.unitId = :unitId and l.leaseStatus = 'Active' "
         + "and l.startDate <= :endDate and l.endDate >= :startDate and l.leaseId <> :excludeId")
    boolean existsOverlapping(@Param("unitId") Long unitId, @Param("startDate") LocalDate startDate,
                              @Param("endDate") LocalDate endDate, @Param("excludeId") Long excludeId);
}
