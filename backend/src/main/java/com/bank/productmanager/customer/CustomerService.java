package com.bank.productmanager.customer;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.bank.productmanager.product.Product;
import com.bank.productmanager.product.ProductRepository;
import com.bank.productmanager.product.ProductStatus;
import com.bank.productmanager.product.exception.InactiveProductException;
import com.bank.productmanager.product.exception.ProductNotFoundException;
import com.bank.productmanager.customer.dto.CreateCustomerRequest;
import com.bank.productmanager.customer.dto.CustomerResponse;
import com.bank.productmanager.customer.dto.UpdateCustomerRequest;
import com.bank.productmanager.customer.exception.CustomerNotFoundException;
import com.bank.productmanager.customer.exception.DuplicateCustomerException;

@Service
@Transactional(readOnly = true)
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;

    public CustomerService(CustomerRepository customerRepository, ProductRepository productRepository) {
        this.customerRepository = customerRepository;
        this.productRepository = productRepository;
    }

    public List<CustomerResponse> getAllCustomers() {
        return customerRepository.findAll()
                .stream()
                .map(CustomerMapper::toResponse)
                .toList();
    }

    public CustomerResponse getCustomerById(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new CustomerNotFoundException(id));

        return CustomerMapper.toResponse(customer);
    }

    @Transactional
    public CustomerResponse createCustomer(CreateCustomerRequest request) {

        if (customerRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new DuplicateCustomerException(request.getEmail());
        }

        Customer customer = CustomerMapper.toEntity(request);
        customer.setProducts(resolveActiveProducts(request.getProductIds()));
        Customer savedCustomer = customerRepository.save(customer);

        return CustomerMapper.toResponse(savedCustomer);
    }

    @Transactional
    public CustomerResponse updateCustomer(Long id, UpdateCustomerRequest updatedCustomer) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new CustomerNotFoundException(id));

        customerRepository.findByEmail(updatedCustomer.getEmail())
                .filter(existing -> !id.equals(existing.getId()))
                .ifPresent(existing -> {
                    throw new DuplicateCustomerException(updatedCustomer.getEmail());
                });

        customer.setFirstName(updatedCustomer.getFirstName());
        customer.setLastName(updatedCustomer.getLastName());
        customer.setEmail(updatedCustomer.getEmail());
        customer.setStatus(updatedCustomer.getStatus());
        customer.setProducts(resolveProductsForUpdate(
                updatedCustomer.getProductIds(),
                customer.getProducts()));

        Customer savedCustomer = customerRepository.save(customer);
        return CustomerMapper.toResponse(savedCustomer);
    }

    @Transactional
    public void deleteCustomer(Long id) {
        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new CustomerNotFoundException(id));

        customerRepository.deleteById(customer.getId());
    }

    private Set<Product> resolveActiveProducts(List<Long> productIds) {
        return resolveProducts(productIds, Set.of());
    }

    // Allows an existing inactive assignment to survive unrelated edits while blocking new inactive assignments.
    private Set<Product> resolveProductsForUpdate(
            List<Long> productIds,
            Set<Product> existingProducts) {
        Set<Long> existingProductIds = existingProducts.stream()
                .map(Product::getId)
                .collect(Collectors.toSet());
        return resolveProducts(productIds, existingProductIds);
    }

    private Set<Product> resolveProducts(List<Long> productIds, Set<Long> allowedInactiveIds) {
        if (productIds == null || productIds.isEmpty()) {
            return Set.of();
        }
        return productIds.stream().map(productId -> {
            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new ProductNotFoundException(productId));
            if (product.getStatus() != ProductStatus.ACTIVE
                    && !allowedInactiveIds.contains(productId)) {
                throw new InactiveProductException(productId);
            }
            return product;
        }).collect(Collectors.toSet());
    }
}