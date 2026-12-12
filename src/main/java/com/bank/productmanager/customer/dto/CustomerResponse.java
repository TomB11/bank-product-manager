package com.bank.productmanager.customer.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.bank.productmanager.product.dto.ProductSummaryResponse;

public class CustomerResponse {

    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String status;
    private LocalDateTime createdAt;
    private List<Long> productIds;
    private List<ProductSummaryResponse> products;

    public CustomerResponse() {
    }

    public CustomerResponse(
            Long id,
            String firstName,
            String lastName,
            String email,
            String status,
            LocalDateTime createdAt) {
        this(id, firstName, lastName, email, status, createdAt, List.of(), List.of());
    }

    public CustomerResponse(
            Long id,
            String firstName,
            String lastName,
            String email,
            String status,
            LocalDateTime createdAt,
            List<Long> productIds,
            List<ProductSummaryResponse> products) {

        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.status = status;
        this.createdAt = createdAt;
        this.productIds = productIds;
        this.products = products;
    }

    public Long getId() {
        return id;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public String getEmail() {
        return email;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public List<Long> getProductIds() {
        return productIds;
    }

    public List<ProductSummaryResponse> getProducts() {
        return products;
    }
}