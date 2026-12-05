package com.lnt.rental.controller;

import com.lnt.rental.dto.DashboardSummary;
import com.lnt.rental.service.DashboardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private final DashboardService service;

    public DashboardController(DashboardService service) { this.service = service; }

    @GetMapping
    public DashboardSummary summary(@RequestParam(defaultValue = "30") int days) { return service.summary(days); }
}
