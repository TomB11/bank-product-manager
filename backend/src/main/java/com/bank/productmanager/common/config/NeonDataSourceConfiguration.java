package com.bank.productmanager.common.config;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.zaxxer.hikari.HikariDataSource;

@Configuration
public class NeonDataSourceConfiguration {

    @Bean
    public DataSource dataSource(@Value("${DATABASE_URL}") String databaseUrl) {
        URI databaseUri = URI.create(stripQuotes(databaseUrl));
        if (!"postgresql".equals(databaseUri.getScheme()) || databaseUri.getRawUserInfo() == null) {
            throw new IllegalArgumentException("DATABASE_URL must be a PostgreSQL URL with credentials");
        }

        String[] credentials = databaseUri.getRawUserInfo().split(":", 2);
        if (credentials.length != 2) {
            throw new IllegalArgumentException("DATABASE_URL must contain a username and password");
        }

        HikariDataSource dataSource = new HikariDataSource();
        dataSource.setJdbcUrl(toJdbcUrl(databaseUri));
        dataSource.setUsername(decode(credentials[0]));
        dataSource.setPassword(decode(credentials[1]));
        return dataSource;
    }

    private static String toJdbcUrl(URI databaseUri) {
        StringBuilder jdbcUrl = new StringBuilder("jdbc:postgresql://")
            .append(databaseUri.getHost());
        if (databaseUri.getPort() != -1) {
            jdbcUrl.append(':').append(databaseUri.getPort());
        }
        jdbcUrl.append(databaseUri.getRawPath());
        if (databaseUri.getRawQuery() != null) {
            jdbcUrl.append('?').append(databaseUri.getRawQuery());
        }
        return jdbcUrl.toString();
    }

    private static String decode(String value) {
        return URLDecoder.decode(value.replace("+", "%2B"), StandardCharsets.UTF_8);
    }

    private static String stripQuotes(String value) {
        String trimmed = value.trim();
        if (trimmed.length() >= 2) {
            char first = trimmed.charAt(0);
            char last = trimmed.charAt(trimmed.length() - 1);
            if ((first == '"' && last == '"') || (first == '\'' && last == '\'')) {
                return trimmed.substring(1, trimmed.length() - 1);
            }
        }
        return trimmed;
    }
}
