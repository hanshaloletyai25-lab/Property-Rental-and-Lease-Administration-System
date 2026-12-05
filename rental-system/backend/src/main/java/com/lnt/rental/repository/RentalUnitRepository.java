package com.lnt.rental.repository;

import com.lnt.rental.entity.RentalUnit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RentalUnitRepository extends JpaRepository<RentalUnit, Long> {
    boolean existsByProperty_PropertyId(Long propertyId);
    boolean existsByProperty_PropertyIdAndUnitNumber(Long propertyId, String unitNumber);
    boolean existsByProperty_PropertyIdAndUnitNumberAndUnitIdNot(Long propertyId, String unitNumber, Long unitId);
    List<RentalUnit> findByProperty_PropertyId(Long propertyId);
    long countByUnitStatus(String unitStatus);
    List<RentalUnit> findByUnitStatus(String unitStatus);
}
