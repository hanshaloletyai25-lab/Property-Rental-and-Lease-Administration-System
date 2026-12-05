package com.lnt.rental.controller;

import com.lnt.rental.entity.Tenant;
import com.lnt.rental.service.TenantService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tenants")
public class TenantController {
    private final TenantService service;

    public TenantController(TenantService service) { this.service = service; }

    @GetMapping
    public List<Tenant> list(@RequestParam(required = false) String q) { return service.search(q); }

    @GetMapping("/{id}")
    public Tenant get(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    public ResponseEntity<Tenant> create(@Valid @RequestBody Tenant t) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(t));
    }

    @PutMapping("/{id}")
    public Tenant update(@PathVariable Long id, @Valid @RequestBody Tenant t) { return service.update(id, t); }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) {
        service.delete(id);
        return Map.of("message", "Tenant deleted");
    }
}
