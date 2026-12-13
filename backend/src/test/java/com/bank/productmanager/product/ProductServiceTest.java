package com.bank.productmanager.product;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;

import com.bank.productmanager.customer.CustomerRepository;
import com.bank.productmanager.product.dto.CreateProductRequest;
import com.bank.productmanager.product.dto.ProductResponse;
import com.bank.productmanager.product.dto.UpdateProductStatusRequest;
import com.bank.productmanager.product.exception.DuplicateProductException;
import com.bank.productmanager.product.exception.ProductInUseException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CustomerRepository customerRepository;

    @InjectMocks
    private ProductService productService;

    @Test
    void shouldCreateProductWithRequestedStatus() {
        CreateProductRequest request = new CreateProductRequest();
        request.setName("Standard savings");
        request.setType(ProductType.SAVINGS);
        request.setInterestRate(BigDecimal.valueOf(2.5));
        request.setStatus(ProductStatus.DRAFT);

        when(productRepository.existsByName("Standard savings")).thenReturn(false);
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ProductResponse response = productService.createProduct(request);

        assertEquals(ProductStatus.DRAFT, response.getStatus());
        assertEquals(BigDecimal.valueOf(2.5), response.getInterestRate());
    }

    @Test
    void shouldRejectDuplicateProductName() {
        CreateProductRequest request = new CreateProductRequest();
        request.setName("Premium");
        request.setType(ProductType.INVESTMENT);
        when(productRepository.existsByName("Premium")).thenReturn(true);

        assertThrows(DuplicateProductException.class, () -> productService.createProduct(request));
        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    void shouldUpdateStatus() {
        Product product = new Product();
        product.setName("Loan");
        product.setType(ProductType.LOAN);
        UpdateProductStatusRequest request = new UpdateProductStatusRequest();
        request.setStatus(ProductStatus.ACTIVE);

        when(productRepository.findById(7L)).thenReturn(Optional.of(product));
        when(productRepository.save(product)).thenReturn(product);

        assertEquals(ProductStatus.ACTIVE, productService.updateProductStatus(7L, request).getStatus());
    }

    @Test
    void shouldBlockDeletionWhenProductIsInUse() {
        Product product = new Product();
        when(productRepository.findById(4L)).thenReturn(Optional.of(product));
        when(customerRepository.existsByProducts_Id(4L)).thenReturn(true);

        assertThrows(ProductInUseException.class, () -> productService.deleteProduct(4L));
        verify(productRepository, never()).delete(any(Product.class));
    }
}
