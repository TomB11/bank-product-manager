package com.bank.productmanager.health;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DatabaseHealthController {

    private final DatabaseHealthService databaseHealthService;

    public DatabaseHealthController(DatabaseHealthService databaseHealthService) {
        this.databaseHealthService = databaseHealthService;
    }

    @GetMapping("/api/database/health")
    public DatabaseHealth health() {
        return new DatabaseHealth("connected", databaseHealthService.queryDatabase());
    }

    public record DatabaseHealth(String status, int result) {
    }
}
