package com.lnt.rental.controller;

import com.lnt.rental.entity.RentalUnit;
import com.lnt.rental.service.RentalUnitService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/units")
public class RentalUnitController {
    private final RentalUnitService service;

    public RentalUnitController(RentalUnitService service) { this.service = service; }

    @GetMapping
    public List<RentalUnit> list(@RequestParam(required = false) String q,
                                 @RequestParam(required = false) String status,
                                 @RequestParam(required = false) Long propertyId) {
        return service.search(q, status, propertyId);
    }

    @GetMapping("/{id}")
    public RentalUnit get(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    public ResponseEntity<RentalUnit> create(@Valid @RequestBody RentalUnit u) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(u));
    }

    @PutMapping("/{id}")
    public RentalUnit update(@PathVariable Long id, @Valid @RequestBody RentalUnit u) { return service.update(id, u); }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) {
        service.delete(id);
        return Map.of("message", "Unit deleted");
    }
}
