package com.bank.productmanager.product;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.bank.productmanager.customer.CustomerRepository;
import com.bank.productmanager.product.dto.CreateProductRequest;
import com.bank.productmanager.product.dto.ProductResponse;
import com.bank.productmanager.product.dto.UpdateProductRequest;
import com.bank.productmanager.product.dto.UpdateProductStatusRequest;
import com.bank.productmanager.product.exception.DuplicateProductException;
import com.bank.productmanager.product.exception.ProductInUseException;
import com.bank.productmanager.product.exception.ProductNotFoundException;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;

    public ProductService(ProductRepository productRepository, CustomerRepository customerRepository) {
        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
    }

    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll().stream()
                .map(ProductMapper::toResponse)
                .toList();
    }

    public ProductResponse getProductById(Long id) {
        return ProductMapper.toResponse(findProduct(id));
    }

    @Transactional
    public ProductResponse createProduct(CreateProductRequest request) {
        if (productRepository.existsByName(request.getName())) {
            throw new DuplicateProductException(request.getName());
        }

        return ProductMapper.toResponse(productRepository.save(ProductMapper.toEntity(request)));
    }

    @Transactional
    public ProductResponse updateProduct(Long id, UpdateProductRequest request) {
        Product product = findProduct(id);
        productRepository.findByName(request.getName())
                .filter(existing -> !id.equals(existing.getId()))
                .ifPresent(existing -> {
                    throw new DuplicateProductException(request.getName());
                });

        product.setName(request.getName());
        product.setType(request.getType());
        product.setDescription(request.getDescription());
        product.setInterestRate(request.getInterestRate());
        product.setStatus(request.getStatus());
        return ProductMapper.toResponse(productRepository.save(product));
    }

    @Transactional
    public ProductResponse updateProductStatus(Long id, UpdateProductStatusRequest request) {
        Product product = findProduct(id);
        product.setStatus(request.getStatus());
        return ProductMapper.toResponse(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = findProduct(id);
        if (customerRepository.existsByProducts_Id(id)) {
            throw new ProductInUseException(id);
        }
        productRepository.delete(product);
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ProductNotFoundException(id));
    }
}
