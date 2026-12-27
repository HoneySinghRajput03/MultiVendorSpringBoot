package com.ecommerce.multivendor.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.multivendor.config.ResourceNotFoundException;
import com.ecommerce.multivendor.dto.ProductDTO;
import com.ecommerce.multivendor.entity.Category;
import com.ecommerce.multivendor.entity.Product;
import com.ecommerce.multivendor.entity.Vendor;
import com.ecommerce.multivendor.repository.CategoryRepository;
import com.ecommerce.multivendor.repository.ProductRepository;
import com.ecommerce.multivendor.repository.VendorRepository;

import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityNotFoundException;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;

@Service
public class ProductService {

	@Autowired
	private ProductRepository repo;

	@Autowired
	private CategoryRepository categoryRepo;

	@Autowired
	private VendorRepository vendorRepo;

	@PersistenceContext
	private EntityManager entityManager;

	@Transactional
	public ProductDTO addProduct(ProductDTO dto) {
		Category category = categoryRepo.findById(dto.getCategoryId())
				.orElseThrow(() -> new ResourceNotFoundException("Category not found : " + dto.getCategoryId()));

		Product product = new Product();
		product.setProductName(dto.getProductName());
		product.setPrice(dto.getPrice());
		product.setStock(dto.getStock() != null ? dto.getStock() : 0);
		product.setDescription(dto.getDescription());
		product.setImageUrl(dto.getImageUrl());
		product.setCategory(category);

		if (dto.getVendorId() != null) {
			Vendor vendor = vendorRepo.findById(dto.getVendorId())
					.orElseThrow(() -> new ResourceNotFoundException("Vendor not found : " + dto.getVendorId()));
			vendor.addProduct(product);
		}

		Product saved = repo.save(product);
		return toDTO(saved);
	}

	@Transactional(readOnly = true)
	public Page<ProductDTO> getAllProducts(int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		return repo.findAllWithRelations(pageable).map(this::toDTO);
	}

	@Transactional(readOnly = true)
	public Page<ProductDTO> searchProducts(String keyword, int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		return repo.searchWithRelations(keyword, pageable).map(this::toDTO);
	}

