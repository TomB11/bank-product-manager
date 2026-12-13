package com.bank.productmanager.product;

import com.bank.productmanager.product.dto.CreateProductRequest;
import com.bank.productmanager.product.dto.ProductResponse;
import com.bank.productmanager.product.dto.ProductSummaryResponse;

public final class ProductMapper {

    private ProductMapper() {
    }

    public static ProductResponse toResponse(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getType(),
                product.getDescription(),
                product.getInterestRate(),
                product.getStatus(),
                product.getCreatedAt());
    }

    public static ProductSummaryResponse toSummary(Product product) {
        return new ProductSummaryResponse(
                product.getId(),
                product.getName(),
                product.getType(),
                product.getDescription(),
                product.getInterestRate(),
                product.getStatus(),
                product.getCreatedAt());
    }

    static Product toEntity(CreateProductRequest request) {
        Product product = new Product();
        product.setName(request.getName());
        product.setType(request.getType());
        product.setDescription(request.getDescription());
        product.setInterestRate(request.getInterestRate());
        product.setStatus(request.getStatus());
        return product;
    }
}
