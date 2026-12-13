package com.bank.productmanager.health;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DatabaseHealthController {

    private final DatabaseHealthService databaseHealthService;

    public DatabaseHealthController(DatabaseHealthService databaseHealthService) {
        this.databaseHealthService = databaseHealthService;
    }

    @GetMapping("/")
    public ServiceStatus serviceStatus() {
        return new ServiceStatus(
                "Fatra bank Product Manager API",
                "running",
                "/api/database/health");
    }

    @GetMapping("/api/database/health")
    public DatabaseHealth health() {
        return new DatabaseHealth("connected", databaseHealthService.queryDatabase());
    }

    public record ServiceStatus(String service, String status, String healthEndpoint) {
    }

    public record DatabaseHealth(String status, int result) {
    }
}
