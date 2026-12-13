package com.bank.productmanager.product.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.bank.productmanager.product.ProductStatus;
import com.bank.productmanager.product.ProductType;

public record ProductSummaryResponse(
        Long id,
        String name,
        ProductType type,
        String description,
        BigDecimal interestRate,
        ProductStatus status,
        LocalDateTime createdAt) {
    public Long getId() { return id; }
    public String getName() { return name; }
    public ProductType getType() { return type; }
    public String getDescription() { return description; }
    public BigDecimal getInterestRate() { return interestRate; }
    public ProductStatus getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
