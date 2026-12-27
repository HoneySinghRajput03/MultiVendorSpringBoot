package com.ecommerce.multivendor.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.multivendor.dto.BulkProductResultDTO;
import com.ecommerce.multivendor.dto.ProductDTO;
import com.ecommerce.multivendor.entity.Category;
import com.ecommerce.multivendor.entity.Product;
import com.ecommerce.multivendor.entity.Vendor;
import com.ecommerce.multivendor.repository.CategoryRepository;
import com.ecommerce.multivendor.repository.VendorRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;

/**
 * Optimized Hibernate JDBC batch processor for bulk product inserts and updates.
 * Uses controlled batches with EntityManager.flush() and EntityManager.clear()
 * to keep persistence context memory flat even for 10,000+ records.
 */
@Service
public class BulkProductService {

	private static final int MAX_ERROR_SAMPLES = 25;

	@PersistenceContext
	private EntityManager entityManager;

	@Autowired
	private CategoryRepository categoryRepo;

	@Autowired
	private VendorRepository vendorRepo;

	@Value("${spring.jpa.properties.hibernate.jdbc.batch_size:50}")
	private int batchSize;

	@Transactional
	@CacheEvict(value = "products", allEntries = true)
	public BulkProductResultDTO bulkInsertProducts(List<ProductDTO> products) {
		long start = System.currentTimeMillis();
		int total = products != null ? products.size() : 0;
		int success = 0;
		int failed = 0;
		List<String> errors = new ArrayList<>();

		if (total == 0) {
			return new BulkProductResultDTO(0, 0, 0, batchSize, 0L, errors);
		}

		// Preload category & vendor references into local maps to avoid repeated lookups inside the loop
		Map<Long, Category> categoryCache = new HashMap<>();
		for (Category c : categoryRepo.findAll()) {
			categoryCache.put(c.getId(), c);
		}
		Map<Long, Vendor> vendorCache = new HashMap<>();
		for (Vendor v : vendorRepo.findAll()) {
			vendorCache.put(v.getId(), v);
		}

		int effectiveBatchSize = Math.max(1, batchSize);
		int pendingInBatch = 0;

		for (int i = 0; i < total; i++) {
			ProductDTO dto = products.get(i);
			String validationError = validateInsertDTO(dto, categoryCache, vendorCache);
			if (validationError != null) {
				failed++;
				if (errors.size() < MAX_ERROR_SAMPLES) {
					errors.add("Row " + i + ": " + validationError);
				}
				continue;
			}

			Product product = new Product();
			product.setProductName(dto.getProductName().trim());
			product.setPrice(dto.getPrice());
			product.setStock(dto.getStock() != null ? dto.getStock() : 0);
			product.setDescription(dto.getDescription());
			product.setImageUrl(dto.getImageUrl());
			product.setCategory(entityManager.getReference(Category.class, dto.getCategoryId()));
			if (dto.getVendorId() != null) {
				product.setVendor(entityManager.getReference(Vendor.class, dto.getVendorId()));
			}

			entityManager.persist(product);
			success++;
			pendingInBatch++;

			if (pendingInBatch >= effectiveBatchSize) {
				entityManager.flush();
				entityManager.clear();
				pendingInBatch = 0;
			}
		}

		if (pendingInBatch > 0) {
			entityManager.flush();
			entityManager.clear();
		}

		long duration = System.currentTimeMillis() - start;
		return new BulkProductResultDTO(total, success, failed, effectiveBatchSize, duration, errors);
	}

	@Transactional
	@CacheEvict(value = "products", allEntries = true)
	public BulkProductResultDTO bulkUpdateProducts(List<ProductDTO> updates) {
		long start = System.currentTimeMillis();
		int total = updates != null ? updates.size() : 0;
		int success = 0;
		int failed = 0;
		List<String> errors = new ArrayList<>();

		if (total == 0) {
			return new BulkProductResultDTO(0, 0, 0, batchSize, 0L, errors);
		}

		int effectiveBatchSize = Math.max(1, batchSize);
		int pendingInBatch = 0;

		for (int i = 0; i < total; i++) {
			ProductDTO dto = updates.get(i);
			if (dto == null || dto.getId() == null) {
				failed++;
				if (errors.size() < MAX_ERROR_SAMPLES) {
					errors.add("Row " + i + ": Product id is required for update.");
				}
				continue;
			}

			Product existing = entityManager.find(Product.class, dto.getId());
			if (existing == null || existing.isDeleted()) {
				failed++;
				if (errors.size() < MAX_ERROR_SAMPLES) {
					errors.add("Row " + i + ": Active product not found with id=" + dto.getId());
				}
				continue;
			}

			if (dto.getProductName() != null && !dto.getProductName().isBlank()) {
				existing.setProductName(dto.getProductName().trim());
			}
			if (dto.getPrice() != null) {
				if (dto.getPrice() <= 0) {
					failed++;
					if (errors.size() < MAX_ERROR_SAMPLES) {
						errors.add("Row " + i + ": Price must be greater than zero.");
					}
					continue;
				}
				existing.setPrice(dto.getPrice());
			}
			if (dto.getStock() != null) {
				if (dto.getStock() < 0) {
					failed++;
					if (errors.size() < MAX_ERROR_SAMPLES) {
						errors.add("Row " + i + ": Stock cannot be negative.");
					}
					continue;
				}
				existing.setStock(dto.getStock());
			}
			if (dto.getDescription() != null) {
				existing.setDescription(dto.getDescription());
			}
			if (dto.getImageUrl() != null) {
				existing.setImageUrl(dto.getImageUrl());
			}

			success++;
			pendingInBatch++;

			if (pendingInBatch >= effectiveBatchSize) {
				entityManager.flush();
				entityManager.clear();
				pendingInBatch = 0;
			}
		}

		if (pendingInBatch > 0) {
			entityManager.flush();
			entityManager.clear();
		}

		long duration = System.currentTimeMillis() - start;
		return new BulkProductResultDTO(total, success, failed, effectiveBatchSize, duration, errors);
	}

	private String validateInsertDTO(ProductDTO dto, Map<Long, Category> categoryCache, Map<Long, Vendor> vendorCache) {
		if (dto == null) {
			return "Product entry is null.";
		}
		if (dto.getProductName() == null || dto.getProductName().isBlank()) {
			return "Product name is required.";
		}
		if (dto.getPrice() == null || dto.getPrice() <= 0) {
			return "Price must be greater than zero.";
		}
		if (dto.getStock() != null && dto.getStock() < 0) {
			return "Stock cannot be negative.";
		}
		if (dto.getCategoryId() == null || !categoryCache.containsKey(dto.getCategoryId())) {
			return "Valid active categoryId is required.";
		}
		if (dto.getVendorId() != null && !vendorCache.containsKey(dto.getVendorId())) {
			return "Vendor not found with id=" + dto.getVendorId();
		}
		return null;
	}
}
