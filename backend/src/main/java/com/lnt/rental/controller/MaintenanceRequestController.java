package com.lnt.rental.controller;

import com.lnt.rental.entity.MaintenanceRequest;
import com.lnt.rental.service.MaintenanceRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/maintenance-requests")
public class MaintenanceRequestController {
    private final MaintenanceRequestService service;

    public MaintenanceRequestController(MaintenanceRequestService service) { this.service = service; }

    @GetMapping
    public List<MaintenanceRequest> list(@RequestParam(required = false) String q,
                                         @RequestParam(required = false) String status,
                                         @RequestParam(required = false) String priority) {
        return service.search(q, status, priority);
    }

    @GetMapping("/{id}")
    public MaintenanceRequest get(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    public ResponseEntity<MaintenanceRequest> create(@Valid @RequestBody MaintenanceRequest r) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(r));
    }

    @PutMapping("/{id}")
    public MaintenanceRequest update(@PathVariable Long id, @Valid @RequestBody MaintenanceRequest r) {
        return service.update(id, r);
    }

    @DeleteMapping("/{id}")
    public Map<String, String> delete(@PathVariable Long id) {
        service.delete(id);
        return Map.of("message", "Maintenance request deleted");
    }
}
