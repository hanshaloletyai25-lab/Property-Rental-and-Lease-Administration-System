package com.lnt.rental.controller;

import com.lnt.rental.dto.RenewRequest;
import com.lnt.rental.entity.Lease;
import com.lnt.rental.service.LeaseService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leases")
public class LeaseController {
    private final LeaseService service;

    public LeaseController(LeaseService service) { this.service = service; }

    @GetMapping
    public List<Lease> list(@RequestParam(required = false) String q,
                            @RequestParam(required = false) String status,
                            @RequestParam(required = false) Long tenantId,
                            @RequestParam(required = false) Long unitId) {
        return service.search(q, status, tenantId, unitId);
    }

    @GetMapping("/expiring")
    public List<Lease> expiring(@RequestParam(defaultValue = "30") int days) { return service.expiringWithin(days); }

    @GetMapping("/{id}")
    public Lease get(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    public ResponseEntity<Lease> create(@Valid @RequestBody Lease l) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(l));
    }

    @PutMapping("/{id}")
    public Lease update(@PathVariable Long id, @Valid @RequestBody Lease l) { return service.update(id, l); }

    /** Leases keep history, so DELETE terminates the lease (status = Terminated) and frees the unit. */
    @DeleteMapping("/{id}")
    public Lease terminate(@PathVariable Long id) { return service.terminate(id); }

    @PostMapping("/{id}/renew")
    public Lease renew(@PathVariable Long id, @Valid @RequestBody RenewRequest req) { return service.renew(id, req); }
}
