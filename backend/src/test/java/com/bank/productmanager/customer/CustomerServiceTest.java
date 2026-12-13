package com.bank.productmanager.customer;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.bank.productmanager.customer.dto.CustomerResponse;
import com.bank.productmanager.customer.dto.CreateCustomerRequest;
import com.bank.productmanager.customer.dto.UpdateCustomerRequest;
import com.bank.productmanager.customer.exception.DuplicateCustomerException;
import com.bank.productmanager.product.Product;
import com.bank.productmanager.product.ProductRepository;
import com.bank.productmanager.product.ProductStatus;
import com.bank.productmanager.product.exception.InactiveProductException;

import java.util.List;
import java.util.Optional;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.never;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.mock;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@ExtendWith(MockitoExtension.class)
class CustomerServiceTest {

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private CustomerService customerService;

    @Test
    void shouldReturnAllCustomers() {

        Customer customer = new Customer();
        customer.setFirstName("Tomas");
        customer.setLastName("Baranek");
        customer.setEmail("tomas@example.com");

        when(customerRepository.findAll())
                .thenReturn(List.of(customer));

        List<CustomerResponse> result = customerService.getAllCustomers();

        assertEquals(1, result.size());
        assertEquals("Tomas", result.get(0).getFirstName());
        assertEquals("Baranek", result.get(0).getLastName());
    }

    @Test
    void shouldAssignOnlyActiveProducts() {
        Product product = new Product();
        product.setStatus(ProductStatus.ACTIVE);
        CreateCustomerRequest request = new CreateCustomerRequest();
        request.setFirstName("Tomas");
        request.setLastName("Baranek");
        request.setEmail("tomas@example.com");
        request.setStatus("INACTIVE");
        request.setProductIds(List.of(3L));

        when(customerRepository.findByEmail(request.getEmail())).thenReturn(Optional.empty());
        when(productRepository.findById(3L)).thenReturn(Optional.of(product));
        when(customerRepository.save(any(Customer.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        CustomerResponse response = customerService.createCustomer(request);

        assertEquals(1, response.getProducts().size());
        assertEquals("INACTIVE", response.getStatus());
    }

    @Test
    void shouldRejectInactiveProduct() {
        Product product = new Product();
        product.setStatus(ProductStatus.DRAFT);
        CreateCustomerRequest request = new CreateCustomerRequest();
        request.setEmail("new@example.com");
        request.setProductIds(List.of(5L));

        when(customerRepository.findByEmail(request.getEmail())).thenReturn(Optional.empty());
        when(productRepository.findById(5L)).thenReturn(Optional.of(product));

        assertThrows(InactiveProductException.class, () -> customerService.createCustomer(request));
        verify(customerRepository, never()).save(any(Customer.class));
    }

    @Test
    void shouldRejectDuplicateEmailOnUpdate() {
        Customer customer = new Customer();
        customer.setEmail("old@example.com");
        Customer duplicate = new Customer();
        duplicate.setEmail("taken@example.com");
        UpdateCustomerRequest request = new UpdateCustomerRequest();
        request.setEmail("taken@example.com");
        request.setProductIds(List.of());

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(customerRepository.findByEmail("taken@example.com")).thenReturn(Optional.of(duplicate));

        assertThrows(DuplicateCustomerException.class,
                () -> customerService.updateCustomer(1L, request));
        verify(customerRepository, never()).save(any(Customer.class));
    }

    @Test
    void shouldPreserveExistingInactiveProductOnUpdate() {
        Product product = mock(Product.class);
        when(product.getId()).thenReturn(7L);
        when(product.getStatus()).thenReturn(ProductStatus.INACTIVE);

        Customer customer = new Customer();
        customer.setProducts(new java.util.HashSet<>(List.of(product)));
        customer.setEmail("existing@example.com");
        UpdateCustomerRequest request = new UpdateCustomerRequest();
        request.setEmail("existing@example.com");
        request.setProductIds(List.of(7L));

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(customerRepository.findByEmail("existing@example.com")).thenReturn(Optional.empty());
        when(productRepository.findById(7L)).thenReturn(Optional.of(product));
        when(customerRepository.save(any(Customer.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        CustomerResponse response = customerService.updateCustomer(1L, request);

        assertEquals(1, response.getProducts().size());
    }

    @Test
    void shouldRejectNewInactiveProductOnUpdate() {
        Product product = new Product();
        product.setStatus(ProductStatus.INACTIVE);
        Customer customer = new Customer();
        customer.setEmail("existing@example.com");
        UpdateCustomerRequest request = new UpdateCustomerRequest();
        request.setEmail("existing@example.com");
        request.setProductIds(List.of(8L));

        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(customerRepository.findByEmail("existing@example.com")).thenReturn(Optional.empty());
        when(productRepository.findById(8L)).thenReturn(Optional.of(product));

        assertThrows(
                InactiveProductException.class,
                () -> customerService.updateCustomer(1L, request));
        verify(customerRepository, never()).save(any(Customer.class));
    }
}