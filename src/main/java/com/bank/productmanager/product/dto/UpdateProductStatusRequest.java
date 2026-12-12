package com.bank.productmanager.product.dto;

import com.bank.productmanager.product.ProductStatus;
import jakarta.validation.constraints.NotNull;

public class UpdateProductStatusRequest {
    @NotNull
    private ProductStatus status;

    public ProductStatus getStatus() { return status; }
    public void setStatus(ProductStatus status) { this.status = status; }
}
