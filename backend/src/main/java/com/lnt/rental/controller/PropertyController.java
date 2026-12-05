package com.lnt.rental.controller;

import com.lnt.rental.entity.Property;
import com.lnt.rental.service.PropertyService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/properties")
public class PropertyController {
    private final PropertyService service;

    public PropertyController(PropertyService service) { this.service = service; }

    @GetMapping
    public List<Property> list(@RequestParam(required = false) String q) { return service.search(q); }

    @GetMapping("/{id}")
    public Property get(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    public ResponseEntity<Property> create(@Valid @RequestBody Property p) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(p));
    }

    @PutMapping("/{id}")
    public Property update(@PathVariable Long id, @Valid @RequestBody Property p) { return service.update(id, p); }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) { return Map.of("message", service.delete(id)); }
}
