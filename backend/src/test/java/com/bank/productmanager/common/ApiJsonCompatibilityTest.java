package com.bank.productmanager.common;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

import com.bank.productmanager.customer.dto.CreateCustomerRequest;
import com.bank.productmanager.customer.dto.CustomerResponse;
import com.bank.productmanager.customer.dto.UpdateCustomerRequest;
import com.bank.productmanager.product.ProductStatus;
import com.bank.productmanager.product.ProductType;
import com.bank.productmanager.product.dto.CreateProductRequest;
import com.bank.productmanager.product.dto.ProductSummaryResponse;
import com.bank.productmanager.product.dto.ProductResponse;
import com.bank.productmanager.product.dto.UpdateProductRequest;
import com.bank.productmanager.product.dto.UpdateProductStatusRequest;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

class ApiJsonCompatibilityTest {

    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    @Test
    void productAndCustomerResponsesExposeExactJsonShapes() {
        LocalDateTime createdAt = LocalDateTime.of(2026, 12, 12, 0, 0);
        ProductResponse product = new ProductResponse(
                2L,
                "Savings",
                ProductType.SAVINGS,
                "Daily savings",
                new BigDecimal("2.50"),
                ProductStatus.ACTIVE,
                createdAt);
        ProductSummaryResponse summary = new ProductSummaryResponse(
                2L,
                "Savings",
                ProductType.SAVINGS,
                "Daily savings",
                new BigDecimal("2.50"),
                ProductStatus.ACTIVE,
                createdAt);
        CustomerResponse customer = new CustomerResponse(
                1L,
                "Tomas",
                "Baranek",
                "tomas@example.com",
                "ACTIVE",
                createdAt,
                List.of(2L),
                List.of(summary));

        assertProductFieldNames(jsonMapper.valueToTree(product));
        JsonNode customerJson = jsonMapper.valueToTree(customer);
        assertEquals(
                Set.of("id", "firstName", "lastName", "email", "status", "createdAt", "productIds", "products"),
                fieldNames(customerJson));
        assertProductFieldNames(customerJson.get("products").get(0));
        assertEquals(2, customerJson.get("productIds").get(0).asInt());
    }

    @Test
    void customerAndProductRequestsDeserializeFrontendShapes() {
        CreateCustomerRequest customer = jsonMapper.readValue(
                "{\"firstName\":\"Tomas\",\"lastName\":\"Baranek\",\"email\":\"tomas@example.com\",\"productIds\":[2,5]}",
                CreateCustomerRequest.class);
        CreateProductRequest product = jsonMapper.readValue(
                "{\"name\":\"Savings\",\"type\":\"SAVINGS\",\"description\":\"Daily savings\","
                        + "\"interestRate\":2.5,\"status\":\"ACTIVE\"}",
                CreateProductRequest.class);
        UpdateCustomerRequest updatedCustomer = jsonMapper.readValue(
                "{\"firstName\":\"Tomas\",\"lastName\":\"Baranek\",\"email\":\"tomas@example.com\",\"productIds\":[2]}",
                UpdateCustomerRequest.class);
        UpdateProductRequest updatedProduct = jsonMapper.readValue(
                "{\"name\":\"Mortgage\",\"type\":\"MORTGAGE\",\"description\":null,"
                        + "\"interestRate\":null,\"status\":\"DRAFT\"}",
                UpdateProductRequest.class);
        UpdateProductStatusRequest status = jsonMapper.readValue(
                "{\"status\":\"INACTIVE\"}",
                UpdateProductStatusRequest.class);

        assertEquals(List.of(2L, 5L), customer.getProductIds());
        assertEquals("Savings", product.getName());
        assertEquals(ProductStatus.ACTIVE, product.getStatus());
        assertEquals(List.of(2L), updatedCustomer.getProductIds());
        assertEquals(ProductType.MORTGAGE, updatedProduct.getType());
        assertEquals(ProductStatus.INACTIVE, status.getStatus());
    }

    private void assertProductFieldNames(JsonNode node) {
        assertEquals(
                Set.of("id", "name", "type", "description", "interestRate", "status", "createdAt"),
                fieldNames(node));
    }

    private Set<String> fieldNames(JsonNode node) {
        java.util.HashSet<String> names = new java.util.HashSet<>();
        node.propertyNames().forEach(names::add);
        return names;
    }
}
