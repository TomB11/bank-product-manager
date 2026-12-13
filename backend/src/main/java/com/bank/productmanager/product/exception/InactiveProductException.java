package com.bank.productmanager.product.exception;

public class InactiveProductException extends RuntimeException {
    public InactiveProductException(Long id) {
        super("Product with ID " + id + " is not active");
    }
}
