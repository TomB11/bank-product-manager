package com.bank.productmanager.customer;

import com.bank.productmanager.customer.dto.CreateCustomerRequest;
import com.bank.productmanager.customer.dto.CustomerResponse;

final class CustomerMapper {

    private CustomerMapper() {
    }

    static CustomerResponse toResponse(Customer customer) {
        return new CustomerResponse(
                customer.getId(),
                customer.getFirstName(),
                customer.getLastName(),
                customer.getEmail(),
                customer.getStatus(),
                customer.getCreatedAt(),
                customer.getProducts().stream()
                        .map(product -> product.getId())
                        .sorted(java.util.Comparator.nullsLast(java.util.Comparator.naturalOrder()))
                        .toList(),
                customer.getProducts().stream()
                        .sorted(java.util.Comparator.comparing(
                                product -> product.getId(),
                                java.util.Comparator.nullsLast(java.util.Comparator.naturalOrder())))
                        .map(com.bank.productmanager.product.ProductMapper::toSummary)
                        .toList());
    }

    static Customer toEntity(CreateCustomerRequest request) {
        Customer customer = new Customer();
        customer.setFirstName(request.getFirstName());
        customer.setLastName(request.getLastName());
        customer.setEmail(request.getEmail());
        customer.setStatus(request.getStatus());
        return customer;
    }
}
