package com.lnt.rental.repository;

import com.lnt.rental.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PropertyRepository extends JpaRepository<Property, Long> {
    boolean existsByPropertyCode(String propertyCode);
    boolean existsByPropertyCodeAndPropertyIdNot(String propertyCode, Long propertyId);
}
