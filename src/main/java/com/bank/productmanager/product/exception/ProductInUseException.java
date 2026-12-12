package com.bank.productmanager.product.exception;

public class ProductInUseException extends RuntimeException {
    public ProductInUseException(Long id) {
        super("Product with ID " + id + " cannot be deleted because it is assigned to a customer");
    }
}
