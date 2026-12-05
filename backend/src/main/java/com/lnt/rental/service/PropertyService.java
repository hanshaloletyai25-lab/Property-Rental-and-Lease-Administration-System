package com.lnt.rental.service;

import com.lnt.rental.entity.Property;
import com.lnt.rental.exception.ApiException;
import com.lnt.rental.repository.PropertyRepository;
import com.lnt.rental.repository.RentalUnitRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PropertyService {
    private final PropertyRepository repo;
    private final RentalUnitRepository unitRepo;

    public PropertyService(PropertyRepository repo, RentalUnitRepository unitRepo) {
        this.repo = repo;
        this.unitRepo = unitRepo;
    }

    public List<Property> search(String q) {
        String term = q == null ? "" : q.trim().toLowerCase();
        return repo.findAll().stream()
                .filter(p -> term.isEmpty()
                        || p.getPropertyCode().toLowerCase().contains(term)
                        || p.getPropertyName().toLowerCase().contains(term)
                        || p.getCity().toLowerCase().contains(term)
                        || p.getManagerName().toLowerCase().contains(term))
                .toList();
    }

    public Property get(Long id) {
        return repo.findById(id).orElseThrow(() -> ApiException.notFound("Property", id));
    }

    @Transactional
    public Property create(Property p) {
        p.setPropertyId(null);
        if (repo.existsByPropertyCode(p.getPropertyCode()))
            throw ApiException.conflict("Property code '" + p.getPropertyCode() + "' already exists");
        return repo.save(p);
    }

    @Transactional
    public Property update(Long id, Property in) {
        Property p = get(id);
        if (repo.existsByPropertyCodeAndPropertyIdNot(in.getPropertyCode(), id))
            throw ApiException.conflict("Property code '" + in.getPropertyCode() + "' already exists");
        p.setPropertyCode(in.getPropertyCode());
        p.setPropertyName(in.getPropertyName());
        p.setPropertyType(in.getPropertyType());
        p.setAddress(in.getAddress());
        p.setCity(in.getCity());
        p.setManagerName(in.getManagerName());
        p.setActive(in.getActive());
        return repo.save(p);
    }

    /** Hard-delete only when the property has no units; otherwise it is deactivated (soft delete). */
    @Transactional
    public String delete(Long id) {
        Property p = get(id);
        if (unitRepo.existsByProperty_PropertyId(id)) {
            p.setActive(false);
            repo.save(p);
            return "Property has units, so it was deactivated instead of deleted";
        }
        repo.delete(p);
        return "Property deleted";
    }
}
