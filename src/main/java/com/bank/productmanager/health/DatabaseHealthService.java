package com.bank.productmanager.health;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class DatabaseHealthService {

    private final JdbcTemplate jdbcTemplate;

    public DatabaseHealthService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public int queryDatabase() {
        Integer result = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        if (result == null) {
            throw new IllegalStateException("Neon returned no result for the database health query");
        }
        return result;
    }
}