	@Transactional(readOnly = true)
	public Page<ProductDTO> filterProducts(
			Long categoryId,
			Double minPrice,
			Double maxPrice,
			String keyword,
			String sortBy,
			int page,
			int size) {
		List<String> clauses = new ArrayList<>();
		Map<String, Object> params = new HashMap<>();

		if (categoryId != null) {
			clauses.add("p.category.id = :categoryId");
			params.put("categoryId", categoryId);
		}
		if (minPrice != null) {
			clauses.add("p.price >= :minPrice");
			params.put("minPrice", minPrice);
		}
		if (maxPrice != null) {
			clauses.add("p.price <= :maxPrice");
			params.put("maxPrice", maxPrice);
		}
		if (keyword != null && !keyword.isBlank()) {
			clauses.add("LOWER(p.productName) LIKE :keyword");
			params.put("keyword", "%" + keyword.trim().toLowerCase() + "%");
		}

		String whereClause = clauses.isEmpty() ? "" : " WHERE " + String.join(" AND ", clauses);
		String orderBy = switch (sortBy != null ? sortBy : "") {
			case "price_asc" -> " ORDER BY p.price ASC, p.id DESC";
			case "price_desc" -> " ORDER BY p.price DESC, p.id DESC";
			case "name_asc" -> " ORDER BY p.productName ASC, p.id DESC";
			default -> " ORDER BY p.id DESC";
		};

		TypedQuery<Product> dataQuery = entityManager.createQuery(
				"SELECT p FROM Product p LEFT JOIN FETCH p.category LEFT JOIN FETCH p.vendor" + whereClause + orderBy,
				Product.class);
		TypedQuery<Long> countQuery = entityManager.createQuery(
				"SELECT COUNT(p) FROM Product p" + whereClause,
				Long.class);

		params.forEach((k, v) -> {
			dataQuery.setParameter(k, v);
			countQuery.setParameter(k, v);
		});

		Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size));
		dataQuery.setFirstResult((int) pageable.getOffset());
		dataQuery.setMaxResults(pageable.getPageSize());

		List<ProductDTO> content = dataQuery.getResultList().stream().map(this::toDTO).toList();
		long total = countQuery.getSingleResult();
		return new PageImpl<>(content, pageable, total);
	}

	@Transactional(readOnly = true)
	@Cacheable(value = "products", key = "#id")
	public ProductDTO getOneProduct(Long id) {
		Product product = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found : " + id));
		return toDTO(product);
	}

	@Transactional
	@CachePut(value = "products", key = "#id")
	public ProductDTO updateProduct(Long id, ProductDTO dto) {
		Product product = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found : " + id));

		Category category = categoryRepo.findById(dto.getCategoryId())
				.orElseThrow(() -> new ResourceNotFoundException("Category not found : " + dto.getCategoryId()));

		product.setProductName(dto.getProductName());
		product.setPrice(dto.getPrice());
		product.setStock(dto.getStock());
		product.setDescription(dto.getDescription());
		if (dto.getImageUrl() != null) {
			product.setImageUrl(dto.getImageUrl());
		}
		product.setCategory(category);

		if (dto.getVendorId() != null) {
			Vendor vendor = vendorRepo.findById(dto.getVendorId())
					.orElseThrow(() -> new ResourceNotFoundException("Vendor not found : " + dto.getVendorId()));
			vendor.addProduct(product);
		}

		Product updated = repo.save(product);
		return toDTO(updated);
	}

	@Transactional
	@CacheEvict(value = "products", key = "#id")
	public void deleteProduct(Long id) {
		Product product = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found : " + id));
		repo.delete(product);
	}

	@Transactional(readOnly = true)
	public Page<ProductDTO> getInactiveProducts(int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		return repo.findAllInactiveProducts(pageable).map(this::toDTO);
	}

	@Transactional(readOnly = true)
	public Page<ProductDTO> getAllProductsIncludingDeleted(int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		return repo.findAllProductsIncludingDeleted(pageable).map(this::toDTO);
	}

	@Transactional
	@CacheEvict(value = "products", key = "#id")
	public ProductDTO restoreProduct(Long id) {
		Product raw = repo.findByIdIncludingDeleted(id)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found : " + id));
		if (!raw.isDeleted()) {
			return toDTO(raw);
		}
		repo.restoreById(id);
		Product restored = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Failed to restore product : " + id));
		return toDTO(restored);
	}

	@Transactional
	@CacheEvict(value = "products", key = "#id")
	public ProductDTO setProductAvailability(Long id, boolean active) {
		repo.findByIdIncludingDeleted(id)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found : " + id));
		repo.updateAvailability(id, !active);
		Product updated = repo.findByIdIncludingDeleted(id)
				.orElseThrow(() -> new ResourceNotFoundException("Product not found : " + id));
		return toDTO(updated);
	}

	public ProductDTO toDTO(Product product) {
		ProductDTO dto = new ProductDTO();
		dto.setId(product.getId());
		dto.setProductName(product.getProductName());
		dto.setPrice(product.getPrice());
		dto.setStock(product.getStock());
		dto.setDescription(product.getDescription());
		dto.setImageUrl(product.getImageUrl());
		dto.setDeleted(product.isDeleted());

		if (product.getCategory() != null) {
			dto.setCategoryId(product.getCategory().getId());
			try {
				dto.setCategoryName(product.getCategory().getCategoryName());
			} catch (EntityNotFoundException ex) {
				dto.setCategoryName(null);
			}
		}

		if (product.getVendor() != null) {
			dto.setVendorId(product.getVendor().getId());
			try {
				dto.setVendorName(product.getVendor().getBusinessName());
			} catch (EntityNotFoundException ex) {
				dto.setVendorName(null);
			}
		}

		return dto;
	}

}
